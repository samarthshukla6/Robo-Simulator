"use client";

import { useEffect, useMemo, useState, useCallback, ReactNode, useRef } from "react";
import { Loader3D } from "../loader-3d";
import { LoadingIcon, SendIcon } from "../icons";
import { AuthLoginTrigger } from "../auth-login-trigger";
import type { FinetuneFormData, EvaluateResponse, PlanLimits } from "@/hooks/useFinetune";

/* Batch 1: Section shell & form layout */
const finetuneSectionCls = "max-w-[1200px] mx-auto w-full p-6";
const sectionHeaderCls = "flex items-center justify-between mb-6 pb-4 border-b border-border";
const sectionHeaderRightCls = "flex items-center gap-3";
const sectionTitleMainCls = "text-28 font-bold tracking-[-0.6px] text-text-primary";
const finetuneHeaderCls = "flex flex-col gap-2";
const finetuneHookLineCls = "text-16 font-normal text-text-secondary m-0 tracking-[0.2px]";
const finetuneOptionalBadgeCls =
  "inline-block py-0.5 px-2 rounded border border-amber-400/30 bg-amber-400/15 text-amber-400 text-[10px] font-semibold uppercase tracking-[0.5px]";
const finetuneContainerCls = "flex flex-col gap-4";
const finetuneFormCls = "flex flex-col gap-6";
const finetuneFormGroupCls =
  "flex flex-col gap-3 p-4 rounded-[10px] bg-panel-strong border border-border border-l-[3px] border-l-border transition-all duration-200 ease h-fit relative";
const finetuneFormGroupHeaderCls = "mb-2 pb-2 border-b border-border";
const finetuneFormGroupTitleCls =
  "text-13 font-semibold text-text-primary m-0 flex items-center gap-2 uppercase tracking-[0.5px] select-none";
const finetuneFormGroupDescriptionCls =
  "text-12 text-text-secondary leading-[1.6] m-0 mb-3 p-0";
const finetuneFormContentCls = "flex flex-col gap-3";
const finetuneFormRowCls = "grid grid-cols-2 gap-2.5";
const finetuneFormFieldFullCls = "col-span-full";
const finetuneFormRowBasicCls = "grid-cols-3";
const finetuneFormRowModelCls = "grid-cols-3";
const finetuneFormRowTrainingCls = "grid-cols-4";
const finetuneFormRowDatasetCls = "grid-cols-2";
const finetuneFormRowHFCls = "grid-cols-3";
const finetuneFormRowWandBCls = "grid-cols-2";
const finetuneFormRowLoraDatasetCls = "grid grid-cols-3 gap-2.5";
const finetuneFormRowProCls = "border-t border-border pt-4 mt-2";
const finetuneFormFieldCls = "flex flex-col gap-2";
const finetuneFormFieldSpan2Cls = "col-span-2";
const finetuneFormFieldSpan3Cls = "col-span-3";

/* Batch 2: Form controls (exact px: min-h 36px, padding 8px 10px, radius 6px; checkbox 18x18) */
const finetuneFormLabelCls =
  "text-[11px] font-medium text-text-secondary flex items-center gap-1.5 uppercase tracking-[0.3px] mb-1";
const finetuneFormSelectCls =
  "py-2 px-2.5 rounded-md border border-border bg-panel text-text-primary text-13 font-aspekta transition-all duration-200 ease w-full min-h-[36px] focus:outline-none focus:border-accent focus:shadow-[0_0_0_3px_rgba(124,58,237,0.1)] disabled:opacity-50 disabled:cursor-not-allowed";
const finetuneFormInputCls =
  "py-2 px-2.5 rounded-md border border-border bg-panel text-text-primary text-13 font-aspekta transition-all duration-200 ease w-full min-h-[36px] focus:outline-none focus:border-accent focus:shadow-[0_0_0_3px_rgba(124,58,237,0.1)] disabled:opacity-50 disabled:cursor-not-allowed";
const finetuneFormReadOnlyCls =
  "py-2 px-2.5 rounded-md bg-panel text-text-primary text-13 font-medium min-h-[36px] flex items-center border border-transparent";
const finetuneFormCheckboxLabelCls =
  "text-12 font-medium text-text-secondary flex items-center gap-2 cursor-pointer uppercase tracking-[0.5px]";
const finetuneFormCheckboxCls = "w-[18px] h-[18px] cursor-pointer accent-accent";
const finetuneFormFieldLoraAlphaCls = "flex flex-col gap-2 min-w-[72px]";
const finetuneLoraAlphaValueCls =
  "py-2.5 px-3 rounded-lg border border-border bg-panel text-text-secondary text-14 font-semibold text-center min-h-[40px] flex items-center justify-center";
const finetuneTypeUpgradeNoteCls = "mt-2 text-13 text-text-secondary leading-[1.4]";

/* Batch 3: Buttons & banners */
const finetuneFormActionsCls = "flex justify-end items-center py-4 border-t border-border mt-2";
const finetuneFormActionsRightCls = "flex items-center gap-3";
const finetuneResetButtonCls =
  "py-3 px-5 rounded-lg border border-border bg-panel-strong text-text-secondary text-14 font-medium cursor-pointer transition-all duration-200 ease font-aspekta min-h-[44px] flex items-center justify-center hover:enabled:bg-panel hover:enabled:text-text-primary hover:enabled:border-accent disabled:opacity-50 disabled:cursor-not-allowed";
const finetuneSubmitButtonCls =
  "py-3 px-5 rounded-lg border-0 bg-accent text-white text-14 font-semibold cursor-pointer transition-all duration-200 ease font-aspekta min-h-[44px] flex items-center justify-center shadow-[0_2px_4px_rgba(0,0,0,0.1)] hover:enabled:opacity-90 hover:enabled:shadow-[0_4px_8px_rgba(0,0,0,0.15)] hover:enabled:-translate-y-px disabled:opacity-50 disabled:cursor-not-allowed";
const finetuneLoadingPlanCls =
  "py-3 px-6 rounded-xl bg-panel-strong border border-border text-center text-text-secondary max-w-[420px] mx-auto mb-3";
const finetuneDisabledCls =
  "py-3 px-6 rounded-xl bg-panel-strong border border-border text-center text-text-secondary max-w-[420px] mx-auto mb-3";
const finetuneUpgradeBannerCls =
  "py-3 px-5 rounded-xl bg-gradient-to-br from-accent/10 to-accent-2/8 border border-accent/35 text-center text-text-primary max-w-[500px] mx-auto mb-3";
const finetuneSubscribeLinkCls = "text-accent font-semibold no-underline transition-colors duration-200 inline-block hover:text-accent-2";
const finetuneErrorCls =
  "p-4 rounded-lg bg-red-500/10 border border-red-500/30 mt-4";
const finetuneErrorTextCls = "whitespace-pre-line";

/* Batch 4: Results & hub (line-height 1.6, overflow-wrap, word-break per plan) */
const finetuneResultsCls =
  "p-6 rounded-2xl bg-gradient-to-br from-panel-strong to-accent/5 border border-border mb-4 shadow-[0_4px_20px_rgba(0,0,0,0.1)]";
