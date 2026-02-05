"use client";

import { useEffect } from "react";
import { SectionToggle } from "../section-toggle";
import { Loader3D } from "../loader-3d";
import { LoadingIcon, SendIcon } from "../icons";
import styles from "../../app/page.module.css";

interface FinetuneSectionProps {
  formData: any;
  updateField: (field: string, value: any) => void;
  loading: boolean;
  error: string | null;
  evaluateResponse: any;
  evaluateFinetune: () => void;
  resetForm: () => void;
  userPlan: "Plus" | "Pro" | null;
  organizationId: string;
  getPlanLimits: () => any;
  llmBaseModels: string[];
  vlaPolicyTypes: string[];
  libraries: string[];
  fetchProfile: () => void;
  isFeatureDisabled: boolean;
  activeSection: string;
  onSectionChange: (section: string) => void;
}

export function FinetuneSection({
  formData,
  updateField,
  loading,
  error,
  evaluateResponse,
  evaluateFinetune,
  resetForm,
  userPlan,
  organizationId,
  getPlanLimits,
  llmBaseModels,
  vlaPolicyTypes,
  libraries,
  fetchProfile,
  isFeatureDisabled,
  activeSection,
  onSectionChange,
}: FinetuneSectionProps) {
  const limits = getPlanLimits();

  // Fetch profile on mount if needed
  useEffect(() => {
    if (!userPlan && !isFeatureDisabled) {
      fetchProfile();
    }
  }, [userPlan, isFeatureDisabled, fetchProfile]);

  // Generate options for numeric ranges
  const generateNumberOptions = (min: number, max: number, step: number = 1) => {
    const options = [];
    for (let i = min; i <= max; i += step) {
      options.push(i);
    }
    return options;
  };

  const epochsOptions = generateNumberOptions(1, limits.maxEpochs);
  const stepsOptions = generateNumberOptions(10, limits.maxSteps, 10);
  const datasetSizeOptions = generateNumberOptions(10, limits.maxDatasetSize, 10);

  return (
    <div className={styles.finetuneSection}>
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>Fine-tune</h2>
        <span className={styles.badgeMuted}>
          {userPlan ? `${userPlan} Plan` : "Loading plan..."}
        </span>
      </div>
      <p className={styles.panelHelper}>
        Configure your fine-tuning parameters. All fields are dropdowns for easy selection.
        {userPlan === "Plus" && " Plus plan has limited options."}
        {userPlan === "Pro" && " Pro plan includes advanced options."}
      </p>

      {!userPlan && !isFeatureDisabled && (
        <div className={styles.finetuneLoadingPlan}>
          <p>Loading your subscription plan...</p>
        </div>
      )}

      {isFeatureDisabled && (
        <div className={styles.finetuneDisabled}>
          <p>Please login to access fine-tuning features.</p>
        </div>
      )}

      {userPlan && (
        <div className={styles.finetuneForm}>
          {/* Basic Configuration */}
          <div className={styles.finetuneFormGroup}>
            <h3 className={styles.finetuneFormGroupTitle}>Basic Configuration</h3>
            <div className={styles.finetuneFormRow}>
              <div className={styles.finetuneFormField}>
                <label className={styles.finetuneFormLabel}>Action</label>
                <select
                  className={styles.finetuneFormSelect}
                  value={formData.action || "finetune"}
                  onChange={(e) => updateField("action", e.target.value)}
                  disabled={isFeatureDisabled || loading}
                >
                  <option value="finetune">Fine-tune</option>
                  <option value="export">Export</option>
                </select>
              </div>

              <div className={styles.finetuneFormField}>
                <label className={styles.finetuneFormLabel}>Type</label>
                <select
                  className={styles.finetuneFormSelect}
                  value={formData.type || "finetune"}
                  onChange={(e) => {
                    updateField("type", e.target.value);
                    if (e.target.value === "vla") {
                      updateField("library", "lerobot");
                    } else {
                      updateField("library", "transformers");
                      updateField("policyType", undefined);
                    }
                  }}
                  disabled={isFeatureDisabled || loading}
                >
                  <option value="finetune">LLM Fine-tuning</option>
                  <option value="vla">VLA (Robotics)</option>
                </select>
              </div>

              <div className={styles.finetuneFormField}>
                <label className={styles.finetuneFormLabel}>Library</label>
                <select
                  className={styles.finetuneFormSelect}
                  value={formData.library || "transformers"}
                  onChange={(e) => updateField("library", e.target.value)}
                  disabled={isFeatureDisabled || loading}
                >
                  {libraries.map((lib) => (
                    <option key={lib} value={lib}>
                      {lib}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Model Configuration */}
          <div className={styles.finetuneFormGroup}>
            <h3 className={styles.finetuneFormGroupTitle}>Model Configuration</h3>
            <div className={styles.finetuneFormRow}>
              <div className={styles.finetuneFormField}>
                <label className={styles.finetuneFormLabel}>Base Model</label>
                <select
                  className={styles.finetuneFormSelect}
                  value={formData.baseModelName || ""}
                  onChange={(e) => updateField("baseModelName", e.target.value)}
                  disabled={isFeatureDisabled || loading}
                >
                  <option value="">Select base model</option>
                  {formData.type === "vla" ? (
                    llmBaseModels.map((model) => (
                      <option key={model} value={model}>
                        {model}
                      </option>
                    ))
                  ) : (
                    llmBaseModels.map((model) => (
                      <option key={model} value={model}>
                        {model}
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className={styles.finetuneFormField}>
                <label className={styles.finetuneFormLabel}>Model Name</label>
                <input
                  type="text"
                  className={styles.finetuneFormInput}
                  value={formData.modelName || ""}
                  onChange={(e) => updateField("modelName", e.target.value)}
                  placeholder="my-finetuned-model"
                  disabled={isFeatureDisabled || loading}
                />
              </div>

              <div className={styles.finetuneFormField}>
                <label className={styles.finetuneFormLabel}>Model Size</label>
                <input
                  type="number"
                  step="0.1"
                  className={styles.finetuneFormInput}
                  value={formData.modelSize || ""}
                  onChange={(e) => {
                    const value = e.target.value;
                    const numValue = value === "" ? undefined : parseFloat(value);
                    updateField("modelSize", numValue);
                  }}
                  placeholder="0.6"
                  disabled={isFeatureDisabled || loading}
                />
              </div>
            </div>
          </div>

          {/* Training Configuration */}
          <div className={styles.finetuneFormGroup}>
            <h3 className={styles.finetuneFormGroupTitle}>Training Configuration</h3>
            <div className={styles.finetuneFormRow}>
              <div className={styles.finetuneFormField}>
                <label className={styles.finetuneFormLabel}>Epochs (max: {limits.maxEpochs})</label>
                <select
                  className={styles.finetuneFormSelect}
                  value={formData.epochs || 1}
                  onChange={(e) => updateField("epochs", parseInt(e.target.value))}
                  disabled={isFeatureDisabled || loading}
                >
                  {epochsOptions.map((epoch) => (
                    <option key={epoch} value={epoch}>
                      {epoch}
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.finetuneFormField}>
                <label className={styles.finetuneFormLabel}>Steps (max: {limits.maxSteps})</label>
                <select
                  className={styles.finetuneFormSelect}
                  value={formData.steps || 100}
                  onChange={(e) => updateField("steps", parseInt(e.target.value))}
                  disabled={isFeatureDisabled || loading}
                >
                  {stepsOptions.map((step) => (
                    <option key={step} value={step}>
                      {step}
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.finetuneFormField}>
                <label className={styles.finetuneFormLabel}>LoRA Adapters</label>
                <select
                  className={styles.finetuneFormSelect}
                  value={formData.loraAdapters || 4}
                  onChange={(e) => updateField("loraAdapters", parseInt(e.target.value))}
                  disabled={isFeatureDisabled || loading}
                >
                  {limits.loraAdapters.map((adapter: number) => (
                    <option key={adapter} value={adapter}>
                      {adapter}
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.finetuneFormField}>
                <label className={styles.finetuneFormLabel}>Dataset Size (max: {limits.maxDatasetSize})</label>
                <select
                  className={styles.finetuneFormSelect}
                  value={formData.datasetSize || 100}
                  onChange={(e) => updateField("datasetSize", parseInt(e.target.value))}
                  disabled={isFeatureDisabled || loading}
                >
                  {datasetSizeOptions.map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Pro-only fields */}
            {userPlan === "Pro" && (
              <div className={styles.finetuneFormRow}>
                <div className={styles.finetuneFormField}>
                  <label className={styles.finetuneFormLabel}>LoRA Alpha</label>
                  <select
                    className={styles.finetuneFormSelect}
                    value={formData.loraAlpha || "lora_r"}
                    onChange={(e) => updateField("loraAlpha", e.target.value)}
                    disabled={isFeatureDisabled || loading}
                  >
                    {limits.loraAlphas.map((alpha: string) => (
                      <option key={alpha} value={alpha}>
                        {alpha}
                      </option>
                    ))}
                  </select>
                </div>

                <div className={styles.finetuneFormField}>
                  <label className={styles.finetuneFormLabel}>Batch Size</label>
                  <select
                    className={styles.finetuneFormSelect}
                    value={formData.batchSize || 2}
                    onChange={(e) => updateField("batchSize", parseInt(e.target.value))}
                    disabled={isFeatureDisabled || loading}
                  >
                    {limits.batchSizes.map((size: number) => (
                      <option key={size} value={size}>
                        {size}
                      </option>
                    ))}
                  </select>
                </div>

                <div className={styles.finetuneFormField}>
                  <label className={styles.finetuneFormLabel}>Gradient Accumulation</label>
                  <select
                    className={styles.finetuneFormSelect}
                    value={formData.gradientAccumulation || 4}
                    onChange={(e) => updateField("gradientAccumulation", parseInt(e.target.value))}
                    disabled={isFeatureDisabled || loading}
                  >
                    {limits.gradientAccumulations.map((acc: number) => (
                      <option key={acc} value={acc}>
                        {acc}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* Dataset Configuration */}
          <div className={styles.finetuneFormGroup}>
            <h3 className={styles.finetuneFormGroupTitle}>Dataset Configuration</h3>
            <div className={styles.finetuneFormRow}>
              <div className={styles.finetuneFormField} style={{ flex: "1 1 100%" }}>
                <label className={styles.finetuneFormLabel}>Dataset URL</label>
                <input
                  type="text"
                  className={styles.finetuneFormInput}
                  value={formData.dataseturl || ""}
                  onChange={(e) => updateField("dataseturl", e.target.value)}
                  placeholder="https://example.com/dataset"
                  disabled={isFeatureDisabled || loading}
                />
              </div>

              <div className={styles.finetuneFormField}>
                <label className={styles.finetuneFormLabel}>Text Field</label>
                <input
                  type="text"
                  className={styles.finetuneFormInput}
                  value={formData.textField || "message"}
                  onChange={(e) => updateField("textField", e.target.value)}
                  placeholder="message"
                  disabled={isFeatureDisabled || loading}
                />
              </div>
            </div>
          </div>

          {/* VLA-specific fields */}
          {formData.type === "vla" && (
            <div className={styles.finetuneFormGroup}>
              <h3 className={styles.finetuneFormGroupTitle}>VLA Configuration</h3>
              <div className={styles.finetuneFormRow}>
                <div className={styles.finetuneFormField}>
                  <label className={styles.finetuneFormLabel}>Policy Type</label>
                  <select
                    className={styles.finetuneFormSelect}
                    value={formData.policyType || ""}
                    onChange={(e) => updateField("policyType", e.target.value)}
                    disabled={isFeatureDisabled || loading}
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
            </div>
          )}

          {/* HuggingFace Configuration */}
          <div className={styles.finetuneFormGroup}>
            <h3 className={styles.finetuneFormGroupTitle}>HuggingFace Configuration</h3>
            <div className={styles.finetuneFormRow}>
              <div className={styles.finetuneFormField}>
                <label className={styles.finetuneFormLabel}>
                  <input
                    type="checkbox"
                    checked={formData.isUploadToHF || false}
                    onChange={(e) => updateField("isUploadToHF", e.target.checked)}
                    disabled={isFeatureDisabled || loading}
                  />
                  <span style={{ marginLeft: "8px" }}>Upload to HuggingFace</span>
                </label>
              </div>

              {formData.isUploadToHF && (
                <div className={styles.finetuneFormField} style={{ flex: "1 1 100%" }}>
                  <label className={styles.finetuneFormLabel}>HF Token</label>
                  <input
                    type="text"
                    className={styles.finetuneFormInput}
                    value={formData.hfToken || ""}
                    onChange={(e) => updateField("hfToken", e.target.value)}
                    placeholder="hf_..."
                    disabled={isFeatureDisabled || loading}
                  />
                </div>
              )}

              <div className={styles.finetuneFormField}>
                <label className={styles.finetuneFormLabel}>
                  <input
                    type="checkbox"
                    checked={formData.pushToHub || false}
                    onChange={(e) => updateField("pushToHub", e.target.checked)}
                    disabled={isFeatureDisabled || loading}
                  />
                  <span style={{ marginLeft: "8px" }}>Push to Hub</span>
                </label>
              </div>

              {formData.pushToHub && (
                <div className={styles.finetuneFormField} style={{ flex: "1 1 100%" }}>
                  <label className={styles.finetuneFormLabel}>HF Repository Name</label>
                  <input
                    type="text"
                    className={styles.finetuneFormInput}
                    value={formData.hfRepoName || ""}
                    onChange={(e) => updateField("hfRepoName", e.target.value)}
                    placeholder="username/repo-name"
                    disabled={isFeatureDisabled || loading}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Weights & Biases Configuration */}
          <div className={styles.finetuneFormGroup}>
            <h3 className={styles.finetuneFormGroupTitle}>Weights & Biases Configuration</h3>
            <div className={styles.finetuneFormRow}>
              <div className={styles.finetuneFormField}>
                <label className={styles.finetuneFormLabel}>
                  <input
                    type="checkbox"
                    checked={formData.isWandbTokenSecret || false}
                    onChange={(e) => updateField("isWandbTokenSecret", e.target.checked)}
                    disabled={isFeatureDisabled || loading}
                  />
                  <span style={{ marginLeft: "8px" }}>Use Weights & Biases</span>
                </label>
              </div>

              {formData.isWandbTokenSecret && (
                <div className={styles.finetuneFormField} style={{ flex: "1 1 100%" }}>
                  <label className={styles.finetuneFormLabel}>W&B Token</label>
                  <input
                    type="text"
                    className={styles.finetuneFormInput}
                    value={formData.wandbTokenSecret || ""}
                    onChange={(e) => updateField("wandbTokenSecret", e.target.value)}
                    placeholder="wandb_token"
                    disabled={isFeatureDisabled || loading}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Submit Button */}
          <div className={styles.finetuneFormActions}>
            <div className={styles.chatInputLeftActions}>
              <SectionToggle activeSection={activeSection} onSectionChange={onSectionChange} />
            </div>
            <div className={styles.finetuneFormActionsRight}>
              {evaluateResponse && (
                <button
                  type="button"
                  className={styles.finetuneResetButton}
                  onClick={resetForm}
                  disabled={loading}
                >
                  Reset
                </button>
              )}
              <button
                type="button"
                className={styles.chatSendButton}
                onClick={evaluateFinetune}
                disabled={isFeatureDisabled || loading || !userPlan}
                title="Evaluate Fine-tune"
              >
                {loading ? (
                  <LoadingIcon size={18} />
                ) : (
                  <SendIcon size={18} />
                )}
                <span style={{ marginLeft: "8px" }}>Evaluate</span>
              </button>
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <div className={styles.finetuneError}>
              <p className={styles.errorText}>{error}</p>
            </div>
          )}

          {/* Loading Indicator */}
          {loading && (
            <Loader3D message="evaluating fine-tune parameters..." />
          )}

          {/* Results Display */}
          {evaluateResponse && !loading && (
            <div className={styles.finetuneResults}>
              <h4 className={styles.resultsTitle}>Evaluation Results</h4>
              <div className={styles.finetuneResultsContent}>
                <div className={styles.finetuneResultItem}>
                  <span className={styles.finetuneResultLabel}>Job ID:</span>
                  <span className={styles.finetuneResultValue}>{evaluateResponse.id}</span>
                </div>
                <div className={styles.finetuneResultItem}>
                  <span className={styles.finetuneResultLabel}>Model Name:</span>
                  <span className={styles.finetuneResultValue}>{evaluateResponse.modelName}</span>
                </div>
                <div className={styles.finetuneResultItem}>
                  <span className={styles.finetuneResultLabel}>Status:</span>
                  <span className={styles.finetuneResultValue}>{evaluateResponse.status}</span>
                </div>
                <div className={styles.finetuneResultItem}>
                  <span className={styles.finetuneResultLabel}>Credit Estimate:</span>
                  <span className={styles.finetuneResultValue}>
                    {evaluateResponse.creditsEstimate || evaluateResponse.creditEstimation || "N/A"}
                  </span>
                </div>
                {evaluateResponse.errors && (
                  <div className={styles.finetuneResultItem}>
                    <span className={styles.finetuneResultLabel}>Errors:</span>
                    <span className={styles.finetuneResultValue}>{evaluateResponse.errors}</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
