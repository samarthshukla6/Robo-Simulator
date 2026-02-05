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
import { useFinetune } from "./useFinetune";

export function useApp() {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [activeSection, setActiveSection] = useState<string>("home");

  const auth = useAuth();
  const model = useModel(activeSection);
  const vision = useVision();

  const defaultSystemPrompt =
    model.systemPrompt ??
    "You are Solo-Start, a concise local-first copilot. Be clear, structured, and brief.";

  const effectiveSystemPrompt = defaultSystemPrompt;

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

  const finetune = useFinetune({
    isFeatureDisabled: auth.isFeatureDisabled,
    incrementQueryCount: auth.incrementQueryCount,
  });

  // Load theme from localStorage or system preference on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem('theme') as "light" | "dark" | null;
      if (savedTheme && (savedTheme === "light" || savedTheme === "dark")) {
        setTheme(savedTheme);
        document.documentElement.setAttribute('data-theme', savedTheme);
      } else {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        const systemTheme = prefersDark ? "dark" : "light";
        setTheme(systemTheme);
        document.documentElement.setAttribute('data-theme', systemTheme);
      }
    }
  }, []);

  // Persist theme changes to localStorage
  useEffect(() => {
    if (typeof window !== 'undefined' && theme) {
      localStorage.setItem('theme', theme);
      document.documentElement.setAttribute('data-theme', theme);
    }
  }, [theme]);

  return {
    theme,
    setTheme,
    activeSection,
    setActiveSection,
    auth,
    model,
    vision,
    chat,
    structured,
    embeddings,
    finetune,
  };
}