const finetuneResultsHeaderCls = "flex justify-between items-center mb-5 pb-4 border-b border-border";
const finetuneResultsGridCls = "grid grid-cols-2 gap-4";
const finetuneResultItemCls = "flex flex-col gap-2 p-4 rounded-lg bg-panel border border-border";
const finetuneResultLabelCls = "font-medium text-text-secondary text-12 uppercase tracking-[0.5px]";
const finetuneResultValueCls = "text-text-primary text-14 font-mono break-all";
const finetuneResultValueCreditCls = "text-18 font-semibold text-accent";
const finetuneStatusBadgeCls = "py-1.5 px-3 rounded-md text-12 font-semibold uppercase tracking-[0.5px]";
const finetuneStatusBadgeSuccessCls = "bg-green-500/10 text-green-500 border border-green-500/30";
const finetuneStatusBadgePendingCls = "bg-amber-400/10 text-amber-400 border border-amber-400/30";
const finetuneStatusBadgeErrorCls = "bg-red-500/10 text-red-500 border border-red-500/30";
const finetuneResultErrorCls =
  "mt-4 p-4 rounded-lg bg-red-500/10 border border-red-500/30 flex flex-col gap-2";
const finetuneResultErrorLabelCls = "font-medium text-red-500 text-12 uppercase tracking-[0.5px]";
const finetuneResultErrorValueCls = "text-red-500 text-14 font-mono";
const finetuneHubMessageCls =
  "flex gap-4 p-5 mt-6 rounded-xl bg-gradient-to-br from-accent/10 to-accent-2/8 border border-accent/20 items-start min-w-0 break-words";
const finetuneHubIconCls =
  "shrink-0 w-10 h-10 flex items-center justify-center rounded-[10px] bg-gradient-to-br from-accent/20 to-accent-2/15 border border-accent/30 text-accent";
const finetuneHubContentCls = "flex-1 min-w-0 flex flex-col gap-2 break-words";
const finetuneHubTitleCls = "text-16 font-semibold text-text-primary m-0";
const finetuneHubTextCls =
  "text-14 text-text-secondary leading-[1.6] m-0 break-words break-word";
const finetuneHubLinkCls =
  "text-accent no-underline font-medium transition-colors duration-200 break-words break-word hover:text-accent-2 hover:underline";
const finetuneResultsActionsCls = "flex justify-center mt-6 pt-5 border-t border-border";
const finetuneStartNewButtonCls =
  "py-3.5 px-7 rounded-[10px] border-0 bg-gradient-to-br from-accent to-accent-2 text-white font-semibold cursor-pointer transition-all duration-200 hover:opacity-90 disabled:opacity-50";

interface FinetuneSectionProps {
  formData: Partial<FinetuneFormData>;
  updateField: <K extends keyof FinetuneFormData>(field: K, value: FinetuneFormData[K]) => void;
  loading: boolean;
  error: string | null;
  evaluateResponse: EvaluateResponse | null;
  evaluateFinetune: () => void;
  resetForm: () => void;
  selectedOrgPlan: "Plus" | "Pro" | null;
  hasAnyOrgWithPlan: boolean;
  profileLoading: boolean;
  allowVLA: boolean;
  organizationId: string;
  organizations: Array<{ id: string; name: string }>;
  getPlanLimits: () => PlanLimits;
  llmBaseModels: string[];
  vlaPolicyTypes: string[];
  libraries: string[];
  fetchProfile: () => void;
  isFeatureDisabled: boolean;
  isLoggedIn: boolean;
}

