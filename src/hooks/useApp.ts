/**
 * Main hook that combines all feature hooks
 */

import { useEffect, useState } from "react";
import { useAuth } from "./useAuth";
import { useModel } from "./useModel";
import { useChat } from "./useChat";
import { useVision } from "./useVision";
import { useStructured } from "./useStructured";
import { useEmbeddings } from "./useEmbeddings";
import { useTranscription } from "./useTranscription";

export function useApp() {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [activeSection, setActiveSection] = useState<string>("chat");
  const [systemInput, setSystemInput] = useState<string>("");
  const [appliedSystemPrompt, setAppliedSystemPrompt] = useState<string>("");

  const auth = useAuth();
  const model = useModel(activeSection);
  const vision = useVision();

  const defaultSystemPrompt =
    model.systemPrompt ??
    "You are Solo-Start, a concise local-first copilot. Be clear, structured, and brief.";

  useEffect(() => {
    setAppliedSystemPrompt(model.systemPrompt ?? "");
    setSystemInput(model.systemPrompt ?? "");
  }, [model.systemPrompt]);

  const effectiveSystemPrompt = appliedSystemPrompt || defaultSystemPrompt;

  const chat = useChat({
    activeSection,
    selectedPreset: model.selectedPreset,
    effectiveSystemPrompt,
    webLLMSupported: model.webLLMSupported,
    transformersJSSupported: model.transformersJSSupported,
    webLLMWorkerRef: model.webLLMWorkerRef,
    transformersJSWorkerRef: model.transformersJSWorkerRef,
    visionModelRef: model.visionModelRef,
    visionImage: vision.visionImage,
    modelId: model.modelId,
    ensureModelReady: model.ensureModelReady,
    setModelLoading: model.setModelLoading,
    setModelProgress: model.setModelProgress,
    setWebLLMStatus: model.setWebLLMStatus,
    isFeatureDisabled: auth.isFeatureDisabled,
    incrementQueryCount: auth.incrementQueryCount,
  });

  const structured = useStructured({
    selectedPreset: model.selectedPreset,
    effectiveSystemPrompt,
    webLLMSupported: model.webLLMSupported,
    webLLMWorkerRef: model.webLLMWorkerRef,
    setModelLoading: model.setModelLoading,
    setModelProgress: model.setModelProgress,
    setIsProcessing: chat.setIsProcessing,
    isFeatureDisabled: auth.isFeatureDisabled,
    incrementQueryCount: auth.incrementQueryCount,
  });

  const embeddings = useEmbeddings({
    isFeatureDisabled: auth.isFeatureDisabled,
    incrementQueryCount: auth.incrementQueryCount,
  });

  const transcription = useTranscription({
    isFeatureDisabled: auth.isFeatureDisabled,
    incrementQueryCount: auth.incrementQueryCount,
  });

  useEffect(() => {
    setTheme("light");
  }, []);

  function handleQuickPrompt(prompt: string) {
    setActiveSection("chat");
    chat.setInput(prompt);
    void chat.sendChat(prompt, { preserveInput: true });
  }

  return {
    theme,
    setTheme,
    activeSection,
    setActiveSection,
    systemInput,
    setSystemInput,
    appliedSystemPrompt,
    setAppliedSystemPrompt,
    defaultSystemPrompt,
    auth,
    model,
    vision,
    chat,
    structured,
    embeddings,
    transcription,
    handleQuickPrompt,
  };
}

