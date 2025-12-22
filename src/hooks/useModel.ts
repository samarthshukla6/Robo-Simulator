/**
 * Hook for managing model state and operations
 */

import { useEffect, useMemo, useRef, useState } from "react";
import { doesBrowserSupportWebLLM } from "@built-in-ai/web-llm";
import { doesBrowserSupportTransformersJS } from "@built-in-ai/transformers-js";
import { MODEL_PRESETS, ModelPreset, buildDomainSystemPrompt } from "@/lib/ai/models";

export function useModel(activeSection: string) {
  const [modelId, setModelId] = useState<string>(
    MODEL_PRESETS.find((p) => p.id === "llama32-1b-general")?.id ?? 
    MODEL_PRESETS.find((p) => p.kind === "webllm")?.id ?? 
    MODEL_PRESETS[0].id,
  );
  const [modelLoading, setModelLoading] = useState(false);
  const [modelProgress, setModelProgress] = useState(0);
  const [webLLMSupported, setWebLLMSupported] = useState<boolean | null>(null);
  const [webLLMStatus, setWebLLMStatus] = useState<string>("");
  const [transformersJSSupported, setTransformersJSSupported] = useState<boolean | null>(null);
  
  const webLLMWorkerRef = useRef<Worker | null>(null);
  const transformersJSWorkerRef = useRef<Worker | null>(null);
  const visionModelRef = useRef<ReturnType<typeof import("@built-in-ai/transformers-js").transformersJS> | null>(null);
  const previousSectionRef = useRef<string>(activeSection);
  
  // Store last selected model for each section
  const lastModelBySectionRef = useRef<Record<string, string>>({
    chat: MODEL_PRESETS.find((p) => p.id === "llama32-1b-general")?.id ?? MODEL_PRESETS.find((p) => p.kind === "webllm")?.id ?? MODEL_PRESETS[0].id,
    vision: MODEL_PRESETS.find((p) => p.id === "smolvlm2-500m-general")?.id ?? 
            MODEL_PRESETS.find((p) => p.kind === "vision")?.id ?? 
            MODEL_PRESETS[0].id,
  });

  // Auto-switch model when section changes
  useEffect(() => {
    if (previousSectionRef.current === activeSection && previousSectionRef.current === "chat") {
      const targetKind = activeSection === "vision" ? "vision" : "webllm";
      const currentPreset = MODEL_PRESETS.find((p) => p.id === modelId);
      const isValidForSection = currentPreset?.kind === targetKind;
      
      if (!isValidForSection) {
        const modelToUse = lastModelBySectionRef.current[activeSection] || 
          MODEL_PRESETS.find((p) => p.kind === targetKind)?.id ||
          MODEL_PRESETS[0].id;
        setModelId(modelToUse);
        lastModelBySectionRef.current[activeSection] = modelToUse;
      }
    }
    
    const previousSection = previousSectionRef.current;
    
    if (previousSection !== activeSection) {
      const targetKind = activeSection === "vision" ? "vision" : "webllm";
      const lastModelForSection = lastModelBySectionRef.current[activeSection];
      
      const currentPreset = MODEL_PRESETS.find((p) => p.id === modelId);
      const isValidForSection = currentPreset?.kind === targetKind;
      
      if (!isValidForSection) {
        const modelToUse = lastModelForSection || 
          MODEL_PRESETS.find((p) => p.kind === targetKind)?.id ||
          MODEL_PRESETS[0].id;
        setModelId(modelToUse);
        lastModelBySectionRef.current[activeSection] = modelToUse;
      } else {
        lastModelBySectionRef.current[activeSection] = modelId;
      }
      
      previousSectionRef.current = activeSection;
    } else {
      lastModelBySectionRef.current[activeSection] = modelId;
    }
  }, [activeSection, modelId]);

  // Initialize WebLLM support
  useEffect(() => {
    const supported = doesBrowserSupportWebLLM();
    setWebLLMSupported(supported);
    if (supported && !webLLMWorkerRef.current) {
      const worker = new Worker(new URL("../app/web-llm-worker.ts", import.meta.url), { type: "module" });
      webLLMWorkerRef.current = worker;
    }
    return () => {
      webLLMWorkerRef.current?.terminate();
      webLLMWorkerRef.current = null;
    };
  }, []);

  // Initialize TransformersJS support
  useEffect(() => {
    const supported = doesBrowserSupportTransformersJS();
    setTransformersJSSupported(supported);
    if (supported && !transformersJSWorkerRef.current) {
      const worker = new Worker(new URL("../app/transformers-js-worker.ts", import.meta.url), { type: "module" });
      transformersJSWorkerRef.current = worker;
    }
    return () => {
      transformersJSWorkerRef.current?.terminate();
      transformersJSWorkerRef.current = null;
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

  return {
    modelId,
    setModelId,
    modelLoading,
    setModelLoading,
    modelProgress,
    setModelProgress,
    webLLMSupported,
    webLLMStatus,
    setWebLLMStatus,
    transformersJSSupported,
    selectedPreset,
    systemPrompt,
    webLLMWorkerRef,
    transformersJSWorkerRef,
    visionModelRef,
    ensureModelReady,
  };
}

