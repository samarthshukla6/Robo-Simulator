/**
 * Hook for managing fine-tune state and operations
 */

import { useState, useCallback, useMemo, useEffect } from "react";
import { useProfile } from "./useProfile";
import { useAuth0 } from "@/lib/auth0/auth0-context";
import { logger } from "@/lib/utils/logger";

type PlanType = "Plus" | "Pro" | null;

interface FinetuneFormData {
  action: "finetune";
  type: "finetune" | "vla";
  organizationId: string;
  epochs: number;
  steps: number;
  loraAdapters: number;
  loraAlpha?: string;
  datasetSize: number;
  batchSize?: number;
  gradientAccumulation?: number;
  modelName: string;
  baseModelName: string;
  library: string;
  dataseturl: string;
  modelSize: number;
  textField: string;
  isUploadToHF: boolean;
  hfToken: string;
  pushToHub: boolean;
  hfRepoName: string;
  isWandbTokenSecret: boolean;
  wandbTokenSecret: string;
  policyType?: string;
}

interface EvaluateResponse {
  id: string;
  modelName: string;
  organizationId: string;
  errors?: string;
  status: string;
  creditsEstimate?: number;
  creditEstimation?: number;
}

interface UseFinetuneProps {
  isFeatureDisabled: boolean;
}

