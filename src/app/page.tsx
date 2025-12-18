"use client";

import Image from "next/image";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { streamText, generateObject } from "ai";
import { z } from "zod";
import { webLLM, doesBrowserSupportWebLLM } from "@built-in-ai/web-llm";
import { transformersJS, doesBrowserSupportTransformersJS } from "@built-in-ai/transformers-js";
import { MODEL_PRESETS, ModelPreset, buildDomainSystemPrompt } from "@/lib/ai/models";
import { AuthStatus } from "@/components/auth-status";
import { Notification } from "@/components/notification";
import { useUser } from "@auth0/nextjs-auth0/client";
import dynamic from "next/dynamic";
import styles from "./page.module.css";

// Dynamically import react-markdown with no SSR to avoid React 19 compatibility issues
const ReactMarkdown = dynamic(() => import("react-markdown"), { 
  ssr: false 
});

// Error boundary component for markdown rendering
class MarkdownErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback: string },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; fallback: string }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.warn("Markdown rendering error:", error);
  }

  render() {
    if (this.state.hasError) {
      return <p>{this.props.fallback}</p>;
    }
    return this.props.children;
  }
}

function MarkdownRenderer({ content }: { content: string }) {
  if (!content) return null;
  
  return (
    <MarkdownErrorBoundary fallback={content}>
      <ReactMarkdown>{content}</ReactMarkdown>
    </MarkdownErrorBoundary>
  );
}

type ChatMessage = {
  role: "user" | "assistant" | "tool";
  content: string;
};

const quickPrompts = [
  "Summarize the latest chat into a one-slide update.",
  "Draft a 3-step launch plan with owners and deadlines.",
  "Give me 5 edgy taglines for a futuristic AI product.",
  "Pretend you are my cofounder:challenge the idea in 3 points.",
];

const navSections = [
  { id: "guide", label: "User guide" },
  { id: "chat", label: "Chat (text)" },
  { id: "vision", label: "Vision" },
  { id: "structured", label: "Structured JSON" },
  { id: "embeddings", label: "Embeddings" },
  { id: "transcription", label: "Transcription" },
];

