import { transformersJS } from "@built-in-ai/transformers-js";

export type ModelKind = "text" | "vision" | "embedding" | "transcription" | "webllm";

export type ModelPreset = {
  id: string;
  label: string;
  kind: ModelKind;
  domain?: string;
  modelId: string;
  isVision?: boolean;
};

// Core model IDs (kept small for browser use).
export const MODEL_IDS = {
  llama32b1: "onnx-community/Llama-3.2-1B-Instruct-q4f16",
  llama32_3b_mlc: "Llama-3.2-3B-Instruct-q4f16_1-MLC",
  qwen30_6b: "onnx-community/Qwen3-0.6B-ONNX",
  smolVLM256: "HuggingFaceTB/SmolVLM-256M-Instruct",
  gteSmall: "Supabase/gte-small",
  whisperBase: "Xenova/whisper-base",
} as const;

export const MODEL_PRESETS: ModelPreset[] = [
  // WebLLM (browser WebGPU) - client-only
  { id: "webllm-llama32-3b", label: "Llama 3.2 3B (WebGPU)", kind: "webllm", modelId: MODEL_IDS.llama32_3b_mlc },

  // SmolVLM vision (domains via prompt)
  { id: "smolvlm-general", label: "SmolVLM 256M (General Vision)", kind: "vision", modelId: MODEL_IDS.smolVLM256, isVision: true },
  { id: "smolvlm-medical", label: "SmolVLM 256M (Medical Imaging)", kind: "vision", domain: "medical", modelId: MODEL_IDS.smolVLM256, isVision: true },
  { id: "smolvlm-docs", label: "SmolVLM 256M (Document Analysis)", kind: "vision", domain: "docs", modelId: MODEL_IDS.smolVLM256, isVision: true },
  { id: "smolvlm-product", label: "SmolVLM 256M (Product Recognition)", kind: "vision", domain: "product", modelId: MODEL_IDS.smolVLM256, isVision: true },
  { id: "smolvlm-safety", label: "SmolVLM 256M (Safety & Security)", kind: "vision", domain: "safety", modelId: MODEL_IDS.smolVLM256, isVision: true },

  // Qwen3 0.6B text (tool-friendly, domains via prompt)
  { id: "qwen3-general", label: "Qwen3 0.6B (General)", kind: "text", modelId: MODEL_IDS.qwen30_6b },
  { id: "qwen3-marketing", label: "Qwen3 0.6B (Marketing & Sales)", kind: "text", domain: "marketing", modelId: MODEL_IDS.qwen30_6b },
  { id: "qwen3-hr", label: "Qwen3 0.6B (Human Resources)", kind: "text", domain: "hr", modelId: MODEL_IDS.qwen30_6b },
  { id: "qwen3-cx", label: "Qwen3 0.6B (Customer Service)", kind: "text", domain: "customer_service", modelId: MODEL_IDS.qwen30_6b },

  // Utility models
  { id: "embed-gte-small", label: "Embeddings (gte-small)", kind: "embedding", modelId: MODEL_IDS.gteSmall },
  { id: "transcribe-whisper-base", label: "Transcription (whisper-base)", kind: "transcription", modelId: MODEL_IDS.whisperBase },
];

export function buildDomainSystemPrompt(domain?: string, isVision?: boolean) {
  if (!domain) return undefined;
  const base = isVision
    ? "You are a vision-language expert. Be concise, grounded in the image, and domain-aware."
    : "You are a concise assistant with domain expertise.";
  const domainMap: Record<string, string> = {
    finance: "Finance & Economics",
    healthcare: "Healthcare & Medicine",
    education: "Education & Learning",
    business: "Business & Strategy",
    legal: "Legal & Compliance",
    medical: "Medical Imaging",
    docs: "Document Analysis",
    product: "Product Recognition",
    safety: "Safety & Security",
    marketing: "Marketing & Sales",
    hr: "Human Resources",
    customer_service: "Customer Service",
  };
  const name = domainMap[domain] ?? domain;
  return `${base} Domain: ${name}. If unsure, ask clarifying questions briefly.`;
}

export function buildTransformersModel(modelId: string, options?: { isVision?: boolean; worker?: Worker }) {
  return transformersJS(modelId, {
    isVisionModel: options?.isVision ?? false,
    device: "webgpu",
    worker: options?.worker,
  });
}