export function useFinetune({ isFeatureDisabled }: UseFinetuneProps) {
  const { profile, loading: profileLoading, fetchProfile } = useProfile();
  const { getAccessTokenSilently, isAuthenticated } = useAuth0();
  
  const [formData, setFormData] = useState<Partial<FinetuneFormData>>({
    action: "finetune",
    type: "finetune",
    epochs: 1,
    steps: 100,
    loraAdapters: 4,
    datasetSize: 100,
    modelName: "",
    baseModelName: "",
    library: "transformers",
    dataseturl: "",
    modelSize: 0.6,
    textField: "message",
    isUploadToHF: false,
    hfToken: "",
    pushToHub: false,
    hfRepoName: "",
    isWandbTokenSecret: false,
    wandbTokenSecret: "",
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [evaluateResponse, setEvaluateResponse] = useState<EvaluateResponse | null>(null);

  // Get user plan from profile
  const userPlan = useMemo<PlanType>(() => {
    if (!profile?.memberships || profile.memberships.length === 0) {
      return null;
    }

    // Find the first active subscription
    for (const membership of profile.memberships) {
      const subscription = membership.organization?.orgSubscription?.subscription;
      if (subscription?.title) {
        const title = subscription.title.toLowerCase();
        if (title.includes("pro")) {
          return "Pro";
        } else if (title.includes("plus")) {
          return "Plus";
        }
      }
    }
    return null;
  }, [profile]);

  // Get organization ID from profile
  const organizationId = useMemo(() => {
    if (!profile?.memberships || profile.memberships.length === 0) {
      return "";
    }
    return profile.memberships[0]?.organization?.id || "";
  }, [profile]);

  // Get list of organizations from profile
  const organizations = useMemo(() => {
    if (!profile?.memberships || profile.memberships.length === 0) {
      return [];
    }
    return profile.memberships.map((membership) => ({
      id: membership.organization?.id || "",
      name: membership.organization?.name || membership.organization?.fullName || "Unknown Organization",
    })).filter(org => org.id); // Filter out any invalid organizations
  }, [profile]);

  // Update organizationId when profile changes
  useEffect(() => {
    if (organizationId && !formData.organizationId) {
      setFormData(prev => ({ ...prev, organizationId }));
    }
  }, [organizationId, formData.organizationId]);

  // Get plan-specific field configurations
  const getPlanLimits = useCallback(() => {
    if (userPlan === "Pro") {
      return {
        loraAdapters: [4, 8, 16, 32, 64],
        maxEpochs: 3,
        maxSteps: 1500,
        maxDatasetSize: 10000,
        batchSizes: [2, 4, 6],
        gradientAccumulations: [4, 6],
        loraAlphas: ["lora_r"],
      };
    } else if (userPlan === "Plus") {
      return {
        loraAdapters: [4, 8],
        maxEpochs: 1,
        maxSteps: 250,
        maxDatasetSize: 1500,
        batchSizes: [],
        gradientAccumulations: [],
        loraAlphas: [],
      };
    }
    return {
      loraAdapters: [4, 8],
      maxEpochs: 1,
      maxSteps: 250,
      maxDatasetSize: 1500,
      batchSizes: [],
      gradientAccumulations: [],
      loraAlphas: [],
    };
  }, [userPlan]);

  // Base models for LLM fine-tuning
  const llmBaseModels = [
    "google/gemma-3-270m-it",
    "google/gemma-3n-E2B-it",
    "google/gemma-3-12b-it",
    "google/gemma-3-27b-it",
    "openai/gpt-oss-20b",
    "openai/gpt-oss-120b",
    "meta-llama/Llama-3.2-1B-Instruct",
    "meta-llama/Llama-3.2-3B-Instruct",
    "meta-llama/Llama-3.1-8B-Instruct",
    "meta-llama/Llama-3.3-70B-Instruct",
    "microsoft/phi-4",
    "Qwen/Qwen3-0.6B",
    "Qwen/Qwen3-30B-A3B-Thinking-2507",
    "Qwen/Qwen3-4B-Instruct-2507",
    "Qwen/Qwen3-8B",
  ];

  // Policy types for VLA
  const vlaPolicyTypes = ["act", "smolvla", "pi05"];

  // Libraries
  const libraries = formData.type === "vla" ? ["transformers", "lerobot"] : ["transformers"];

  // Update form field
  const updateField = useCallback(<K extends keyof FinetuneFormData>(
    field: K,
    value: FinetuneFormData[K]
  ) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setError(null);
  }, []);

  // Validate form data
  const validateForm = useCallback((): string | null => {
    const limits = getPlanLimits();
    
    if (!formData.action) return "Action is required";
    if (!formData.type) return "Type is required";
    if (!formData.organizationId) return "Organization ID is required";
    if (!formData.modelName) return "Model name is required";
    if (!formData.baseModelName) return "Base model is required";
    if (!formData.library) return "Library is required";
    if (!formData.dataseturl) return "Dataset URL is required";
    if (formData.modelSize === undefined || formData.modelSize === null || formData.modelSize === 0) {
      return "Model size is required";
    }
    if (!formData.textField) return "Text field is required";
    
    if (formData.epochs && formData.epochs > limits.maxEpochs) {
      return `Epochs cannot exceed ${limits.maxEpochs} for ${userPlan || "your"} plan`;
    }
    if (formData.steps && formData.steps > limits.maxSteps) {
      return `Steps cannot exceed ${limits.maxSteps} for ${userPlan || "your"} plan`;
    }
    if (formData.datasetSize && formData.datasetSize > limits.maxDatasetSize) {
      return `Dataset size cannot exceed ${limits.maxDatasetSize} for ${userPlan || "your"} plan`;
    }
    if (formData.loraAdapters && !limits.loraAdapters.includes(formData.loraAdapters)) {
      return `LoRA adapters must be one of: ${limits.loraAdapters.join(", ")}`;
    }
    
    if (formData.type === "vla" && !formData.policyType) {
      return "Policy type is required for VLA fine-tuning";
    }
    
    if (formData.isUploadToHF && !formData.hfToken) {
      return "HuggingFace token is required when uploading to HF";
    }
    
    if (formData.pushToHub && !formData.hfRepoName) {
      return "HuggingFace repository name is required when pushing to hub";
    }
    
    if (formData.isWandbTokenSecret && !formData.wandbTokenSecret) {
      return "Weights & Biases token is required when using W&B";
    }
    
    if (userPlan === "Pro") {
      if (!formData.loraAlpha) return "LoRA alpha is required for Pro plan";
      if (!formData.batchSize) return "Batch size is required for Pro plan";
      if (!formData.gradientAccumulation) return "Gradient accumulation is required for Pro plan";
    }
    
    return null;
  }, [formData, getPlanLimits, userPlan]);

  // Evaluate fine-tune
  const evaluateFinetune = useCallback(async () => {
    if (isFeatureDisabled) {
      setError("Please login to continue...");
      return;
    }

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    if (!isAuthenticated) {
      setError("Authentication required");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const accessToken = await getAccessTokenSilently();

      // Build request body based on plan
      const requestBody: any = {
        action: formData.action,
        type: formData.type,
        organizationId: formData.organizationId,
        epochs: formData.epochs,
        steps: formData.steps,
        loraAdapters: formData.loraAdapters,
        datasetSize: formData.datasetSize,
        modelName: formData.modelName,
        baseModelName: formData.baseModelName,
        library: formData.library,
        dataseturl: formData.dataseturl,
        modelSize: typeof formData.modelSize === "string" ? parseFloat(formData.modelSize) || 0 : (formData.modelSize || 0),
        textField: formData.textField,
        isUploadToHF: formData.isUploadToHF || false,
        hfToken: formData.hfToken || "",
        pushToHub: formData.pushToHub || false,
        hfRepoName: formData.hfRepoName || "",
        isWandbTokenSecret: formData.isWandbTokenSecret || false,
        wandbTokenSecret: formData.wandbTokenSecret || "",
      };

      // Add Pro-only fields
      if (userPlan === "Pro") {
        requestBody.loraAlpha = formData.loraAlpha;
        requestBody.batchSize = formData.batchSize;
        requestBody.gradientAccumulation = formData.gradientAccumulation;
      }

      // Add VLA-specific fields
      if (formData.type === "vla" && formData.policyType) {
        requestBody.policyType = formData.policyType;
      }

      const response = await fetch("/api/finetune/evaluate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ token: accessToken, ...requestBody }),
      });

      // Safely parse JSON response
      let data: any;
      const contentType = response.headers.get("content-type");
      
      if (contentType && contentType.includes("application/json")) {
        try {
          const text = await response.text();
          data = text ? JSON.parse(text) : {};
        } catch (parseError) {
          logger.error("Failed to parse JSON response:", parseError);
          throw new Error("Invalid JSON response from server");
        }
      } else {
        const text = await response.text();
        data = { error: text || "Unknown error occurred" };
      }

      if (!response.ok) {
        throw new Error(data.error || data.message || `Failed to evaluate fine-tune (${response.status})`);
      }

      setEvaluateResponse(data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Unknown error occurred";
      setError(errorMessage);
      logger.error("Error evaluating fine-tune:", err);
    } finally {
      setLoading(false);
    }
  }, [formData, isFeatureDisabled, isAuthenticated, getAccessTokenSilently, validateForm, userPlan]);

  // Reset form
  const resetForm = useCallback(() => {
    setFormData({
      action: "finetune",
      type: "finetune",
      epochs: 1,
      steps: 100,
      loraAdapters: 4,
      datasetSize: 100,
      modelName: "",
      baseModelName: "",
      library: "transformers",
      dataseturl: "",
      modelSize: 0.6,
      textField: "message",
      isUploadToHF: false,
      hfToken: "",
      pushToHub: false,
      hfRepoName: "",
      isWandbTokenSecret: false,
      wandbTokenSecret: "",
      organizationId: organizationId || "",
    });
    setError(null);
    setEvaluateResponse(null);
  }, [organizationId]);

  return {
    formData,
    updateField,
    loading,
    error,
    evaluateResponse,
    evaluateFinetune,
    resetForm,
    userPlan,
    profileLoading,
    organizationId,
    organizations,
    getPlanLimits,
    llmBaseModels,
    vlaPolicyTypes,
    libraries,
    fetchProfile,
  };
}