function Panel({
  title,
  caption,
  actionSlot,
  children,
}: {
  title: string;
  caption?: string;
  actionSlot?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className={styles.panel}>
      <div className={styles.panelHeader}>
        <div>
          {caption && <p className={styles.panelCaption}>{caption}</p>}
          <h3 className={styles.panelTitle}>{title}</h3>
        </div>
        {actionSlot}
      </div>
      <div className={styles.panelBody}>{children}</div>
    </section>
  );
}
export default function Home() {
  const { user, isLoading: authLoading } = useUser();
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [activeSection, setActiveSection] = useState<string>("chat");
  const [modelId, setModelId] = useState<string>(
    MODEL_PRESETS.find((p) => p.id === "llama32-1b-general")?.id ?? 
    MODEL_PRESETS.find((p) => p.kind === "webllm")?.id ?? 
    MODEL_PRESETS[0].id,
  );
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [streamController, setStreamController] = useState<AbortController | null>(null);
  const [modelLoading, setModelLoading] = useState(false);
  const [modelProgress, setModelProgress] = useState(0);
  const [webLLMSupported, setWebLLMSupported] = useState<boolean | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [webLLMStatus, setWebLLMStatus] = useState<string>("");
  const [transformersJSSupported, setTransformersJSSupported] = useState<boolean | null>(null);
  const [structuredPrompt, setStructuredPrompt] = useState(
    "Generate a 3-step launch plan for a small product.",
  );
  const [structuredResult, setStructuredResult] = useState<object | null>(null);
  const [structuredError, setStructuredError] = useState<string>("");
  const [structuredLoading, setStructuredLoading] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  // Embeddings state
  const [embedMode, setEmbedMode] = useState<"compare" | "search" | "visualize">("compare");
  const [embedText, setEmbedText] = useState("");
  const [allEmbeddings, setAllEmbeddings] = useState<number[][]>([]);
  const [embedTexts, setEmbedTexts] = useState<string[]>([]);
  const [comparisonResults, setComparisonResults] = useState<number[][] | null>(null);
  const [storedTexts, setStoredTexts] = useState<Array<{ id: string; text: string; embedding: number[]; timestamp: number }>>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Array<{ text: string; similarity: number; id: string }>>([]);
  const [embedLoading, setEmbedLoading] = useState(false);
  const [transcript, setTranscript] = useState<string>("");
  const [transcriptError, setTranscriptError] = useState<string>("");
  const [transcriptStatus, setTranscriptStatus] = useState<string>("");
  const [recording, setRecording] = useState(false);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const [systemInput, setSystemInput] = useState<string>("");
  const [appliedSystemPrompt, setAppliedSystemPrompt] = useState<string>("");
  const [visionImage, setVisionImage] = useState<string | null>(null);
  const webLLMWorkerRef = useRef<Worker | null>(null);
  const transformersJSWorkerRef = useRef<Worker | null>(null);
  const chatFeedRef = useRef<HTMLDivElement | null>(null);
  const previousSectionRef = useRef<string>(activeSection);
  // Memoized vision model instance for reuse (like the working implementation)
  const visionModelRef = useRef<ReturnType<typeof transformersJS> | null>(null);
  // Store last selected model for each section
  // Prefer larger vision models (SmolVLM2 500M or 2.2B) over SmolVLM 256M
  const lastModelBySectionRef = useRef<Record<string, string>>({
    chat: MODEL_PRESETS.find((p) => p.id === "llama32-1b-general")?.id ?? MODEL_PRESETS.find((p) => p.kind === "webllm")?.id ?? MODEL_PRESETS[0].id,
    vision: MODEL_PRESETS.find((p) => p.id === "smolvlm2-500m-general")?.id ?? 
            MODEL_PRESETS.find((p) => p.kind === "vision")?.id ?? 
            MODEL_PRESETS[0].id,
  });
  
  // Notification state for onboarding
  const [showOnboardingNotification, setShowOnboardingNotification] = useState(false);
  
  // Query limit state for non-logged-in users
  const [queryCount, setQueryCount] = useState(0);
  const QUERY_LIMIT = 3;

  useEffect(() => {
    // Initialize previousSectionRef on mount
    if (previousSectionRef.current === activeSection && previousSectionRef.current === "chat") {
      // First render - ensure we have the right model for the initial section
      const targetKind = activeSection === "vision" ? "vision" : "webllm";
      const currentPreset = MODEL_PRESETS.find((p) => p.id === modelId);
      const isValidForSection = currentPreset?.kind === targetKind;
      
      if (!isValidForSection) {
        // Model is not valid for initial section, switch to appropriate default
        const modelToUse = lastModelBySectionRef.current[activeSection] || 
          MODEL_PRESETS.find((p) => p.kind === targetKind)?.id ||
          MODEL_PRESETS[0].id;
        setModelId(modelToUse);
        lastModelBySectionRef.current[activeSection] = modelToUse;
      }
    }
    
    // Only auto-switch model when section actually changes, not when modelId changes
    const previousSection = previousSectionRef.current;
    
    if (previousSection !== activeSection) {
      // Section changed - restore or set appropriate model for this section
      const targetKind = activeSection === "vision" ? "vision" : "webllm";
      const lastModelForSection = lastModelBySectionRef.current[activeSection];
      
      // Check if current model is valid for the new section
      const currentPreset = MODEL_PRESETS.find((p) => p.id === modelId);
      const isValidForSection = currentPreset?.kind === targetKind;
      
      if (!isValidForSection) {
        // Model is not valid for this section, switch to last used or default
        const modelToUse = lastModelForSection || 
          MODEL_PRESETS.find((p) => p.kind === targetKind)?.id ||
          MODEL_PRESETS[0].id;
        setModelId(modelToUse);
        lastModelBySectionRef.current[activeSection] = modelToUse;
      } else {
        // Model is valid, just remember it for this section
        lastModelBySectionRef.current[activeSection] = modelId;
      }
      
      previousSectionRef.current = activeSection;
    } else {
      // Always remember the current model selection for the current section
      // (but don't trigger state updates if section hasn't changed)
      lastModelBySectionRef.current[activeSection] = modelId;
    }
  }, [activeSection, modelId]);

  useEffect(() => {
    // Default to light theme on load; users can toggle to dark manually.
    setTheme("light");
  }, []);

  // Check for new signup and show onboarding notification
  useEffect(() => {
    if (authLoading) return;
    
    try {
      // Check if user just signed up (check sessionStorage flag set during signup)
      const isSigningUp = typeof window !== 'undefined' && sessionStorage.getItem('is_signing_up') === 'true';
      
      // If user is logged in and they were signing up, show notification
      if (user && isSigningUp) {
        setShowOnboardingNotification(true);
        if (typeof window !== 'undefined') {
          try {
            localStorage.setItem('has_seen_onboarding', 'true');
            sessionStorage.removeItem('is_signing_up');
          } catch (e) {
            // localStorage might be disabled, ignore
            console.warn('localStorage not available:', e);
          }
        }
      }
    } catch (error) {
      // sessionStorage might be disabled, ignore
      console.warn('sessionStorage not available:', error);
    }
  }, [user, authLoading]);

  // Load query count from localStorage for non-logged-in users
  useEffect(() => {
    if (authLoading) return;
    
    try {
      if (!user) {
        if (typeof window !== 'undefined') {
          const storedCount = localStorage.getItem('guest_query_count');
          if (storedCount) {
            const count = parseInt(storedCount, 10);
            if (!Number.isNaN(count)) {
              setQueryCount(count);
            }
          }
        }
      } else {
        // Reset query count when user logs in
        if (typeof window !== 'undefined') {
          try {
            localStorage.removeItem('guest_query_count');
          } catch {
            // localStorage might be disabled, ignore
          }
        }
        setQueryCount(0);
      }
    } catch (error) {
      // localStorage might be disabled, ignore
      console.warn('localStorage not available:', error);
    }
  }, [user, authLoading]);

  // Check if features should be disabled (non-logged-in users exceeded limit)
  const isFeatureDisabled = !user && queryCount >= QUERY_LIMIT;

  useEffect(() => {
    const supported = doesBrowserSupportWebLLM();
    setWebLLMSupported(supported);
    if (supported && !webLLMWorkerRef.current) {
      const worker = new Worker(new URL("./web-llm-worker.ts", import.meta.url), { type: "module" });
      webLLMWorkerRef.current = worker;
    }
    return () => {
      webLLMWorkerRef.current?.terminate();
      webLLMWorkerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const supported = doesBrowserSupportTransformersJS();
    setTransformersJSSupported(supported);
    if (supported && !transformersJSWorkerRef.current) {
      const worker = new Worker(new URL("./transformers-js-worker.ts", import.meta.url), { type: "module" });
      transformersJSWorkerRef.current = worker;
    }
    return () => {
      transformersJSWorkerRef.current?.terminate();
      transformersJSWorkerRef.current = null;
      // Clean up vision model when worker is terminated
      visionModelRef.current = null;
    };
  }, []);

  const selectedPreset: ModelPreset = useMemo(
    () => MODEL_PRESETS.find((p) => p.id === modelId) ?? MODEL_PRESETS[0],
    [modelId],
  );

  const systemPrompt = useMemo(
    () => buildDomainSystemPrompt(selectedPreset.domain, selectedPreset.isVision),
    [selectedPreset],
  );

  const defaultSystemPrompt =
    systemPrompt ??
    "You are Solo-Start, a concise local-first copilot. Be clear, structured, and brief.";

  useEffect(() => {
    setAppliedSystemPrompt(systemPrompt ?? "");
    setSystemInput(systemPrompt ?? "");
  }, [systemPrompt]);

  const effectiveSystemPrompt = appliedSystemPrompt || defaultSystemPrompt;

  const resetChat = useCallback(() => {
    if (streamController) {
      streamController.abort();
      setStreamController(null);
    }
    setPending(false);
    setMessages([]);
    setInput("");
    setVisionImage(null);
  }, [streamController]);

  useEffect(() => {
    const previous = previousSectionRef.current;
    if (
      (previous === "chat" && activeSection === "vision") ||
      (previous === "vision" && activeSection === "chat")
    ) {
      resetChat();
    }
    previousSectionRef.current = activeSection;
  }, [activeSection, resetChat]);

  useEffect(() => {
    if (!chatFeedRef.current) return;
    chatFeedRef.current.scrollTop = chatFeedRef.current.scrollHeight;
  }, [messages]);

  const handleEnterSend = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      void sendChat();
    }
  };

  async function ensureModelReady(signal?: AbortSignal) {
    setModelLoading(true);
    setModelProgress(1);
    const res = await fetch("/api/model/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ modelId }),
      signal,
    });
    if (!res.ok || !res.body) {
      setModelLoading(false);
      throw new Error(`Model load failed (${res.status})`);
    }
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const chunk = decoder.decode(value, { stream: true });
      const parts = chunk.trim().split("\n");
      parts.forEach((line) => {
        const pct = Number(line);
        if (!Number.isNaN(pct)) {
          setModelProgress(Math.max(1, Math.min(100, pct)));
        }
      });
    }
    setModelLoading(false);
  }

  async function sendChat(
    promptOverride?: string,
    options: { preserveInput?: boolean } = { preserveInput: false },
  ) {
    if (pending) return;
    
    // Check if features are disabled for non-logged-in users
    if (isFeatureDisabled) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "You&apos;ve reached the limit of 3 queries. Please login to continue using all features." },
      ]);
      return;
    }
    
    const content = promptOverride ?? input;
    const trimmed = content.trim();
    if (!trimmed) return;
    if (activeSection === "vision" && !visionImage) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Please add an image to use the vision model." },
      ]);
      return;
    }
    
    // Increment query count for non-logged-in users
    if (!user) {
      const newCount = queryCount + 1;
      setQueryCount(newCount);
      try {
        if (typeof window !== 'undefined') {
          localStorage.setItem('guest_query_count', newCount.toString());
        }
      } catch (error) {
        // localStorage might be disabled, ignore
        console.warn('localStorage not available:', error);
      }
    }
    
    setPending(true);
    setIsProcessing(true);
    setTranscriptStatus("");

    const userMessage: ChatMessage = { role: "user", content: trimmed };

    const payload = [...messages, userMessage];
    setMessages(payload);
    if (options.preserveInput) {
      setInput(trimmed);
    } else {
      setInput("");
    }

    const controller = new AbortController();
    setStreamController(controller);

    try {
      const presetKind = selectedPreset.kind;
      if (presetKind === "webllm") {
        await runWebLLMChat(payload, controller);
      } else if (presetKind === "vision") {
        // Always use client-side vision inference with WebGPU for fast performance
        if (!transformersJSSupported) {
          throw new Error("WebGPU/Transformers.js is required for vision models. Please use a browser that supports WebGPU.");
        }
        await runClientVisionChat(payload, controller);
      } else {
        // Fall back to server-side inference for text models only
        await ensureModelReady(controller.signal);
        await runServerChat(payload, controller);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: `Error: ${(err as Error).message}` },
      ]);
    } finally {
      setPending(false);
      setIsProcessing(false);
      setStreamController(null);
    }
  }

  async function runWebLLMChat(newMessages: ChatMessage[], controller: AbortController) {
    if (!webLLMSupported) {
      throw new Error("WebGPU/WebLLM not supported in this browser");
    }
    setWebLLMStatus("Preparing model…");
    const model = webLLM(selectedPreset.modelId, {
      worker: webLLMWorkerRef.current ?? undefined,
    });

    const availability = await model.availability();
    if (availability !== "available") {
      await model.createSessionWithProgress?.((progress) => {
        const pct = Math.round(progress.progress * 100);
        setModelProgress(Math.max(1, Math.min(100, pct)));
        setModelLoading(true);
      });
      setModelLoading(false);
    }

    setWebLLMStatus("Generating…");
    // Adapt messages to ModelMessage format (text only for WebLLM)
    const modelMessages = newMessages.map((m) => ({
      role: m.role === "tool" ? "assistant" : m.role,
      content: m.content,
    }));

    const result = streamText({ model, messages: modelMessages, abortSignal: controller.signal });

    let acc = "";
    let firstChunk = true;
    for await (const delta of result.textStream) {
      if (firstChunk) {
        setIsProcessing(false);
        firstChunk = false;
      }
      acc += delta;
      setMessages(() => [...newMessages, { role: "assistant", content: acc }]);
    }
    setWebLLMStatus("");
  }

  async function runClientVisionChat(newMessages: ChatMessage[], controller: AbortController) {
    if (!transformersJSSupported) {
      throw new Error("WebGPU/Transformers.js not supported in this browser");
    }
    if (!visionImage) {
      throw new Error("Image required for vision model");
    }

    // Reuse model instance if available and same model ID (like the working implementation)
    let model = visionModelRef.current;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const needsNewModel = !model || (model as any).modelId !== selectedPreset.modelId;

    if (needsNewModel) {
      setModelLoading(true);
      setModelProgress(1);

      // Verify WebGPU is available before initializing model
      if (!navigator.gpu) {
        throw new Error("WebGPU is not available in this browser. Please use a browser that supports WebGPU (Chrome 113+, Edge 113+, or Safari 18.1+).");
      }

      // Use WebGPU with quantized precision for fast, efficient vision inference
      // Quantized models are 4x faster than fp32 with minimal accuracy loss
      // Create worker if not exists
      if (!transformersJSWorkerRef.current) {
        transformersJSWorkerRef.current = new Worker(
          new URL("./transformers-js-worker.ts", import.meta.url),
          { type: "module" }
        );
      }

      if (process.env.NODE_ENV === 'development') {
        console.log("[Vision Model] Initializing with WebGPU device for optimal performance");
      }
      model = transformersJS(selectedPreset.modelId, {
        isVisionModel: true,
        device: "webgpu",
        // Remove dtype to use default quantized precision (much faster than fp32)
        // This ensures efficient WebGPU usage without laptop lag
        worker: transformersJSWorkerRef.current,
      });
      
      // Log device being used for debugging
      if (process.env.NODE_ENV === 'development') {
        console.log("[Vision Model] Model initialized, device:", "webgpu");
      }

      // Store model ID for comparison
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (model as any).modelId = selectedPreset.modelId;
      visionModelRef.current = model;

      const availability = await model.availability();
      if (availability !== "available") {
        await model.createSessionWithProgress?.((progress: { progress: number } | number) => {
          const pct = typeof progress === "number" 
            ? Math.round(progress * 100)
            : Math.round(progress.progress * 100);
          setModelProgress(Math.max(1, Math.min(100, pct)));
        });
      }
      setModelLoading(false);
    }

    if (!model) {
      throw new Error("Model not initialized");
    }

    // Format messages for vision model (multimodal format)
    // Transform messages to include vision images - using the format transformers.js expects
    // Enhance user prompts to encourage visual understanding, not just text transcription
    const modelMessages = newMessages.map((m) => {
      if (m.role === "user") {
        // Enhance the user prompt to encourage visual understanding and contextual analysis
        const enhancedPrompt = m.content.trim() 
          ? `${m.content}\n\nPlease provide a detailed visual analysis of this image. Focus on understanding what the image shows, its structure, layout, design, and meaning. Describe visual elements, relationships, and context. Mention text content in context of understanding what the image represents.`
          : "Please provide a detailed visual analysis of this image. Describe what the image shows and means - its visual structure, layout, design elements, colors, and overall purpose. Break down the image systematically: start with what it represents, then describe the visual structure and layout, then mention content in context of understanding. Focus on visual understanding and meaning, not just text transcription.";
        
        return {
          role: m.role,
          content: [
            { type: "text", text: enhancedPrompt },
            { type: "image", image: visionImage },
          ],
        };
      }
      return {
        role: m.role === "tool" ? "assistant" : m.role,
        content: m.content,
      };
    });

    const result = streamText({
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      model: model as any, // Type assertion needed for transformers.js model
      system: effectiveSystemPrompt,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      messages: modelMessages as any,
      abortSignal: controller.signal,
      // Add temperature to encourage more detailed, varied responses
      temperature: 0.7, // Slightly higher temperature for more detailed responses
    });

    let acc = "";
    let firstChunk = true;
    for await (const delta of result.textStream) {
      if (firstChunk) {
        setIsProcessing(false);
        firstChunk = false;
      }
      acc += delta;
      setMessages(() => [...newMessages, { role: "assistant", content: acc }]);
    }
  }

  async function runServerChat(newMessages: ChatMessage[], controller: AbortController) {
    const transformedMessages =
      activeSection === "vision" && visionImage
        ? newMessages.map((m) =>
            m.role === "user"
              ? {
                  ...m,
                  content: [
                    { type: "text", text: m.content },
                    { type: "image", image: visionImage },
                  ],
                }
              : m,
          )
        : newMessages;

    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: transformedMessages,
        modelId,
        systemPrompt: effectiveSystemPrompt,
      }),
      signal: controller.signal,
    });

    if (!res.ok || !res.body) {
      throw new Error(`Server error: ${res.status}`);
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let acc = "";
    let firstChunk = true;
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const decoded = decoder.decode(value, { stream: true });
        if (firstChunk && decoded.trim()) {
          setIsProcessing(false);
          firstChunk = false;
        }
        acc += decoded;
        setMessages(() => [
          ...newMessages,
          { role: "assistant", content: acc },
        ]);
      }
    } catch (error) {
      if ((error as Error).name !== "AbortError") {
        throw error;
      }
    }
  }

  async function runStructured() {
    if (isFeatureDisabled) {
      setStructuredError("You&apos;ve reached the limit of 3 queries. Please login to continue using all features.");
      return;
    }

    if (!webLLMSupported) {
      setStructuredError("WebGPU/WebLLM not supported in this browser. Please use a browser that supports WebGPU.");
      return;
    }
    
    // Increment query count for non-logged-in users
    if (!user) {
      const newCount = queryCount + 1;
      setQueryCount(newCount);
      try {
        if (typeof window !== 'undefined') {
          localStorage.setItem('guest_query_count', newCount.toString());
        }
      } catch (error) {
        // localStorage might be disabled, ignore
        console.warn('localStorage not available:', error);
      }
    }
    
    setStructuredError("");
    setStructuredResult(null);
    setStructuredLoading(true);
    setIsProcessing(true);
    setCopySuccess(false);

    try {
      // Initialize WebLLM model
      const model = webLLM(selectedPreset.modelId, {
        worker: webLLMWorkerRef.current ?? undefined,
      });

      // Check model availability and load if needed
      const availability = await model.availability();
      if (availability !== "available") {
        setModelLoading(true);
        await model.createSessionWithProgress?.((progress) => {
          const pct = Math.round(progress.progress * 100);
          setModelProgress(Math.max(1, Math.min(100, pct)));
        });
        setModelLoading(false);
      }

      // Build system prompt with explicit JSON structure instructions
      const baseSystemPrompt = effectiveSystemPrompt?.trim()?.length
        ? effectiveSystemPrompt
        : buildDomainSystemPrompt(selectedPreset.domain, false);
      
      // Create a more explicit prompt that guides the model better
      const userPrompt = structuredPrompt || "Generate a concise plan with 3 steps.";
      const enhancedPrompt = `${userPrompt}

Respond with a JSON object containing:
- "title": a brief title (string)
- "summary": a summary description (string)
- "steps": an array of objects, each with "name" (string) and "detail" (string)

Return ONLY valid JSON, no other text.`;

      // Define schema
      const structuredSchema = z.object({
        title: z.string(),
        summary: z.string(),
        steps: z.array(
          z.object({
            name: z.string(),
            detail: z.string(),
          }),
        ),
      });

      // Generate structured JSON object with retry support
      let result: Awaited<ReturnType<typeof generateObject>> | null = null;
      let lastError: Error | null = null;
      const maxRetries = 2;
      
      for (let attempt = 0; attempt <= maxRetries; attempt++) {
        try {
          result = await generateObject({
            model,
            system: baseSystemPrompt,
            prompt: enhancedPrompt,
            schema: structuredSchema,
          });
          break; // Success, exit retry loop
        } catch (error) {
          lastError = error as Error;
          if (attempt < maxRetries) {
            // Wait a bit before retrying
            await new Promise(resolve => setTimeout(resolve, 500));
            continue;
          }
          throw error; // Re-throw on last attempt
        }
      }
      
      if (!result) {
        throw lastError || new Error("Failed to generate structured output");
      }

      setStructuredResult(result.object as object);
      setIsProcessing(false);
      setStructuredLoading(false);
    } catch (error) {
      setStructuredResult(null);
      setStructuredLoading(false);
      setIsProcessing(false);
      const errorMessage = (error as Error).message || "Failed to generate JSON";
      
      // Provide more helpful error messages
      if (errorMessage.includes("did not match schema") || errorMessage.includes("No object generated")) {
        setStructuredError(
          "The model's response didn't match the expected format. Please try again with a simpler or more specific prompt."
        );
      } else {
        setStructuredError(errorMessage);
      }
      
      console.error("Structured JSON generation error:", error);
    }
  }

  function copyStructuredJSON() {
    if (!structuredResult) return;
    
    const jsonString = JSON.stringify(structuredResult, null, 2);
    navigator.clipboard.writeText(jsonString).then(() => {
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    }).catch((error) => {
      console.error('Failed to copy:', error);
      setStructuredError("Failed to copy to clipboard");
    });
  }

  function downloadStructuredJSON() {
    if (!structuredResult) return;
    
    const jsonString = JSON.stringify(structuredResult, null, 2);
    const blob = new Blob([jsonString], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, -5);
    const filename = `structured-output-${timestamp}.json`;
    
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  // Helper functions for embeddings
  function cosineSimilarity(embedding1: number[], embedding2: number[]): number {
    if (embedding1.length !== embedding2.length) return 0;
    let dotProduct = 0;
    let norm1 = 0;
    let norm2 = 0;
    for (let i = 0; i < embedding1.length; i++) {
      dotProduct += embedding1[i] * embedding2[i];
      norm1 += embedding1[i] * embedding1[i];
      norm2 += embedding2[i] * embedding2[i];
    }
    const denominator = Math.sqrt(norm1) * Math.sqrt(norm2);
    return denominator === 0 ? 0 : dotProduct / denominator;
  }

  function findSimilarTexts(
    queryEmbedding: number[],
    storedTexts: Array<{ id: string; text: string; embedding: number[]; timestamp: number }>,
    topK: number = 5
  ): Array<{ text: string; similarity: number; id: string }> {
    const results = storedTexts.map((item) => ({
      id: item.id,
      text: item.text,
      similarity: cosineSimilarity(queryEmbedding, item.embedding),
    }));
    return results
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, topK)
      .filter((r) => r.similarity > 0);
  }

  function generateSimilarityMatrix(embeddings: number[][]): number[][] {
    const matrix: number[][] = [];
    for (let i = 0; i < embeddings.length; i++) {
      const row: number[] = [];
      for (let j = 0; j < embeddings.length; j++) {
        row.push(cosineSimilarity(embeddings[i], embeddings[j]));
      }
      matrix.push(row);
    }
    return matrix;
  }

  function saveToStorage(texts: Array<{ id: string; text: string; embedding: number[]; timestamp: number }>) {
    try {
      if (typeof window !== 'undefined') {
        const data = JSON.stringify(texts);
        const sizeInMB = new Blob([data]).size / (1024 * 1024);
        if (sizeInMB > 4.5) {
          console.warn('Storage approaching 5MB limit');
        }
        localStorage.setItem('embedding_library', data);
      }
    } catch (error) {
      console.warn('Failed to save to localStorage:', error);
    }
  }

  function loadFromStorage(): Array<{ id: string; text: string; embedding: number[]; timestamp: number }> {
    try {
      if (typeof window !== 'undefined') {
        const data = localStorage.getItem('embedding_library');
        if (data) {
          return JSON.parse(data);
        }
      }
    } catch (error) {
      console.warn('Failed to load from localStorage:', error);
    }
    return [];
  }

  useEffect(() => {
    // Load stored texts on mount
    const loaded = loadFromStorage();
    if (loaded.length > 0) {
      setStoredTexts(loaded);
    }
  }, []);

  async function generateEmbeddings(texts: string[]): Promise<number[][]> {
    if (texts.length === 0) return [];
    
    const res = await fetch("/api/embed", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ texts }),
    });
    const json = await res.json();
    return (json.embeddings || []) as number[][];
  }

  async function runEmbeddings() {
    if (isFeatureDisabled) {
      return;
    }
    
    setEmbedLoading(true);
    
    // Increment query count for non-logged-in users
    if (!user) {
      const newCount = queryCount + 1;
      setQueryCount(newCount);
      try {
        if (typeof window !== 'undefined') {
          localStorage.setItem('guest_query_count', newCount.toString());
        }
      } catch (error) {
        console.warn('localStorage not available:', error);
      }
    }
    
    try {
      const lines = embedText
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);
      
      if (lines.length === 0) {
        setEmbedLoading(false);
        return;
      }

      const embeddings = await generateEmbeddings(lines);
      
      if (embedMode === "compare") {
        setEmbedTexts(lines);
        setAllEmbeddings(embeddings);
        if (embeddings.length > 0) {
          const matrix = generateSimilarityMatrix(embeddings);
          setComparisonResults(matrix);
        }
      } else if (embedMode === "visualize") {
        setEmbedTexts(lines);
        setAllEmbeddings(embeddings);
        if (embeddings.length > 0) {
          const matrix = generateSimilarityMatrix(embeddings);
          setComparisonResults(matrix);
        }
      }
    } catch (error) {
      console.error('Failed to generate embeddings:', error);
    } finally {
      setEmbedLoading(false);
    }
  }

  async function addToLibrary() {
    if (isFeatureDisabled || !embedText.trim()) return;
    
    setEmbedLoading(true);
    try {
      const lines = embedText
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);
      
      if (lines.length === 0) {
        setEmbedLoading(false);
        return;
      }

      const embeddings = await generateEmbeddings(lines);
      
      const newItems = lines.map((text, idx) => ({
        id: `${Date.now()}-${idx}`,
        text,
        embedding: embeddings[idx] || [],
        timestamp: Date.now(),
      }));

      const updated = [...storedTexts, ...newItems];
      setStoredTexts(updated);
      saveToStorage(updated);
      setEmbedText("");
    } catch (error) {
      console.error('Failed to add to library:', error);
    } finally {
      setEmbedLoading(false);
    }
  }

  async function runSearch() {
    if (isFeatureDisabled || !searchQuery.trim() || storedTexts.length === 0) {
      setSearchResults([]);
      return;
    }
    
    setEmbedLoading(true);
    try {
      const queryEmbeddings = await generateEmbeddings([searchQuery]);
      if (queryEmbeddings.length > 0) {
        const results = findSimilarTexts(queryEmbeddings[0], storedTexts, 10);
        setSearchResults(results);
      }
    } catch (error) {
      console.error('Failed to search:', error);
    } finally {
      setEmbedLoading(false);
    }
  }

  function removeFromLibrary(id: string) {
    const updated = storedTexts.filter((item) => item.id !== id);
    setStoredTexts(updated);
    saveToStorage(updated);
  }

  function exportEmbeddings() {
    if (allEmbeddings.length === 0) return;
    
    const data = {
      texts: embedTexts,
      embeddings: allEmbeddings,
      similarityMatrix: comparisonResults,
      timestamp: new Date().toISOString(),
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, -5);
    const filename = `embeddings-${timestamp}.json`;
    
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  async function sendTranscriptionBase64(base64: string) {
    if (isFeatureDisabled) {
      setTranscriptError("You&apos;ve reached the limit of 3 queries. Please login to continue using all features.");
      setTranscriptStatus("");
      return;
    }
    
    // Increment query count for non-logged-in users
    if (!user) {
      const newCount = queryCount + 1;
      setQueryCount(newCount);
      try {
        if (typeof window !== 'undefined') {
          localStorage.setItem('guest_query_count', newCount.toString());
        }
      } catch (error) {
        // localStorage might be disabled, ignore
        console.warn('localStorage not available:', error);
      }
    }
    
    setTranscriptError("");
    setTranscriptStatus("Processing...");
    const res = await fetch("/api/transcribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ audioBase64: base64 }),
    });

    if (!res.ok) {
      const text = await res.text();
      setTranscriptStatus("");
      setTranscriptError(text || "Transcription failed");
      return;
    }

    const json = await res.json();
    setTranscriptStatus("");
    setTranscript(json.text ?? "No transcript");
  }

  async function runTranscription(file: File | null) {
    if (!file) return;
    const buffer = await file.arrayBuffer();
    const base64 = arrayBufferToBase64(buffer);
    await sendTranscriptionBase64(base64);
  }

  function arrayBufferToBase64(buffer: ArrayBuffer) {
    const bytes = new Uint8Array(buffer);
    let binary = "";
    for (let i = 0; i < bytes.byteLength; i += 1) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  function handleQuickPrompt(prompt: string) {
    setActiveSection("chat");
    setInput(prompt);
    void sendChat(prompt, { preserveInput: true });
  }

  function handleVisionFile(file: File | null) {
    if (!file) {
      setVisionImage(null);
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      setVisionImage(result);
    };
    reader.readAsDataURL(file);
  }

  async function startRecording() {
    if (recording) return;
    setTranscriptError("");
    setTranscriptStatus("Listening...");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };
      recorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        const buffer = await blob.arrayBuffer();
        const base64 = arrayBufferToBase64(buffer);
        await sendTranscriptionBase64(base64);
        stream.getTracks().forEach((t) => t.stop());
      };
      recorder.start();
      recorderRef.current = recorder;
      setRecording(true);
    } catch (error) {
      setTranscriptStatus("");
      setTranscriptError((error as Error).message || "Microphone permission denied");
    }
  }

  function stopRecording() {
    const recorder = recorderRef.current;
    if (!recorder) return;
    recorder.stop();
    setRecording(false);
  }

  const processingText = useMemo(() => {
    return activeSection === "vision" ? "Image is being processed..." : "Response is being processed...";
  }, [activeSection]);

  function renderMessages() {
    if (messages.length === 0 && !isProcessing) {
      return <div className={styles.placeholder}>No messages yet. Try a quick prompt to start.</div>;
    }
    
    return (
      <div>
        {messages.length > 0 && messages.map((m, i) => (
          <div key={`${m.role}-${i}`} className={styles.messageRow}>
            <span className={styles.messageRole}>{m.role}</span>
            <div className={styles.messageText}>
              <MarkdownRenderer content={m.content || ""} />
            </div>
          </div>
        ))}
        {isProcessing && (
          <div className={styles.loaderContainer}>
            <div className={styles.loader}>
              <div className={styles.loaderDot}></div>
              <div className={styles.loaderDot}></div>
              <div className={styles.loaderDot}></div>
            </div>
            <p className={styles.loaderText}>{processingText}</p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`${styles.page} ${styles[theme]}`}>
      {showOnboardingNotification && (
        <Notification
          message="Check the link on email to complete onboarding to access all features"
          onClose={() => setShowOnboardingNotification(false)}
          type="info"
        />
      )}
      <div className={styles.shell}>
        <aside className={styles.sidebar}>
          <div className={styles.brandRow}>
            <div className={styles.brandMark}>
              <Image src="/logo.jpg" alt="Solo-Start logo" width={44} height={44} className={styles.brandLogo} />
            </div>
            <div>
              <p className={styles.brandEyebrow}>Local-first cockpit</p>
              <h1 className={styles.brandTitle}>Solo-Start</h1>
              <p className={styles.brandTagline}>Launch smarter, faster.</p>
            </div>
          </div>

          <div className={styles.sidebarControls}>
            <div className={styles.controlGroup}>
              <label className={styles.label}>Theme</label>
              <button
                type="button"
                className={styles.toggle}
                onClick={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}
              >
                {theme === "dark" ? "🌙 Dark" : "☀️ Light"}
              </button>
            </div>
            <div className={styles.controlGroup}>
              <label className={styles.label}>Model</label>
              <select
                className={styles.select}
                value={modelId}
                onChange={(e) => setModelId(e.target.value)}
              >
                {MODEL_PRESETS.filter((p) =>
                  activeSection === "vision" ? p.kind === "vision" : p.kind === "webllm",
                ).map((preset) => (
                  <option key={preset.id} value={preset.id}>
                    {preset.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className={styles.navWrapper}>
            <p className={styles.label}>Sections</p>
            <nav className={styles.navList}>
              {navSections.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`${styles.navItem} ${
                    activeSection === item.id ? styles.navItemActive : ""
                  }`}
                  onClick={() => setActiveSection(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </nav>
            <div className={styles.mobileSwitch}>
              <label className={styles.label} htmlFor="section-switch">
                Quick switch
              </label>
              <select
                id="section-switch"
                className={styles.select}
                value={activeSection}
                onChange={(e) => setActiveSection(e.target.value)}
              >
                {navSections.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

              <div className={styles.sidebarHint}>
                <p className={styles.hintTitle}>Pilot notes</p>
                <p className={styles.hintBody}>
                  Choose a section to focus. Chat supports tools and vision; JSON panel is for
                  structure; embeddings and transcription sit beside for quick prototyping.
                </p>
                {modelLoading && (
                  <div className={styles.progressWrap}>
                    <div className={styles.progressBar} style={{ width: `${Math.round(modelProgress)}%` }} />
                    <span className={styles.progressText}>Loading model… {Math.round(modelProgress)}%</span>
                  </div>
                )}
              </div>
        </aside>

        <main className={styles.content}>
          <div className={styles.hero}>
            <div>
              <p className={styles.heroKicker}>Transformers.js • Local-first</p>
              <h2 className={styles.heroTitle}>Solo-Start Control Deck</h2>
              <p className={styles.heroSubtitle}>
                A futuristic workspace for chat, planning, embeddings, and transcription with zero
                cloud keys.
              </p>
              <AuthStatus />
              {isFeatureDisabled && (
                <div style={{ 
                  marginTop: '12px', 
                  padding: '12px 16px', 
                  backgroundColor: 'rgba(245, 158, 11, 0.1)',
                  border: '1px solid rgba(245, 158, 11, 0.3)',
                  borderRadius: '8px',
                  color: 'var(--text-primary)'
                }}>
                  <p style={{ margin: 0, fontSize: '14px', fontWeight: 500 }}>
                    ⚠️ You&apos;ve reached the limit of 3 queries. Please <a href="/login" style={{ color: 'var(--accent)', textDecoration: 'underline' }}>login</a> to continue using all features.
                  </p>
                </div>
              )}
                <div className={styles.heroBadges}>
                  <span className={styles.pill}>{selectedPreset.label}</span>
                  {modelLoading && (
                    <span className={styles.badgeMuted}>
                      Downloading… {Math.round(modelProgress)}%
                    </span>
                  )}
                </div>
            </div>
            <div className={styles.heroSystem}>
                <p className={styles.label}>Active system prompt</p>
                <textarea
                  className={styles.systemInput}
                  value={systemInput}
                  onChange={(e) => setSystemInput(e.target.value)}
                />
                <div className={styles.systemActions}>
                  <button
                    type="button"
                    className={styles.primaryButton}
                    onClick={() => setAppliedSystemPrompt(systemInput || "")}
                  >
                    Apply prompt
                  </button>
                  <button
                    type="button"
                    className={styles.secondaryButton}
                    onClick={() => {
                      setSystemInput(systemPrompt ?? "");
                      setAppliedSystemPrompt(systemPrompt ?? "");
                    }}
                  >
                    Reset to preset
                  </button>
                  <span className={styles.statusText}>In use: {appliedSystemPrompt.length} chars</span>
                </div>
            </div>
          </div>

          {activeSection === "guide" && (
            <Panel
              title="User guide"
              caption="Onboarding in 60 seconds"
              actionSlot={<span className={styles.pill}>Solo-Start</span>}
            >
              <div className={styles.guideGrid}>
                <div className={styles.guideCard}>
                  <p className={styles.guideTitle}>1. Pick your model</p>
                  <p className={styles.guideText}>
                    Use the selector on the left to swap between text and vision presets. The
                    system prompt preview updates instantly. Adjust the system prompt if you need a
                    different persona or constraints.
                  </p>
                </div>
                <div className={styles.guideCard}>
                  <p className={styles.guideTitle}>2. Start chatting</p>
                  <p className={styles.guideText}>
                    Jump into Chat & vision. Use quick prompt bubbles or type your own; messages
                    stream back live. Stop the stream anytime with the stop button.
                  </p>
                </div>
                <div className={styles.guideCard}>
                  <p className={styles.guideTitle}>3. Prototype structured</p>
                  <p className={styles.guideText}>
                    Structured JSON turns a prompt into a predictable object—use it for plans or
                    specs. Embeddings show a vector preview. Transcription accepts uploads or
                    microphone recording.
                  </p>
                </div>
              </div>
            </Panel>
          )}

              {activeSection === "chat" && (
            <Panel
              title="Chat"
              caption="Tool-calling friendly text chat"
              actionSlot={
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <span className={styles.badgeMuted}>{pending ? "Responding..." : "Ready"}</span>
                  <button
                    type="button"
                    className={styles.secondaryButton}
                    onClick={resetChat}
                    disabled={messages.length === 0 && !input.trim()}
                  >
                    Clear chat
                  </button>
                </div>
              }
            >
              <div className={styles.quickPrompts}>
                {quickPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    className={styles.promptChip}
                    onClick={() => handleQuickPrompt(prompt)}
                    disabled={pending || isFeatureDisabled}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
              <div className={styles.chatFeed} ref={chatFeedRef}>
                {renderMessages()}
              </div>
              <div className={styles.inputRow}>
                <input
                  className={styles.textInput}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={isFeatureDisabled ? "Please login to continue..." : "Type a message or pick a quick prompt..."}
                  disabled={pending || isFeatureDisabled}
                  onKeyDown={handleEnterSend}
                />
                <button
                  type="button"
                  className={styles.primaryButton}
                  onClick={() => sendChat()}
                  disabled={pending || !input.trim() || isFeatureDisabled}
                >
                  {pending ? "Streaming..." : "Send"}
                </button>
                <button
                  type="button"
                  className={styles.secondaryButton}
                  onClick={() => {
                    if (streamController) {
                      streamController.abort();
                    }
                    setPending(false);
                  }}
                  disabled={!pending}
                >
                  Stop
                </button>
              </div>
            </Panel>
          )}

          {activeSection === "vision" && (
            <Panel
              title="Vision"
              caption="Upload an image + prompt"
              actionSlot={
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <span className={styles.badgeMuted}>{pending ? "Responding..." : "Ready"}</span>
                  <button
                    type="button"
                    className={styles.secondaryButton}
                    onClick={resetChat}
                    disabled={messages.length === 0 && !input.trim() && !visionImage}
                  >
                    Clear chat
                  </button>
                </div>
              }
            >
              <div className={styles.inputRow}>
                <label className={styles.fileInput}>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleVisionFile(e.target.files?.[0] ?? null)}
                    disabled={isFeatureDisabled}
                  />
                  <span>Upload image</span>
                </label>
                {visionImage && (
                  <div className={styles.imagePreview}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={visionImage} alt="Uploaded" />
                    <button
                      type="button"
                      className={styles.secondaryButton}
                      onClick={() => setVisionImage(null)}
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>
              <div className={styles.chatFeed} ref={chatFeedRef}>
                {renderMessages()}
              </div>
              <div className={styles.inputRow}>
                <input
                  className={styles.textInput}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={isFeatureDisabled ? "Please login to continue..." : "Describe what you want from the image..."}
                  disabled={pending || isFeatureDisabled}
                  onKeyDown={handleEnterSend}
                />
                <button
                  type="button"
                  className={styles.primaryButton}
                  onClick={() => sendChat()}
                  disabled={pending || !input.trim() || isFeatureDisabled}
                >
                  {pending ? "Streaming..." : "Send"}
                </button>
                <button
                  type="button"
                  className={styles.secondaryButton}
                  onClick={() => {
                    if (streamController) {
                      streamController.abort();
                    }
                    setPending(false);
                  }}
                  disabled={!pending}
                >
                  Stop
                </button>
              </div>
            </Panel>
          )}

          {activeSection === "structured" && (
            <Panel
              title="Structured JSON"
              caption="generateObject playground"
              actionSlot={<span className={styles.badgeMuted}>{selectedPreset.label}</span>}
            >
              <p className={styles.panelHelper}>
                Describe the JSON you want. The model returns a typed object (title, summary, steps)
                using your current system prompt.
              </p>
              <textarea
                className={styles.textArea}
                value={structuredPrompt}
                onChange={(e) => setStructuredPrompt(e.target.value)}
                disabled={isFeatureDisabled || structuredLoading}
                placeholder={isFeatureDisabled ? "Please login to continue using this feature..." : undefined}
              />
              <div className={styles.inputRow}>
                <button 
                  type="button" 
                  className={styles.primaryButton} 
                  onClick={runStructured} 
                  disabled={isFeatureDisabled || structuredLoading || isProcessing}
                >
                  {structuredLoading || isProcessing ? "Generating..." : "Generate JSON"}
                </button>
                {structuredResult && !structuredLoading && <span className={styles.badge}>Ready</span>}
                {structuredError && <span className={styles.badgeMuted}>Error</span>}
                {copySuccess && <span className={styles.badge} style={{ background: "var(--accent-2)", color: "var(--bg)" }}>Copied!</span>}
              </div>
              {structuredError && <p className={styles.errorText}>{structuredError}</p>}
              {structuredResult && (
                <div className={styles.jsonViewer}>
                  <div className={styles.jsonActionRow}>
                    <button 
                      type="button" 
                      className={styles.jsonActionButton}
                      onClick={copyStructuredJSON}
                      title="Copy to clipboard"
                    >
                      Copy
                    </button>
                    <button 
                      type="button" 
                      className={styles.jsonActionButton}
                      onClick={downloadStructuredJSON}
                      title="Download as JSON file"
                    >
                      Download
                    </button>
                  </div>
                  <pre className={styles.jsonCodeBlock}>
                    {JSON.stringify(structuredResult, null, 2)}
                  </pre>
                </div>
              )}
            </Panel>
          )}

          {activeSection === "embeddings" && (
            <Panel
              title="Embeddings"
              caption="Semantic search, comparison & visualization"
            >
              {/* Tab Navigation */}
              <div className={styles.tabContainer}>
                <button
                  type="button"
                  className={`${styles.tab} ${embedMode === "compare" ? styles.tabActive : ""}`}
                  onClick={() => setEmbedMode("compare")}
                >
                  Embed & Compare
                </button>
                <button
                  type="button"
                  className={`${styles.tab} ${embedMode === "search" ? styles.tabActive : ""}`}
                  onClick={() => setEmbedMode("search")}
                >
                  Semantic Search
                </button>
                <button
                  type="button"
                  className={`${styles.tab} ${embedMode === "visualize" ? styles.tabActive : ""}`}
                  onClick={() => setEmbedMode("visualize")}
                >
                  Visualization
                </button>
              </div>

              {/* Mode 1: Embed & Compare */}
              {embedMode === "compare" && (
                <div className={styles.embedModeContent}>
                  <p className={styles.panelHelper}>
                    Enter multiple texts (one per line) to generate embeddings and compare their similarity. 
                    Similarity scores range from -1 (opposite) to 1 (identical).
                  </p>
                  <textarea
                    className={styles.textArea}
                    value={embedText}
                    onChange={(e) => setEmbedText(e.target.value)}
                    disabled={isFeatureDisabled}
                    placeholder={isFeatureDisabled ? "Please login to continue..." : "The cat sat on the mat\nA feline rested on a rug\nDogs are loyal pets"}
                    rows={6}
                  />
                  <div className={styles.inputRow}>
                    <button 
                      type="button" 
                      className={styles.primaryButton} 
                      onClick={runEmbeddings} 
                      disabled={isFeatureDisabled || embedLoading}
                    >
                      {embedLoading ? "Processing..." : "Compare"}
                    </button>
                  </div>
                  
                  {comparisonResults && comparisonResults.length > 0 && (
                    <div className={styles.comparisonResults}>
                      <h4 className={styles.resultsTitle}>Similarity Matrix</h4>
                      <div className={styles.similarityMatrix}>
                        <table className={styles.similarityTable}>
                          <thead>
                            <tr>
                              <th></th>
                              {embedTexts.map((_, i) => (
                                <th key={i} className={styles.matrixHeader}>Text {i + 1}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {comparisonResults.map((row, i) => (
                              <tr key={i}>
                                <td className={styles.matrixHeader}>Text {i + 1}</td>
                                {row.map((similarity, j) => (
                                  <td 
                                    key={j} 
                                    className={styles.similarityCell}
                                    style={{
                                      backgroundColor: `rgba(124, 58, 237, ${Math.max(0, similarity) * 0.3})`,
                                      color: similarity > 0.7 ? 'var(--text-primary)' : similarity > 0.4 ? 'var(--text-secondary)' : 'var(--muted)',
                                    }}
                                  >
                                    {similarity.toFixed(2)}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      <div className={styles.comparisonList}>
                        <h4 className={styles.resultsTitle}>Pairwise Comparisons</h4>
                        {comparisonResults.map((row, i) => 
                          row.map((similarity, j) => {
                            if (i >= j) return null;
                            return (
                              <div key={`${i}-${j}`} className={styles.comparisonItem}>
                                <div className={styles.comparisonTexts}>
                                  <span className={styles.comparisonText1}>&quot;{embedTexts[i]}&quot;</span>
                                  <span className={styles.comparisonVs}>vs</span>
                                  <span className={styles.comparisonText2}>&quot;{embedTexts[j]}&quot;</span>
                                </div>
                                <span 
                                  className={styles.similarityScore}
                                  style={{
                                    color: similarity > 0.7 ? 'var(--accent-2)' : similarity > 0.4 ? 'var(--accent)' : 'var(--muted)',
                                  }}
                                >
                                  {similarity.toFixed(3)}
                                </span>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Mode 2: Semantic Search */}
              {embedMode === "search" && (
                <div className={styles.embedModeContent}>
                  <div className={styles.searchSection}>
                    <h4 className={styles.sectionTitle}>Add to Library</h4>
                    <p className={styles.panelHelper}>
                      Add texts to your searchable library. Each line will be stored with its embedding.
                    </p>
                    <textarea
                      className={styles.textArea}
                      value={embedText}
                      onChange={(e) => setEmbedText(e.target.value)}
                      disabled={isFeatureDisabled}
                      placeholder="Python tutorial\nJavaScript guide\nReact documentation"
                      rows={4}
                    />
                    <div className={styles.inputRow}>
                      <button 
                        type="button" 
                        className={styles.primaryButton} 
                        onClick={addToLibrary} 
                        disabled={isFeatureDisabled || embedLoading}
                      >
                        {embedLoading ? "Adding..." : "Add to Library"}
                      </button>
                      <span className={styles.badge}>{storedTexts.length} items stored</span>
                    </div>
                  </div>

                  <div className={styles.searchSection}>
                    <h4 className={styles.sectionTitle}>Search Library</h4>
                    <p className={styles.panelHelper}>
                      Enter a query to find the most similar texts in your library.
                    </p>
                    <div className={styles.searchInputRow}>
                      <input
                        type="text"
                        className={styles.searchInput}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && runSearch()}
                        disabled={isFeatureDisabled || storedTexts.length === 0}
                        placeholder={storedTexts.length === 0 ? "Add texts to library first..." : "learn programming"}
                      />
                      <button 
                        type="button" 
                        className={styles.primaryButton} 
                        onClick={runSearch} 
                        disabled={isFeatureDisabled || storedTexts.length === 0 || embedLoading}
                      >
                        {embedLoading ? "Searching..." : "Search"}
                      </button>
                    </div>
                    
                    {searchResults.length > 0 && (
                      <div className={styles.searchResults}>
                        <h4 className={styles.resultsTitle}>Top Matches</h4>
                        {searchResults.map((result) => (
                          <div key={result.id} className={styles.searchResultItem}>
                            <div className={styles.searchResultContent}>
                              <p className={styles.searchResultText}>{result.text}</p>
                              <span 
                                className={styles.similarityScore}
                                style={{
                                  color: result.similarity > 0.7 ? 'var(--accent-2)' : result.similarity > 0.4 ? 'var(--accent)' : 'var(--muted)',
                                }}
                              >
                                {result.similarity.toFixed(3)}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {storedTexts.length > 0 && (
                      <div className={styles.libraryList}>
                        <h4 className={styles.resultsTitle}>Library ({storedTexts.length} items)</h4>
                        {storedTexts.map((item) => (
                          <div key={item.id} className={styles.libraryItem}>
                            <span className={styles.libraryText}>{item.text}</span>
                            <button
                              type="button"
                              className={styles.removeButton}
                              onClick={() => removeFromLibrary(item.id)}
                              disabled={isFeatureDisabled}
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Mode 3: Visualization */}
              {embedMode === "visualize" && (
                <div className={styles.embedModeContent}>
                  <p className={styles.panelHelper}>
                    Enter multiple texts to visualize their embeddings and similarity relationships.
                  </p>
                  <textarea
                    className={styles.textArea}
                    value={embedText}
                    onChange={(e) => setEmbedText(e.target.value)}
                    disabled={isFeatureDisabled}
                    placeholder="Machine learning\nArtificial intelligence\nDeep learning\nNeural networks"
                    rows={6}
                  />
                  <div className={styles.inputRow}>
                    <button 
                      type="button" 
                      className={styles.primaryButton} 
                      onClick={runEmbeddings} 
                      disabled={isFeatureDisabled || embedLoading}
                    >
                      {embedLoading ? "Processing..." : "Visualize"}
                    </button>
                    {allEmbeddings.length > 0 && (
                      <button 
                        type="button" 
                        className={styles.secondaryButton} 
                        onClick={exportEmbeddings}
                      >
                        Export JSON
                      </button>
                    )}
                  </div>

                  {comparisonResults && comparisonResults.length > 0 && (
                    <div className={styles.visualizationResults}>
                      <h4 className={styles.resultsTitle}>Similarity Heatmap</h4>
                      <div className={styles.heatmapContainer}>
                        <div className={styles.heatmap}>
                          {comparisonResults.map((row, i) => (
                            <div key={i} className={styles.heatmapRow}>
                              {row.map((similarity, j) => (
                                <div
                                  key={j}
                                  className={styles.heatmapCell}
                                  style={{
                                    backgroundColor: similarity > 0.7 
                                      ? `rgba(34, 211, 238, ${similarity * 0.6})` 
                                      : similarity > 0.4 
                                      ? `rgba(124, 58, 237, ${similarity * 0.5})`
                                      : `rgba(113, 130, 166, ${Math.max(0, similarity) * 0.3})`,
                                  }}
                                  title={`Text ${i + 1} vs Text ${j + 1}: ${similarity.toFixed(3)}`}
                                >
                                  <span className={styles.heatmapValue}>{similarity.toFixed(2)}</span>
                                </div>
                              ))}
                            </div>
                          ))}
                        </div>
                        <div className={styles.heatmapLabels}>
                          {embedTexts.map((text, i) => (
                            <div key={i} className={styles.heatmapLabel}>
                              <span className={styles.heatmapLabelNum}>{i + 1}</span>
                              <span className={styles.heatmapLabelText} title={text}>
                                {text.length > 30 ? text.substring(0, 30) + "..." : text}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {allEmbeddings.length > 0 && (
                        <div className={styles.vectorPreview}>
                          <h4 className={styles.resultsTitle}>Vector Preview (First 16 dimensions)</h4>
                          {allEmbeddings.map((embedding, idx) => (
                            <div key={idx} className={styles.vectorContainer}>
                              <div className={styles.vectorLabel}>Text {idx + 1}: &quot;{embedTexts[idx]}&quot;</div>
                              <div className={styles.vectorBars}>
                                {embedding.slice(0, 16).map((value, dimIdx) => (
                                  <div
                                    key={dimIdx}
                                    className={styles.vectorBar}
                                    style={{
                                      height: `${Math.abs(value) * 100}%`,
                                      backgroundColor: value > 0 ? 'var(--accent)' : 'var(--accent-2)',
                                    }}
                                    title={`Dim ${dimIdx + 1}: ${value.toFixed(3)}`}
                                  />
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </Panel>
          )}

          {activeSection === "transcription" && (
            <Panel
              title="Transcription"
              caption="whisper-base demo"
              actionSlot={<span className={styles.badgeMuted}>Audio → text</span>}
            >
              <p className={styles.panelHelper}>
                Upload audio or record with your mic. Output uses the current system prompt context.
              </p>
              <label className={styles.fileInput}>
                <input
                  type="file"
                  accept="audio/*"
                  onChange={(e) => runTranscription(e.target.files?.[0] ?? null)}
                  disabled={isFeatureDisabled}
                />
                <span>Upload audio</span>
              </label>
              <div className={styles.inputRow}>
                {!recording ? (
                  <button type="button" className={styles.primaryButton} onClick={startRecording} disabled={isFeatureDisabled}>
                    🎙️ Start mic
                  </button>
                ) : (
                  <button type="button" className={styles.secondaryButton} onClick={stopRecording}>
                    ⏹ Stop & transcribe
                  </button>
                )}
                <span className={styles.statusText}>{transcriptStatus}</span>
              </div>
              {transcript && (
                <p className={styles.transcript}>
                  <strong>Transcript:</strong> {transcript}
                </p>
              )}
              {transcriptError && <p className={styles.errorText}>{transcriptError}</p>}
            </Panel>
          )}
        </main>
      </div>
    </div>
  );
}