export function FinetuneSection({
  formData,
  updateField,
  loading,
  error,
  evaluateResponse,
  evaluateFinetune,
  resetForm,
  selectedOrgPlan,
  hasAnyOrgWithPlan,
  profileLoading,
  allowVLA,
  organizationId,
  organizations,
  getPlanLimits,
  llmBaseModels,
  vlaPolicyTypes,
  libraries,
  fetchProfile,
  isFeatureDisabled,
  isLoggedIn,
}: FinetuneSectionProps) {
  const limits = getPlanLimits();
  const hasFinetuneAccess = !!selectedOrgPlan;
  const isFormDisabled = isFeatureDisabled || !hasFinetuneAccess;
  const [currentStep, setCurrentStep] = useState(0);
  const [visitedSteps, setVisitedSteps] = useState<Set<number>>(new Set([0])); // Track visited steps, start with first step
  const [expressMode, setExpressMode] = useState(false);

  // Generate options for numeric ranges
  const generateNumberOptions = (min: number, max: number, step: number = 1) => {
    const options = [];
    for (let i = min; i <= max; i += step) {
      options.push(i);
    }
    return options;
  };

  // Options for form fields
  const epochsOptions = useMemo(() => generateNumberOptions(1, limits.maxEpochs), [limits.maxEpochs]);
  const stepsOptions = useMemo(() => generateNumberOptions(10, limits.maxSteps, 10), [limits.maxSteps]);
  const datasetSizeOptions = useMemo(() => generateNumberOptions(10, limits.maxDatasetSize, 10), [limits.maxDatasetSize]);
  const actionOptions = ["finetune"];

  // Smart input helper - check if field should be read-only
  const shouldShowAsReadOnly = (options: unknown[]): boolean => {
    return options.length === 1;
  };

  // Determine read-only states
  const isActionReadOnly = shouldShowAsReadOnly(actionOptions);
  const isLibraryReadOnly = useMemo(() => libraries.length === 1, [libraries]);
  const isBatchSizeReadOnly = selectedOrgPlan === "Plus" || (selectedOrgPlan === "Pro" && limits.batchSizes.length === 1);
  const isGradientAccumulationReadOnly = selectedOrgPlan === "Plus" || (selectedOrgPlan === "Pro" && limits.gradientAccumulations.length === 1);

  // Fetch profile on mount when logged in
  useEffect(() => {
    if (!isFeatureDisabled) {
      fetchProfile();
    }
  }, [isFeatureDisabled, fetchProfile]);

  // Plus plan: only LLM. If type is VLA, reset to finetune.
  useEffect(() => {
    if (!allowVLA && formData.type === "vla") {
      updateField("type", "finetune");
      updateField("library", "transformers");
      updateField("policyType", undefined);
    }
  }, [allowVLA, formData.type, updateField]);

  // Section definitions - only include applicable sections
  const sections = useMemo(() => {
    type Section = {
      id: string;
      label: string;
      required: (keyof FinetuneFormData)[];
      color: string;
      optional?: boolean;
    };

    const modelRequiredFields: (keyof FinetuneFormData)[] = formData.type === "vla" ? ["modelName", "policyType"] : ["baseModelName", "modelName", "modelSize"];

    const baseSections: Section[] = [
      { 
        id: 'basic', 
        label: 'Type & Library', 
        required: ['action', 'type', 'library'],
        color: '#7c3aed'
      },
      { 
        id: 'model', 
        label: 'Model Selection', 
        required: modelRequiredFields,
        color: '#3b82f6'
      },
      { 
        id: 'training', 
        label: 'Training Parameters', 
        required: ['epochs', 'steps', 'loraAdapters', 'datasetSize'],
        color: '#10b981'
      },
      { 
        id: 'dataset', 
        label: 'Data Source', 
        required: (formData.type === 'vla' ? ['dataseturl'] : ['dataseturl', 'textField']) as (keyof FinetuneFormData)[],
        color: '#f59e0b'
      },
    ];

    // Optional sections
    baseSections.push(
      { 
        id: 'hf', 
        label: 'HuggingFace Hub', 
        required: [], 
        optional: true,
        color: '#ec4899'
      },
      { 
        id: 'wandb', 
        label: 'Weights & Biases', 
        required: [], 
        optional: true,
        color: '#06b6d4'
      }
    );

    return baseSections;
  }, [formData.type]);

  // Check if section is complete
  const isSectionComplete = useCallback((sectionId: string): boolean | null => {
    const section = sections.find(s => s.id === sectionId);
    if (!section) return null;
    
    if (section.optional) return true; // Optional sections always "complete"
    
    return section.required.every(field => {
      const value = formData[field];
      return value !== undefined && value !== null && value !== '' && value !== 0;
    });
  }, [sections, formData]);

  // Get section completion stats
  const completionStats = useMemo(() => {
    const completed = sections.filter(s => isSectionComplete(s.id) === true).length;
    return { completed, total: sections.length };
  }, [sections, isSectionComplete]);

  // Express mode completion - single step experience
  const isExpressComplete = useMemo(() => {
    const hasBaseModel = !!formData.baseModelName;
    const hasDatasetUrl = !!formData.dataseturl;
    const hasOrg = !!(formData.organizationId || organizationId);
    const isVla = formData.type === "vla";
    const hasPolicy = !!formData.policyType;

    if (isVla) {
      // VLA does not require a base model; require dataset, org, and policy type
      return hasDatasetUrl && hasOrg && hasPolicy;
    }

    // LLM fine-tune requires base model, dataset, and org
    return hasBaseModel && hasDatasetUrl && hasOrg;
  }, [formData.baseModelName, formData.dataseturl, formData.organizationId, formData.policyType, formData.type, organizationId]);

  // Group base models by provider for nicer dropdowns
  const groupedBaseModels = useMemo(() => {
    const groups: Record<string, { label: string; models: string[] }> = {};

    const providerLabel = (provider: string) => {
      const p = provider.toLowerCase();
      if (p === "google") return "Google";
      if (p === "openai") return "OpenAI";
      if (p === "meta-llama") return "Meta LLaMA";
      if (p === "microsoft") return "Microsoft";
      if (p === "qwen") return "Qwen";
      return provider;
    };

    llmBaseModels.forEach(model => {
      const [provider] = model.split("/");
      const label = providerLabel(provider);
      if (!groups[provider]) {
        groups[provider] = { label, models: [] };
      }
      groups[provider].models.push(model);
    });

    return Object.entries(groups).map(([provider, info]) => ({
      id: provider,
      label: info.label,
      models: info.models,
    }));
  }, [llmBaseModels]);

  const renderBaseModelSelect = (
    value: string,
    onChange: (val: string) => void,
    placeholder: string = "Select base model"
  ) => (
    <select
      className={finetuneFormSelectCls}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={isFormDisabled || loading}
    >
      <option value="">{placeholder}</option>
      {groupedBaseModels.map(group => (
        <optgroup key={group.id} label={group.label}>
          {group.models.map(model => (
            <option key={model} value={model}>
              {model}
            </option>
          ))}
        </optgroup>
      ))}
    </select>
  );

  // Help tooltip component
  const HelpTooltip = ({ text }: { text: string }) => {
    const [showTooltip, setShowTooltip] = useState(false);
    const [tooltipPosition, setTooltipPosition] = useState<'top' | 'bottom' | 'left' | 'right'>('top');
    const [tooltipStyle, setTooltipStyle] = useState<React.CSSProperties>({});
    const tooltipRef = useRef<HTMLDivElement>(null);
    const tooltipContentRef = useRef<HTMLDivElement>(null);
    const iconRef = useRef<HTMLButtonElement>(null);

    // Calculate tooltip position to prevent overflow
    useEffect(() => {
      if (showTooltip && iconRef.current && tooltipContentRef.current) {
        // Use requestAnimationFrame to ensure DOM is updated
        requestAnimationFrame(() => {
          if (!iconRef.current || !tooltipContentRef.current) return;
          
          const iconRect = iconRef.current.getBoundingClientRect();
          const tooltipRect = tooltipContentRef.current.getBoundingClientRect();
          const viewportWidth = window.innerWidth;
          const viewportHeight = window.innerHeight;
          const padding = 20;
          
          // Calculate positions for each direction
          const spaceTop = iconRect.top;
          const spaceBottom = viewportHeight - iconRect.bottom;
          const spaceLeft = iconRect.left;
          const spaceRight = viewportWidth - iconRect.right;
          
          const tooltipWidth = tooltipRect.width;
          const tooltipHeight = tooltipRect.height;
          
          let position: 'top' | 'bottom' | 'left' | 'right' = 'top';
          const style: React.CSSProperties = {};
          
          // Determine best position based on available space
          if (spaceTop >= tooltipHeight + padding && spaceTop >= spaceBottom) {
            position = 'top';
            // Adjust horizontal position to prevent overflow
            const centerX = iconRect.left + iconRect.width / 2;
            const halfWidth = tooltipWidth / 2;
            if (centerX - halfWidth < padding) {
              style.left = `${padding}px`;
              style.transform = 'translateX(0)';
            } else if (centerX + halfWidth > viewportWidth - padding) {
              style.right = `${padding}px`;
              style.left = 'auto';
              style.transform = 'translateX(0)';
            }
          } else if (spaceBottom >= tooltipHeight + padding) {
            position = 'bottom';
            // Adjust horizontal position to prevent overflow
            const centerX = iconRect.left + iconRect.width / 2;
            const halfWidth = tooltipWidth / 2;
            if (centerX - halfWidth < padding) {
              style.left = `${padding}px`;
              style.transform = 'translateX(0)';
            } else if (centerX + halfWidth > viewportWidth - padding) {
              style.right = `${padding}px`;
              style.left = 'auto';
              style.transform = 'translateX(0)';
            }
          } else if (spaceRight >= tooltipWidth + padding && spaceRight >= spaceLeft) {
            position = 'right';
          } else if (spaceLeft >= tooltipWidth + padding) {
            position = 'left';
          } else {
            // Default to top if no good position
            position = 'top';
            // Constrain to viewport
            style.maxWidth = `${viewportWidth - 2 * padding}px`;
            style.left = `${padding}px`;
            style.transform = 'translateX(0)';
          }
          
          setTooltipPosition(position);
          setTooltipStyle(style);
        });
      }
    }, [showTooltip]);

    // Click outside detection
    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (tooltipRef.current && !tooltipRef.current.contains(event.target as Node)) {
          setShowTooltip(false);
        }
      };

      if (showTooltip) {
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
          document.removeEventListener('mousedown', handleClickOutside);
        };
      }
    }, [showTooltip]);

    return (
      <div className="helpTooltipContainer" ref={tooltipRef}>
        <button
          ref={iconRef}
          type="button"
          className="helpIcon"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setShowTooltip(!showTooltip);
          }}
          aria-label="Show help information"
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="6" cy="6" r="5" stroke="currentColor" strokeWidth="1.5" fill="none"/>
            <path d="M6 4.5V4.25C6 3.83579 6.33579 3.5 6.75 3.5C7.16421 3.5 7.5 3.83579 7.5 4.25V4.5C7.5 4.91421 7.16421 5.25 6.75 5.25H6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
            <circle cx="6" cy="8" r="0.5" fill="currentColor"/>
          </svg>
        </button>
        {showTooltip && (
          <div 
            ref={tooltipContentRef}
            className={`helpTooltip helpTooltip${tooltipPosition.charAt(0).toUpperCase() + tooltipPosition.slice(1)}`}
            style={tooltipStyle}
          >
            {text}
          </div>
        )}
      </div>
    );
  };

  // Get section content for wizard mode - returns the JSX for each section
  const getSectionContent = (sectionId: string): ReactNode => {
    const section = sections.find(s => s.id === sectionId);
    if (!section) return null;

    switch (sectionId) {
      case 'basic':
        return (
          <div className={finetuneFormRowCls}>
            {organizations.length > 0 && (
              <div className={finetuneFormFieldCls}>
                <label className={finetuneFormLabelCls}>
                  Organization
                  <HelpTooltip text="Select the organization for this fine-tuning job. The model will be associated with this organization." />
                </label>
                <select
                  className={finetuneFormSelectCls}
                  value={formData.organizationId || organizationId || ""}
                  onChange={(e) => updateField("organizationId", e.target.value)}
                  disabled={isFeatureDisabled || loading}
                >
                  {organizations.map((org) => (
                    <option key={org.id} value={org.id}>
                      {org.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div className={finetuneFormFieldCls}>
              <label className={finetuneFormLabelCls}>
                Action
                <HelpTooltip text="The action type for fine-tuning. Currently only 'Fine-tune' is available." />
              </label>
              {renderSmartInput(
                "action",
                formData.action || "finetune",
                actionOptions,
                isActionReadOnly,
                (value) => updateField("action", value as "finetune"),
                "Fine-tune"
              )}
            </div>
            <div className={finetuneFormFieldCls}>
              <label className={finetuneFormLabelCls}>
                Type
                <HelpTooltip text="Choose between LLM Fine-tuning for language models or VLA (Vision-Language-Action) for robotics. VLA requires Pro subscription." />
              </label>
              <select
                className={finetuneFormSelectCls}
                value={formData.type || "finetune"}
                onChange={(e) => {
                  const value = e.target.value as "finetune" | "vla";
                  if (!allowVLA && value === "vla") return;
                  updateField("type", value);
                  if (value === "vla") {
                    updateField("library", "lerobot");
                  } else {
                    updateField("library", "transformers");
                    updateField("policyType", undefined);
                  }
                }}
                disabled={isFormDisabled || loading}
              >
                <option value="finetune">LLM Fine-tuning</option>
                <option value="vla" disabled={!allowVLA} title={!allowVLA ? "Upgrade to Pro for VLA fine-tuning" : undefined}>
                  VLA (Robotics){!allowVLA ? " — Pro only" : ""}
                </option>
              </select>
              {!allowVLA && selectedOrgPlan === "Plus" && (
                <p className={finetuneTypeUpgradeNoteCls}>
                  For VLA fine-tuning you need to upgrade your subscription to Pro.
                </p>
              )}
            </div>
            <div className={finetuneFormFieldCls}>
              <label className={finetuneFormLabelCls}>
                Library
                <HelpTooltip text="The library to use for fine-tuning. Automatically set based on type selection." />
              </label>
              {renderSmartInput(
                "library",
                formData.library || "transformers",
                libraries,
                isLibraryReadOnly,
                (value) => updateField("library", value as string)
              )}
            </div>
          </div>
        );
      case 'model':
        if (formData.type === "vla") {
          // VLA: model name and policy type in same row (no base model or size)
          return (
            <div className={finetuneFormRowCls}>
              <div className={finetuneFormFieldCls}>
                <label className={finetuneFormLabelCls}>
                  Model Name
                  <HelpTooltip text="A unique name for your VLA policy. This will be used to identify your model." />
                </label>
                <input
                  type="text"
                  className={finetuneFormInputCls}
                  value={formData.modelName || ""}
                  onChange={(e) => updateField("modelName", e.target.value)}
                  placeholder="my-vla-policy"
                  disabled={isFormDisabled || loading}
                />
              </div>
              <div className={finetuneFormFieldCls}>
                <label className={finetuneFormLabelCls}>
                  Policy Type
                  <HelpTooltip text="Select the VLA policy type: ACT (Action Chunking Transformer), SmolVLA (Small Vision-Language-Action), or PI05 (Physical Intelligence)." />
                </label>
                <select
                  className={finetuneFormSelectCls}
                  value={formData.policyType || ""}
                  onChange={(e) => updateField("policyType", e.target.value)}
                  disabled={isFormDisabled || loading}
                >
                  <option value="">Select policy type</option>
                  {vlaPolicyTypes.map((policy) => (
                    <option key={policy} value={policy}>
                      {policy}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          );
        }

        // LLM fine-tune: show base model, model name, and derived model size (read-only)
        return (
          <div className={finetuneFormRowCls}>
            <div className={`${finetuneFormFieldCls} ${finetuneFormFieldFullCls}`}>
              <label className={finetuneFormLabelCls}>
                Base Model
                <HelpTooltip text="Select the pre-trained base model to fine-tune. Different models have different capabilities and sizes." />
              </label>
              {renderBaseModelSelect(formData.baseModelName || "", (val) => updateField("baseModelName", val))}
            </div>
            <div className={finetuneFormFieldCls}>
              <label className={finetuneFormLabelCls}>
                Model Name
                <HelpTooltip text="A unique name for your fine-tuned model. This will be used to identify your model." />
              </label>
              <input
                type="text"
                className={finetuneFormInputCls}
                value={formData.modelName || ""}
                onChange={(e) => updateField("modelName", e.target.value)}
                placeholder="my-finetuned-model"
                disabled={isFormDisabled || loading}
              />
            </div>
            <div className={finetuneFormFieldCls}>
              <label className={finetuneFormLabelCls}>
                Model Size
                <HelpTooltip text="The size of the model in billions of parameters. Automatically derived from the selected base model." />
              </label>
              <input
                type="number"
                step="0.1"
                className={finetuneFormInputCls}
                value={formData.modelSize ?? ""}
                readOnly
                disabled
                placeholder="Select a base model to see size"
              />
            </div>
          </div>
        );
      case 'training':
        return (
          <>
            <div className={finetuneFormRowCls}>
              <div className={finetuneFormFieldCls}>
                <label className={finetuneFormLabelCls}>
                  Epochs
                  <HelpTooltip text="Number of complete passes through the training dataset. More epochs = better learning but longer training time." />
                </label>
                <select
                  className={finetuneFormSelectCls}
                  value={formData.epochs || 1}
                  onChange={(e) => updateField("epochs", parseInt(e.target.value))}
                  disabled={isFormDisabled || loading}
                >
                  {epochsOptions.map((epoch) => (
                    <option key={epoch} value={epoch}>
                      {epoch}
                    </option>
                  ))}
                </select>
              </div>
              <div className={finetuneFormFieldCls}>
                <label className={finetuneFormLabelCls}>
                  Steps
                  <HelpTooltip text="Number of training steps. Each step processes a batch of data. Higher steps = more training iterations." />
                </label>
                <select
                  className={finetuneFormSelectCls}
                  value={formData.steps || 100}
                  onChange={(e) => updateField("steps", parseInt(e.target.value))}
                  disabled={isFormDisabled || loading}
                >
                  {stepsOptions.map((step) => (
                    <option key={step} value={step}>
                      {step}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className={selectedOrgPlan === "Pro" ? finetuneFormRowLoraDatasetCls : finetuneFormRowCls}>
              <div className={finetuneFormFieldCls}>
                <label className={finetuneFormLabelCls}>
                  LoRA Adapters
                  <HelpTooltip text="LoRA (Low-Rank Adaptation) adapters control the number of trainable parameters. More adapters = more capacity but slower training." />
                </label>
                <select
                  className={finetuneFormSelectCls}
                  value={formData.loraAdapters || 4}
                  onChange={(e) => updateField("loraAdapters", parseInt(e.target.value))}
                  disabled={isFormDisabled || loading}
                >
                  {limits.loraAdapters.map((adapter: number) => (
                    <option key={adapter} value={adapter}>
                      {adapter}
                    </option>
                  ))}
                </select>
              </div>
              {selectedOrgPlan === "Pro" && (
                <div className={finetuneFormFieldLoraAlphaCls}>
                  <label className={finetuneFormLabelCls}>LoRA α</label>
                  <div className={finetuneLoraAlphaValueCls} title="Same as LoRA Adapters (lora_r)">
                    {formData.loraAdapters ?? 4}
                  </div>
                </div>
              )}
              <div className={finetuneFormFieldCls}>
                <label className={finetuneFormLabelCls}>
                  Dataset Size
                  <HelpTooltip text="The number of training examples in your dataset. Larger datasets generally improve model performance." />
                </label>
                <select
                  className={finetuneFormSelectCls}
                  value={formData.datasetSize || 100}
                  onChange={(e) => updateField("datasetSize", parseInt(e.target.value))}
                  disabled={isFormDisabled || loading}
                >
                  {datasetSizeOptions.map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            {(selectedOrgPlan === "Pro" || selectedOrgPlan === "Plus") && (
              <div className={`${finetuneFormRowCls} ${selectedOrgPlan === "Pro" ? finetuneFormRowProCls : ""}`}>
                <div className={finetuneFormFieldCls}>
                  <label className={finetuneFormLabelCls}>
                    Batch Size
                    <HelpTooltip text="Number of samples processed in one forward/backward pass. Larger batches = faster training but more memory." />
                  </label>
                  {renderSmartInput(
                    "batchSize",
                    formData.batchSize ?? 2,
                    limits.batchSizes,
                    isBatchSizeReadOnly,
                    (value) => updateField("batchSize", parseInt(value as string))
                  )}
                </div>
                <div className={finetuneFormFieldCls}>
                  <label className={finetuneFormLabelCls}>
                    Gradient Accumulation
                    <HelpTooltip text="Number of gradient accumulation steps. Allows effective larger batch sizes without increasing memory usage." />
                  </label>
                  {renderSmartInput(
                    "gradientAccumulation",
                    formData.gradientAccumulation ?? 4,
                    limits.gradientAccumulations,
                    isGradientAccumulationReadOnly,
                    (value) => updateField("gradientAccumulation", parseInt(value as string))
                  )}
                </div>
              </div>
            )}
          </>
        );
      case 'dataset':
        return (
          <div className={finetuneFormRowCls}>
            <div className={`${finetuneFormFieldCls} ${finetuneFormFieldFullCls}`}>
              <label className={finetuneFormLabelCls}>
                Dataset URL or HF identifier
                <HelpTooltip text="Enter a full URL to your training dataset, or copy the org-name/dataset-name from the Hugging Face dataset page (e.g. username/my-dataset) and paste it here. The dataset should be in a format compatible with the selected library." />
              </label>
              <input
                type="text"
                className={finetuneFormInputCls}
                value={formData.dataseturl || ""}
                onChange={(e) => updateField("dataseturl", e.target.value)}
                placeholder="https://... or org-name/dataset-name"
                disabled={isFormDisabled || loading}
              />
            </div>
            {formData.type !== "vla" && (
              <div className={finetuneFormFieldCls}>
                <label className={finetuneFormLabelCls}>
                  Text Field
                  <HelpTooltip text="The field name in your dataset that contains the text to fine-tune on. Default is 'messages'." />
                </label>
                <input
                  type="text"
                  className={finetuneFormInputCls}
                  value="messages"
                  placeholder="messages"
                  readOnly
                  disabled={isFormDisabled || loading}
                />
              </div>
            )}
          </div>
        );
      case 'hf':
        return (
          <>
            <div className={finetuneFormRowCls}>
              <div className={finetuneFormFieldCls}>
                <label className={finetuneFormCheckboxLabelCls}>
                  <input
                    type="checkbox"
                    className={finetuneFormCheckboxCls}
                    checked={formData.pushToHub || false}
                    onChange={(e) => updateField("pushToHub", e.target.checked)}
                    disabled={isFormDisabled || loading}
                  />
                  <span>Push to Hub</span>
                  <HelpTooltip text="Push your model directly to HuggingFace Hub. When enabled, both a HuggingFace access token and repository name (username/repo-name) are required." />
                </label>
              </div>
            </div>
            {formData.pushToHub && (
              <div className={finetuneFormRowCls}>
                <div className={finetuneFormFieldCls}>
                  <label className={finetuneFormLabelCls}>
                    HF Token
                    <HelpTooltip text="Your HuggingFace access token. Get it from https://huggingface.co/settings/tokens" />
                  </label>
                  <input
                    type="text"
                    className={finetuneFormInputCls}
                    value={formData.hfToken || ""}
                    onChange={(e) => updateField("hfToken", e.target.value)}
                    placeholder="hf_..."
                    disabled={isFormDisabled || loading}
                  />
                </div>
                <div className={finetuneFormFieldCls}>
                  <label className={finetuneFormLabelCls}>
                    HF Repository
                    <HelpTooltip text="Repository name in format 'username/repo-name'. The repository will be created if it doesn't exist." />
                  </label>
                  <input
                    type="text"
                    className={finetuneFormInputCls}
                    value={formData.hfRepoName || ""}
                    onChange={(e) => updateField("hfRepoName", e.target.value)}
                    placeholder="username/repo"
                    disabled={isFormDisabled || loading}
                  />
                </div>
              </div>
            )}
          </>
        );
      case 'wandb':
        return (
          <div className={finetuneFormRowCls}>
            <div className={finetuneFormFieldCls}>
              <label className={finetuneFormCheckboxLabelCls}>
                <input
                  type="checkbox"
                  className={finetuneFormCheckboxCls}
                  checked={formData.isWandbTokenSecret || false}
                  onChange={(e) => updateField("isWandbTokenSecret", e.target.checked)}
                  disabled={isFormDisabled || loading}
                />
                <span>Use W&B</span>
                <HelpTooltip text="Enable Weights & Biases for experiment tracking and visualization. Track training metrics, losses, and model performance." />
              </label>
            </div>
            {formData.isWandbTokenSecret && (
              <div className={finetuneFormFieldCls}>
                <label className={finetuneFormLabelCls}>
                  W&B Token
                  <HelpTooltip text="Your Weights & Biases API token. Get it from https://wandb.ai/authorize" />
                </label>
                <input
                  type="text"
                  className={finetuneFormInputCls}
                  value={formData.wandbTokenSecret || ""}
                  onChange={(e) => updateField("wandbTokenSecret", e.target.value)}
                  placeholder="wandb_token"
                  disabled={isFormDisabled || loading}
                />
              </div>
            )}
          </div>
        );
      default:
        return null;
    }
  };

  // Get section description
  const getSectionDescription = (sectionId: string): string => {
    const descriptions: Record<string, string> = {
      'basic': 'Select the type of fine-tuning (LLM or VLA) and the appropriate library. This determines the training framework and capabilities of your model.',
      'model': 'Choose your base model, assign a unique name, and specify the model size. The base model provides the foundation for fine-tuning, while the name helps identify your custom model.',
      'training': 'Configure training parameters that control how your model learns. Epochs determine training cycles, steps control iterations, LoRA adapters manage trainable parameters, and dataset size affects learning quality.',
      'dataset': 'Provide a URL to your training dataset or the Hugging Face identifier (org-name/dataset-name). The dataset contains the examples your model will learn from during fine-tuning.',
      'hf': 'Optional: Upload your fine-tuned model to HuggingFace Hub for easy sharing and deployment. This allows others to access and use your model.',
      'wandb': 'Optional: Enable Weights & Biases integration to track training metrics, visualize performance, and monitor your fine-tuning progress in real-time.'
    };
    return descriptions[sectionId] || '';
  };

  // Render form section
  const renderFormSection = (
    sectionId: string,
    title: string,
    children: ReactNode,
    color: string,
    isOptional?: boolean
  ) => {
    const description = getSectionDescription(sectionId);
    return (
      <div 
        id={`section-${sectionId}`}
        className={finetuneFormGroupCls}
        style={{ borderLeftColor: color, borderLeftWidth: '3px', borderLeftStyle: 'solid' }}
      >
        <div className={finetuneFormGroupHeaderCls}>
          <h3 className={finetuneFormGroupTitleCls}>
            {title}
            {isOptional && <span className={finetuneOptionalBadgeCls}>Optional</span>}
          </h3>
        </div>
        {description && (
          <p className={finetuneFormGroupDescriptionCls}>
            {description}
          </p>
        )}
        <div className={finetuneFormContentCls}>
          {children}
        </div>
      </div>
    );
  };

  // Render smart input - either read-only display or dropdown
  const renderSmartInput = (
    fieldName: string,
    value: unknown,
    options: unknown[],
    isReadOnly: boolean,
    onChange?: (value: unknown) => void,
    displayValue?: string
  ) => {
    if (isReadOnly && options.length === 1) {
      return (
        <div className={finetuneFormReadOnlyCls}>
          {displayValue ?? String(value ?? options[0] ?? "")}
        </div>
      );
    }
    return (
      <select
        className={finetuneFormSelectCls}
        value={typeof value === "string" || typeof value === "number" ? value : ""}
        onChange={(e) => onChange && onChange(e.target.value)}
        disabled={isFormDisabled || loading}
      >
        {options.map((option, i) => (
          <option key={i} value={String(option)}>
            {String(option)}
          </option>
        ))}
      </select>
    );
  };

  // Get status badge color
  const getStatusBadgeClass = (status: string) => {
    const statusLower = status?.toLowerCase() || "";
    if (statusLower.includes("success") || statusLower.includes("completed")) {
      return finetuneStatusBadgeSuccessCls;
    }
    if (statusLower.includes("pending") || statusLower.includes("processing")) {
      return finetuneStatusBadgePendingCls;
    }
    if (statusLower.includes("error") || statusLower.includes("failed")) {
      return finetuneStatusBadgeErrorCls;
    }
    return finetuneStatusBadgeCls;
  };

  // Handle start new fine-tune
  const handleStartNewFinetune = () => {
    resetForm();
    setCurrentStep(0);
    setVisitedSteps(new Set([0])); // Reset visited steps, keep first step visited
  };

  // Handle step navigation and mark as visited
  const handleStepChange = (newStep: number) => {
    setCurrentStep(newStep);
    setVisitedSteps(prev => new Set([...prev, newStep]));
  };

  return (
    <div className={finetuneSectionCls}>
      <div className={sectionHeaderCls}>
        <div className={finetuneHeaderCls}>
          <h2 className={sectionTitleMainCls}>CREATE POWERFUL MODELS FOR YOUR WORLD!</h2>
          <p className={finetuneHookLineCls}>A new way to automatically train, evaluate, and deploy state-of-the-art LLM and VLA models.</p>
        </div>
        <button
          type="button"
          className="badgeMuted"
          onClick={() => setExpressMode(prev => !prev)}
          disabled={isFeatureDisabled || (!hasAnyOrgWithPlan && !profileLoading)}
          title={expressMode ? "Currently in Express mode. Click to try Advanced mode." : "Currently in Advanced mode. Click to try Express mode."}
        >
          {expressMode ? "Try Advanced mode" : "Try Express mode"}
        </button>
      </div>

      {profileLoading && !isFeatureDisabled && (
        <div className={finetuneLoadingPlanCls}>
          <p>Loading your subscription plan...</p>
        </div>
      )}

      {!isLoggedIn && (
        <div className={finetuneDisabledCls}>
          <p>
            Please login to access this feature.{" "}
            <AuthLoginTrigger className={finetuneSubscribeLinkCls}>
              Log in
            </AuthLoginTrigger>
          </p>
        </div>
      )}

      {isLoggedIn && !profileLoading && !hasAnyOrgWithPlan && (
        <div className={finetuneUpgradeBannerCls}>
          <p>
            You need a Plus or Pro subscription to access fine-tuning.{" "}
            <a href="https://hub.getsolo.tech/pricing" target="_blank" rel="noopener noreferrer" className={finetuneSubscribeLinkCls}>
              Subscribe here
            </a>
          </p>
        </div>
      )}

      {isLoggedIn && !profileLoading && hasAnyOrgWithPlan && !hasFinetuneAccess && (
        <div className={finetuneUpgradeBannerCls}>
          <p>
            Selected organization doesn&apos;t have a Plus or Pro plan. Switch to another organization or upgrade.
          </p>
        </div>
      )}

      {((!isFeatureDisabled && isLoggedIn && (profileLoading || organizations.length > 0)) || !isLoggedIn) && (
        <div className={finetuneContainerCls}>
          {/* Results Display - Show only when response exists and not loading */}
          {evaluateResponse && !loading ? (
            <div className={finetuneResultsCls}>
              <div className={finetuneResultsHeaderCls}>
                <h4 className="text-15 font-semibold mb-3 text-text-primary">Fine-tuning Results</h4>
                <span className={`${finetuneStatusBadgeCls} ${getStatusBadgeClass(evaluateResponse.status)}`}>
                  {evaluateResponse.status}
                </span>
              </div>
              <div className={finetuneResultsGridCls}>
                <div className={finetuneResultItemCls}>
                  <span className={finetuneResultLabelCls}>Job ID</span>
                  <span className={finetuneResultValueCls}>{evaluateResponse.id}</span>
                </div>
                <div className={finetuneResultItemCls}>
                  <span className={finetuneResultLabelCls}>Model Name</span>
                  <span className={finetuneResultValueCls}>{evaluateResponse.modelName}</span>
                </div>
                {/* Credit estimate card - display commented out for now
                <div className={finetuneResultItemCls}>
                  <span className={finetuneResultLabelCls}>Credit Estimate</span>
                  <span className={`${finetuneResultValueCls} ${finetuneResultValueClsCredit}`}>
                    {evaluateResponse.creditsEstimate || evaluateResponse.creditEstimation || "N/A"}
                  </span>
                </div>
                */}
              </div>
              {evaluateResponse.errors && (
                <div className={finetuneResultErrorCls}>
                  <span className={finetuneResultErrorLabelCls}>Errors</span>
                  <span className={finetuneResultErrorValueCls}>{evaluateResponse.errors}</span>
                </div>
              )}
              <div className={finetuneHubMessageCls}>
                <div className={finetuneHubIconCls}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M2 12L12 17L22 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <div className={finetuneHubContentCls}>
                  <h5 className={finetuneHubTitleCls}>Your model is being fine-tuned!</h5>
                  <p className={finetuneHubTextCls}>
                    Your fine-tune has begun. You can check the results under your organization at{" "}
                    <a
                      href={`https://hub.getsolo.tech/${encodeURIComponent(organizations.find((o) => o.id === (formData.organizationId || organizationId))?.name ?? "")}/${encodeURIComponent(formData.modelName || evaluateResponse?.modelName || "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={finetuneHubLinkCls}
                    >
                      hub.getsolo.tech/{organizations.find((o) => o.id === (formData.organizationId || organizationId))?.name ?? ""}/{formData.modelName || evaluateResponse?.modelName || ""}
                    </a>
                    .
                  </p>
                </div>
              </div>
              <div className={finetuneResultsActionsCls}>
                <button
                  type="button"
                  className={finetuneStartNewButtonCls}
                  onClick={handleStartNewFinetune}
                  disabled={loading}
                >
                  Start New Fine-tune
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Progress Checkpoint Component - Only show when no results */}
              {expressMode ? (
                <div className={"progressCheckpoint"}>
                  <div className={"progressHeader"}>
                    <span className={"progressTitle"}>Express Setup</span>
                    <span className={"progressCount"}>
                      {isExpressComplete ? "1" : "0"}/1
                    </span>
                  </div>
                  <div className={"progressSteps"}>
                    <div className={"progressStep"}>
                      <div
                        className={`progressCircle ${
                          isExpressComplete ? "progressComplete" : "progressIncomplete"
                        }`}
                        title={isExpressComplete ? "Express setup ready" : "Provide required fields to continue"}
                      >
                        {isExpressComplete ? (
                          <svg
                            className="progressCheckmarkIcon"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3"
                          >
                            <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        ) : (
                          <div className="progressIcon">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                              <path d="M9 9h6v6H9z" />
                            </svg>
                          </div>
                        )}
                      </div>
                      <span className="progressLabel">Express</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className={"progressCheckpoint"}>
                  <div className={"progressHeader"}>
                    <span className={"progressTitle"}>Setup Progress</span>
                    <span className={"progressCount"}>
                      {completionStats.completed}/{completionStats.total}
                    </span>
                  </div>
                  <div className={"progressSteps"}>
                    <div className="progressConnectorsLayer" aria-hidden>
                      {sections.length > 1 &&
                        sections.map((_, index) => {
                          if (index === 0) return null;
                          const prevComplete =
                            isSectionComplete(sections[index - 1].id) === true && visitedSteps.has(index - 1);
                          const n = sections.length;
                          const segmentLeft = (index - 0.5) / n;
                          return (
                            <div
                              key={`connector-${index}`}
                              className={`progressConnectorSegment ${
                                prevComplete ? "progressConnectorComplete" : ""
                              }`}
                              style={{
                                left: `calc(20px + ${segmentLeft} * (100% - 40px))`,
                                width: `calc((100% - 40px) / ${n})`,
                              }}
                            />
                          );
                        })}
                    </div>
                    <div
                      className="progressRobotWrapper"
                      style={{
                        left:
                          sections.length > 0
                            ? `calc(20px + (${Math.min(currentStep + 1, sections.length - 1)} / ${
                                sections.length
                              }) * (100% - 40px))`
                            : "50%",
                      }}
                      aria-hidden
                    >
                      <svg
                        className="progressRobotIcon"
                        viewBox="0 0 32 32"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <rect
                          x="10"
                          y="6"
                          width="12"
                          height="10"
                          rx="2"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          fill="var(--progress-circle-bg)"
                        />
                        <circle cx="14" cy="10" r="1.5" fill="currentColor" />
                        <circle cx="18" cy="10" r="1.5" fill="currentColor" />
                        <rect
                          x="12"
                          y="16"
                          width="3"
                          height="6"
                          rx="1"
                          stroke="currentColor"
                          strokeWidth="1.2"
                          fill="none"
                        />
                        <rect
                          x="17"
                          y="16"
                          width="3"
                          height="6"
                          rx="1"
                          stroke="currentColor"
                          strokeWidth="1.2"
                          fill="none"
                        />
                        <path d="M8 12h2M22 12h2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                      </svg>
                    </div>
                    {sections.map((section, index) => {
                      const isComplete = isSectionComplete(section.id);
                      const hasBeenVisited = visitedSteps.has(index);
                      const showCheckmark = isComplete === true && hasBeenVisited;

                      return (
                        <div key={section.id} className={"progressStep"}>
                          <div
                            className={`progressCircle ${
                              showCheckmark
                                ? "progressComplete"
                                : isComplete === false
                                ? "progressIncomplete"
                                : "progressSkipped"
                            }`}
                            onClick={() => handleStepChange(index)}
                            style={{ borderColor: section.color }}
                            title={`${section.label} - ${showCheckmark ? "Complete" : "Incomplete"}`}
                          >
                            {showCheckmark ? (
                              <svg
                                className="progressCheckmarkIcon"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="3"
                              >
                                <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
                              </svg>
                            ) : (
                              <div className="progressIcon" style={{ borderColor: section.color }}>
                                {section.id === "basic" && (
                                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <circle cx="12" cy="12" r="3" />
                                    <path d="M12 1v6m0 6v6M5.64 5.64l4.24 4.24m4.24 4.24l4.24 4.24M1 12h6m6 0h6M5.64 18.36l4.24-4.24m4.24-4.24l4.24-4.24" />
                                  </svg>
                                )}
                                {section.id === "model" && (
                                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                                    <path d="M9 9h6v6H9z" />
                                  </svg>
                                )}
                                {section.id === "training" && (
                                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M3 3v18h18" />
                                    <path d="M7 16l4-4 4 4 4-4" />
                                  </svg>
                                )}
                                {section.id === "dataset" && (
                                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                    <path d="M14 2v6h6" />
                                    <path d="M16 13H8" />
                                    <path d="M16 17H8" />
                                    <path d="M10 9H8" />
                                  </svg>
                                )}
                                {section.id === "hf" && (
                                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                                    <circle cx="9" cy="7" r="4" />
                                    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                                  </svg>
                                )}
                                {section.id === "wandb" && (
                                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M3 3v18h18" />
                                    <path d="M18 7c0 2-2 4-5 4s-5-2-5-4" />
                                    <path d="M18 12c0 2-2 4-5 4s-5-2-5-4" />
                                    <path d="M18 17c0 2-2 4-5 4s-5-2-5-4" />
                                  </svg>
                                )}
                              </div>
                            )}
                          </div>
                          <span className="progressLabel">{section.label}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Wizard / Express modes */}
              {expressMode ? (
                <div className={"wizardContainer"}>
                  <div className={"wizardStep"}>
                    {renderFormSection(
                      "express",
                      "Express Fine-tune",
                      <>
                        <div className={finetuneFormRowCls}>
                          {organizations.length > 0 && (
                            <div className={finetuneFormFieldCls}>
                              <label className={finetuneFormLabelCls}>
                                Organization
                                <HelpTooltip text="Select the organization for this fine-tuning job. The model will be associated with this organization." />
                              </label>
                              <select
                                className={finetuneFormSelectCls}
                                value={formData.organizationId || organizationId || ""}
                                onChange={(e) => updateField("organizationId", e.target.value)}
                                disabled={isFeatureDisabled || loading}
                              >
                                {organizations.map((org) => (
                                  <option key={org.id} value={org.id}>
                                    {org.name}
                                  </option>
                                ))}
                              </select>
                            </div>
                          )}
                          <div className={finetuneFormFieldCls}>
                            <label className={finetuneFormLabelCls}>
                              Type
                              <HelpTooltip text="Choose between LLM Fine-tuning for language models or VLA (Vision-Language-Action) for robotics. VLA requires Pro subscription." />
                            </label>
                            <select
                              className={finetuneFormSelectCls}
                              value={formData.type || "finetune"}
                              onChange={(e) => {
                                const value = e.target.value as "finetune" | "vla";
                                if (!allowVLA && value === "vla") return;
                                updateField("type", value);
                                if (value === "vla") {
                                  updateField("library", "lerobot");
                                } else {
                                  updateField("library", "transformers");
                                  updateField("policyType", undefined);
                                }
                              }}
                              disabled={isFormDisabled || loading}
                            >
                              <option value="finetune">LLM Fine-tuning</option>
                              <option
                                value="vla"
                                disabled={!allowVLA}
                                title={!allowVLA ? "Upgrade to Pro for VLA fine-tuning" : undefined}
                              >
                                VLA (Robotics){!allowVLA ? " — Pro only" : ""}
                              </option>
                            </select>
                            {!allowVLA && selectedOrgPlan === "Plus" && (
                              <p className={finetuneTypeUpgradeNoteCls}>
                                For VLA fine-tuning you need to upgrade your subscription to Pro.
                              </p>
                            )}
                          </div>
                        </div>
                        <div className={finetuneFormRowCls}>
                          {formData.type !== "vla" && (
                            <div className={finetuneFormFieldCls}>
                              <label className={finetuneFormLabelCls}>
                                Base Model
                                <HelpTooltip text="Select the pre-trained base model to fine-tune. Different models have different capabilities and sizes." />
                              </label>
                              {renderBaseModelSelect(
                                formData.baseModelName || "",
                                (val) => updateField("baseModelName", val),
                                "Select base model"
                              )}
                            </div>
                          )}
                          <div className={finetuneFormFieldCls}>
                            <label className={finetuneFormLabelCls}>
                              Model Name
                              <HelpTooltip text="A unique name for your fine-tuned model. This will be used to identify your model." />
                            </label>
                            <input
                              type="text"
                              className={finetuneFormInputCls}
                              value={formData.modelName || ""}
                              onChange={(e) => updateField("modelName", e.target.value)}
                              placeholder="my-finetuned-model"
                              disabled={isFormDisabled || loading}
                            />
                          </div>
                          {formData.type === "vla" && allowVLA && (
                            <div className={finetuneFormFieldCls}>
                              <label className={finetuneFormLabelCls}>
                                Policy Type
                                <HelpTooltip text="Select the VLA policy type: ACT (Action Chunking Transformer), SmolVLA (Small Vision-Language-Action), or PI05 (Physical Intelligence)." />
                              </label>
                              <select
                                className={finetuneFormSelectCls}
                                value={formData.policyType || ""}
                                onChange={(e) => updateField("policyType", e.target.value)}
                                disabled={isFormDisabled || loading}
                              >
                                <option value="">Select policy type</option>
                                {vlaPolicyTypes.map((policy) => (
                                  <option key={policy} value={policy}>
                                    {policy}
                                  </option>
                                ))}
                              </select>
                            </div>
                          )}
                        </div>
                        <div className={finetuneFormRowCls}>
                          <div className={`${finetuneFormFieldCls} ${finetuneFormFieldFullCls}`}>
                            <label className={finetuneFormLabelCls}>
                              Dataset URL / HF identifier
                              <HelpTooltip text="Enter a full URL to your training dataset, or copy the org-name/dataset-name from the Hugging Face dataset page (e.g. username/my-dataset) and paste it here. The dataset should be in a format compatible with the selected library." />
                            </label>
                            <input
                              type="text"
                              className={finetuneFormInputCls}
                              value={formData.dataseturl || ""}
                              onChange={(e) => updateField("dataseturl", e.target.value)}
                              placeholder="https://... or org-name/dataset-name"
                              disabled={isFormDisabled || loading}
                            />
                          </div>
                        </div>
                      </>,
                      "#7c3aed"
                    )}
                    <div className={"wizardNavigation wizardNavigationExpress"}>
                      <div className={"wizardNavLeft"}>
                        {loading ? (
                          <Loader3D message="evaluating fine-tune parameters..." />
                        ) : error ? (
                          <div className={"finetuneErrorInline"}>
                            <p className={"errorText"}>{error}</p>
                          </div>
                        ) : null}
                      </div>
                      <div className={"wizardNavCenterSpacer"} />
                      <div className="wizardNavCenterSpacerRight">
                        <button
                          type="button"
                          className={`finetuneSubmitButton ${finetuneSubmitButtonCls}`}
                          onClick={evaluateFinetune}
                          disabled={isFormDisabled || loading}
                          title="Fine-tune"
                        >
                          {loading ? <LoadingIcon size={18} /> : <SendIcon size={18} />}
                          <span style={{ marginLeft: "8px" }}>Fine-tune</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                (() => {
                  const currentSection = sections[currentStep];

                  return (
                    <div className={"wizardContainer"}>
                      <div className={"wizardStep"}>
                        {currentSection && (
                          <>
                            {renderFormSection(
                              currentSection.id,
                              currentSection.label,
                              getSectionContent(currentSection.id),
                              currentSection.color,
                              currentSection.optional
                            )}
                            <div className={"wizardNavigation"}>
                              <button
                                type="button"
                                className={"wizardNavButton"}
                                onClick={() => {
                                  const prevStep = Math.max(0, currentStep - 1);
                                  handleStepChange(prevStep);
                                }}
                                disabled={currentStep === 0}
                              >
                                ← Previous
                              </button>
                              <div className={"wizardNavCenter"}>
                                {loading ? (
                                  <Loader3D message="evaluating fine-tune parameters..." />
                                ) : error ? (
                                  <div className={"finetuneErrorInline"}>
                                    <p className={"errorText"}>{error}</p>
                                  </div>
                                ) : (
                                  <span className="wizardStepIndicator">
                                    Step {currentStep + 1} of {sections.length}
                                  </span>
                                )}
                              </div>
                              {currentStep === sections.length - 1 ? (
                                <button
                                  type="button"
                                  className={`finetuneSubmitButton ${finetuneSubmitButtonCls}`}
                                  onClick={evaluateFinetune}
                                  disabled={isFormDisabled || loading}
                                  title="Fine-tune"
                                >
                                  {loading ? <LoadingIcon size={18} /> : <SendIcon size={18} />}
                                  <span style={{ marginLeft: "8px" }}>Fine-tune</span>
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  className={"wizardNavButton"}
                                  onClick={() => {
                                    const nextStep = Math.min(sections.length - 1, currentStep + 1);
                                    handleStepChange(nextStep);
                                  }}
                                  disabled={currentStep >= sections.length - 1}
                                >
                                  Next →
                                </button>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })()
              )}
            </>
          )}

        </div>
      )}
    </div>
  );
}
