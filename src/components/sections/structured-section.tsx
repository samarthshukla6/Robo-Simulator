"use client";
import { SectionToggle } from "../section-toggle";
import { Loader3D } from "../loader-3d";
import { LoadingIcon, SendIcon } from "../icons";

/* Section shell */
const structuredSectionCls = "max-w-[1200px] mx-auto w-full p-6";
const sectionHeaderCls = "flex items-center justify-between mb-6 pb-4 border-b border-border";
const sectionTitleMainCls = "text-28 font-bold tracking-[-0.6px] text-text-primary";
const panelHelperCls = "text-text-secondary leading-[1.5]";

/* Chat input (same as embeddings) */
const chatInputContainerCls =
  "sticky bottom-0 left-0 right-0 py-5 bg-transparent mt-0 transition-all duration-[0.4s] ease-[cubic-bezier(0.4,0,0.2,1)] z-10 border-t-0 flex-shrink-0";
const chatInputWrapperCls = "max-w-[1200px] mx-auto w-full";
const chatInputInnerCls =
  "font-aspekta relative rounded-16 border border-border bg-panel shadow-[0_2px_12px_rgba(0,0,0,0.1)] overflow-hidden transition-all duration-200 ease p-0 focus-within:shadow-[0_2px_12px_rgba(0,0,0,0.15)] focus-within:border-accent";
const chatInputCls =
  "font-aspekta w-full min-h-[60px] max-h-[300px] pt-[18px] px-6 pb-2 border-0 bg-transparent text-text-primary text-15 resize-none relative z-[2] overflow-y-auto transition-all duration-200 ease focus:outline-none";
const chatInputBottomBarCls =
  "flex items-center justify-between py-2 px-3 border-t border-border bg-transparent max-md:flex-wrap max-md:gap-2";
const chatInputLeftActionsCls = "flex items-center gap-1.5 max-md:w-full max-md:justify-between";
const chatInputRightActionsCls = "flex items-center gap-1.5 max-md:w-full max-md:justify-between";
const chatSendButtonCls =
  "w-8 h-8 rounded-8 border-0 bg-accent text-white flex items-center justify-center cursor-pointer transition-all duration-200 ease shrink-0 hover:enabled:bg-accent-2 hover:enabled:scale-105 disabled:opacity-50 disabled:cursor-not-allowed";

const inputRowCls = "flex gap-2.5 items-center flex-wrap";
const errorTextCls = "text-[#f87171] text-14";

const jsonViewerCls = "mt-4";
const jsonActionRowCls = "flex gap-2 mb-3 justify-end";
const jsonActionButtonCls =
  "py-2 px-4 rounded-lg border border-border bg-panel text-text-primary text-14 font-medium cursor-pointer transition-all duration-200 ease font-aspekta hover:bg-panel-strong hover:border-accent hover:-translate-y-px active:translate-y-0";
/* jsonCodeBlock: layout/typography via Tailwind; scrollbar via global .jsonCodeBlock in ui-behaviors.css */
const jsonCodeBlockCls =
  "rounded-xl border border-border p-5 bg-panel-strong text-text-primary overflow-auto leading-[1.6] text-14 font-mono max-h-[600px] whitespace-pre-wrap break-words";

interface StructuredSectionProps {
  structuredPrompt: string;
  onStructuredPromptChange: (value: string) => void;
  onRunStructured: () => void;
  structuredResult: object | null;
  structuredError: string;
  structuredLoading: boolean;
  isProcessing: boolean;
  onCopy: () => void;
  onDownload: () => void;
  copySuccess: boolean;
  isFeatureDisabled: boolean;
  activeSection: string;
  onSectionChange: (section: string) => void;
}

export function StructuredSection({
  structuredPrompt,
  onStructuredPromptChange,
  onRunStructured,
  structuredResult,
  structuredError,
  structuredLoading,
  isProcessing,
  onCopy,
  onDownload,
  copySuccess,
  isFeatureDisabled,
  activeSection,
  onSectionChange,
}: StructuredSectionProps) {
  const handleEnterSend = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && event.ctrlKey) {
      event.preventDefault();
      onRunStructured();
    }
  };

  return (
    <div className={structuredSectionCls}>
      <div className={sectionHeaderCls}>
        <h2 className={sectionTitleMainCls}>Structured JSON</h2>
      </div>
      <p className={panelHelperCls}>
        Describe the JSON you want. The model returns a typed object (title, summary, steps)
        using your current system prompt. Press Ctrl+Enter to generate.
      </p>
      
      <div className={chatInputContainerCls}>
        <div className={chatInputWrapperCls}>
          <div className={chatInputInnerCls}>
            <textarea
              className={chatInputCls}
              value={structuredPrompt}
              onChange={(e) => onStructuredPromptChange(e.target.value)}
              disabled={isFeatureDisabled || structuredLoading}
              placeholder={isFeatureDisabled ? "Please login to continue..." : "Describe the JSON structure you want (e.g., 'Create a project plan with title, summary, and steps')..."}
              onKeyDown={handleEnterSend}
              rows={3}
            />
            <div className={chatInputBottomBarCls}>
              <div className={chatInputLeftActionsCls}>
                <SectionToggle activeSection={activeSection} onSectionChange={onSectionChange} />
              </div>
              <div className={chatInputRightActionsCls}>
                <button 
                  type="button" 
                  className={chatSendButtonCls} 
                  onClick={onRunStructured} 
                  disabled={isFeatureDisabled || structuredLoading || isProcessing}
                  title="Generate JSON (Ctrl+Enter)"
                >
                  {structuredLoading || isProcessing ? (
                    <LoadingIcon size={18} />
                  ) : (
                    <SendIcon size={18} />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className={inputRowCls}>
        {structuredResult && !structuredLoading && !isProcessing && <span className="py-2 px-3 rounded-full border border-border text-text-primary text-12 bg-[rgba(34,211,238,0.15)]">Ready</span>}
        {structuredError && <span className="badgeMuted">Error</span>}
        {copySuccess && <span className="py-2 px-3 rounded-full border border-border text-12" style={{ background: "var(--accent-2)", color: "var(--bg)" }}>Copied!</span>}
      </div>
      {(structuredLoading || isProcessing) && (
        <Loader3D message="preparing json..." />
      )}
      {structuredError && <p className={errorTextCls}>{structuredError}</p>}
      {structuredResult && (
        <div className={jsonViewerCls}>
          <div className={jsonActionRowCls}>
            <button 
              type="button" 
              className={jsonActionButtonCls}
              onClick={onCopy}
              title="Copy to clipboard"
            >
              Copy
            </button>
            <button 
              type="button" 
              className={jsonActionButtonCls}
              onClick={onDownload}
              title="Download as JSON file"
            >
              Download
            </button>
          </div>
          <pre className={`${jsonCodeBlockCls} jsonCodeBlock`}>
            {JSON.stringify(structuredResult, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}

