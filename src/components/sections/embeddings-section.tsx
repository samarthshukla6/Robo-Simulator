"use client";

import { SectionToggle } from "../section-toggle";
import { Loader3D } from "../loader-3d";
import { SendIcon, LoadingIcon, CloseIcon } from "../icons";

/* Section shell (shared values: max-width 1200px, margin auto, padding 24px) */
const embeddingsSectionCls = "max-w-[1200px] mx-auto w-full p-6";
const sectionHeaderCls = "flex items-center justify-between mb-6 pb-4 border-b border-border";
const sectionTitleMainCls = "text-28 font-bold tracking-[-0.6px] text-text-primary";

/* Tabs */
const tabContainerCls = "flex gap-2 border-b border-border mb-4";
const tabCls =
  "py-2.5 px-4 border-0 bg-transparent text-text-secondary text-14 font-medium cursor-pointer border-b-2 border-transparent transition-all duration-200 ease font-aspekta hover:text-text-primary hover:bg-panel-strong";
const tabActiveCls = "text-accent border-b-2 border-accent";

const embedModeContentCls = "flex flex-col gap-4";

/* Typography: explicit line-height per plan */
const panelHelperCls = "text-text-secondary leading-[1.5]";

/* Chat input (reuse exact utilities from chat-section migration) */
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
const chatStopButtonCls =
  "w-8 h-8 rounded-8 border border-border bg-transparent text-text-secondary flex items-center justify-center cursor-pointer transition-all duration-200 ease shrink-0 hover:bg-panel-strong hover:text-text-primary";

/* Compare */
const comparisonResultsCls = "mt-4 flex flex-col gap-5";
const resultsTitleCls = "text-15 font-semibold mb-3 text-text-primary";
const similarityMatrixCls = "overflow-x-auto rounded-xl border border-border bg-panel-strong";
const similarityTableCls = "w-full border-collapse text-13";
const similarityTableThTdCls = "py-2.5 px-2.5 text-center border border-border";
const matrixHeaderCls = "font-semibold bg-panel text-text-primary text-12";
const similarityCellCls = "font-mono text-12 transition-all duration-200 ease hover:scale-110 hover:z-[1] hover:relative";
const comparisonListCls = "flex flex-col gap-3";
const comparisonItemCls =
  "flex justify-between items-center p-3 rounded-[10px] border border-border bg-panel-strong gap-3";
const comparisonTextsCls = "flex items-center gap-2 flex-1 flex-wrap";
const comparisonText1Cls = "text-text-primary text-14";
const comparisonVsCls = "text-muted text-12 font-medium";
const comparisonText2Cls = "text-text-primary text-14";
const similarityScoreCls =
  "font-mono text-14 font-semibold py-1 px-3 rounded-md bg-panel border border-border whitespace-nowrap";

/* Search */
const searchSectionCls = "flex flex-col gap-3 p-4 rounded-xl border border-border bg-panel-strong";
const sectionTitleSubCls = "text-16 font-semibold mb-2 text-text-primary";
const searchResultsCls = "mt-4 flex flex-col gap-2.5";
const searchResultItemCls =
  "p-3 rounded-[10px] border border-border bg-panel-strong transition-all duration-200 ease hover:border-accent hover:-translate-y-px";
const searchResultContentCls = "flex justify-between items-center gap-3";
const searchResultTextCls = "flex-1 text-text-primary text-14 leading-[1.5] m-0";

const libraryListCls = "mt-4 flex flex-col gap-2 max-h-[300px] overflow-y-auto";
const libraryItemCls = "flex justify-between items-center py-2.5 px-3 rounded-8 border border-border bg-panel gap-3";
const libraryTextCls = "flex-1 text-text-primary text-13 leading-[1.4]";
const removeButtonCls =
  "w-6 h-6 rounded-full border border-border bg-panel-strong text-text-primary text-18 leading-none cursor-pointer flex items-center justify-center transition-all duration-200 ease font-aspekta p-0 hover:bg-[rgba(239,68,68,0.2)] hover:border-[rgba(239,68,68,0.5)] hover:text-error-text";

const badgeCls =
  "py-2 px-3 rounded-[999px] border border-border text-text-primary text-12 bg-[rgba(34,211,238,0.15)]";

/* Visualization */
const visualizationResultsCls = "mt-4 flex flex-col gap-6";
const heatmapContainerCls = "flex gap-4 overflow-x-auto";
const heatmapCls = "flex flex-col gap-0.5 min-w-fit";
const heatmapRowCls = "flex gap-0.5";
const heatmapCellCls =
  "w-[60px] h-[60px] flex items-center justify-center rounded-md border border-border cursor-pointer transition-all duration-200 ease relative hover:scale-110 hover:z-[1] hover:shadow-[0_4px_12px_rgba(0,0,0,0.3)]";
const heatmapValueCls = "text-11 font-semibold text-text-primary font-mono";
const heatmapLabelsCls = "flex flex-col gap-0.5 min-w-[200px]";
const heatmapLabelCls =
  "h-[60px] flex items-center gap-2 p-2 rounded-md border border-border bg-panel-strong";
const heatmapLabelNumCls =
  "w-6 h-6 rounded-full bg-accent text-text-primary flex items-center justify-center text-11 font-semibold shrink-0";
const heatmapLabelTextCls =
  "flex-1 text-12 text-text-secondary overflow-hidden text-ellipsis whitespace-nowrap";

const vectorPreviewCls = "flex flex-col gap-5";
const vectorContainerCls = "p-4 rounded-xl border border-border bg-panel-strong";
const vectorLabelCls = "text-13 font-medium mb-3 text-text-primary";
const vectorBarsCls = "flex items-end gap-1 h-[120px] p-2 rounded-8 bg-panel";
const vectorBarCls = "flex-1 min-w-[8px] rounded-[2px] transition-all duration-200 ease cursor-pointer hover:opacity-80 hover:scale-y-110";

interface EmbeddingsSectionProps {
  embedMode: "compare" | "search" | "visualize";
  onEmbedModeChange: (mode: "compare" | "search" | "visualize") => void;
  embedText: string;
  onEmbedTextChange: (value: string) => void;
  onRunEmbeddings: () => void;
  onAddToLibrary: () => void;
  onRunSearch: () => void;
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  onRemoveFromLibrary: (id: string) => void;
  onExportEmbeddings: () => void;
  embedLoading: boolean;
  embedTexts: string[];
  allEmbeddings: number[][];
  comparisonResults: number[][] | null;
  storedTexts: Array<{ id: string; text: string; embedding: number[]; timestamp: number }>;
  searchResults: Array<{ text: string; similarity: number; id: string }>;
  isFeatureDisabled: boolean;
  activeSection: string;
  onSectionChange: (section: string) => void;
}

export function EmbeddingsSection({
  embedMode,
  onEmbedModeChange,
  embedText,
  onEmbedTextChange,
  onRunEmbeddings,
  onAddToLibrary,
  onRunSearch,
  searchQuery,
  onSearchQueryChange,
  onRemoveFromLibrary,
  onExportEmbeddings,
  embedLoading,
  embedTexts,
  allEmbeddings,
  comparisonResults,
  storedTexts,
  searchResults,
  isFeatureDisabled,
  activeSection,
  onSectionChange,
}: EmbeddingsSectionProps) {
  return (
    <div className={embeddingsSectionCls}>
      <div className={sectionHeaderCls}>
        <h2 className={sectionTitleMainCls}>Embeddings</h2>
      </div>
      {/* Tab Navigation */}
      <div className={tabContainerCls}>
        <button
          type="button"
          className={`${tabCls} ${embedMode === "compare" ? tabActiveCls : ""}`}
          onClick={() => onEmbedModeChange("compare")}
        >
          Embed & Compare
        </button>
        <button
          type="button"
          className={`${tabCls} ${embedMode === "visualize" ? tabActiveCls : ""}`}
          onClick={() => onEmbedModeChange("visualize")}
        >
          Visualization
        </button>
        <button
          type="button"
          className={`${tabCls} ${embedMode === "search" ? tabActiveCls : ""}`}
          onClick={() => onEmbedModeChange("search")}
        >
          Semantic Search
        </button>
      </div>

      {/* Mode 1: Embed & Compare */}
      {embedMode === "compare" && (
        <div className={embedModeContentCls}>
          <p className={panelHelperCls}>
            Enter multiple texts (one per line) to generate embeddings and compare their similarity. 
            Similarity scores range from -1 (opposite) to 1 (identical).
          </p>
          <div className={chatInputContainerCls}>
            <div className={chatInputWrapperCls}>
              <div className={chatInputInnerCls}>
                <textarea
                  className={chatInputCls}
                  value={embedText}
                  onChange={(e) => onEmbedTextChange(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey && !isFeatureDisabled && !embedLoading) {
                      e.preventDefault();
                      onRunEmbeddings();
                    }
                  }}
                  disabled={isFeatureDisabled}
                  placeholder={isFeatureDisabled ? "Please login to continue..." : "Enter multiple texts (one per line) or press Enter to execute"}
                  rows={5}
                />
                <div className={chatInputBottomBarCls}>
                  <div className={chatInputLeftActionsCls}>
                    <SectionToggle activeSection={activeSection} onSectionChange={onSectionChange} />
                  </div>
                  <div className={chatInputRightActionsCls}>
                    <button 
                      type="button" 
                      className={chatSendButtonCls} 
                      onClick={onRunEmbeddings} 
                      disabled={isFeatureDisabled || embedLoading}
                      title="Compare embeddings"
                    >
                      {embedLoading ? (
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
          
          {embedLoading && (
            <Loader3D message="creating similarity matrix..." />
          )}
          
          {comparisonResults && comparisonResults.length > 0 && (
            <div className={comparisonResultsCls}>
              <h4 className={resultsTitleCls}>Similarity Matrix</h4>
              <div className={similarityMatrixCls}>
                <table className={similarityTableCls}>
                  <thead>
                    <tr>
                      <th className={`${similarityTableThTdCls} ${matrixHeaderCls}`}></th>
                      {embedTexts.map((_, i) => (
                        <th key={i} className={`${similarityTableThTdCls} ${matrixHeaderCls}`}>Text {i + 1}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {comparisonResults.map((row, i) => (
                      <tr key={i}>
                        <td className={`${similarityTableThTdCls} ${matrixHeaderCls}`}>Text {i + 1}</td>
                        {row.map((similarity, j) => (
                          <td 
                            key={j} 
                            className={`${similarityTableThTdCls} ${similarityCellCls}`}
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
              <div className={comparisonListCls}>
                <h4 className={resultsTitleCls}>Pairwise Comparisons</h4>
                {comparisonResults.map((row, i) => 
                  row.map((similarity, j) => {
                    if (i >= j) return null;
                    return (
                      <div key={`${i}-${j}`} className={comparisonItemCls}>
                        <div className={comparisonTextsCls}>
                          <span className={comparisonText1Cls}>&quot;{embedTexts[i]}&quot;</span>
                          <span className={comparisonVsCls}>vs</span>
                          <span className={comparisonText2Cls}>&quot;{embedTexts[j]}&quot;</span>
                        </div>
                        <span 
                          className={similarityScoreCls}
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
        <div className={embedModeContentCls}>
          <div className={searchSectionCls}>
            <h4 className={sectionTitleSubCls}>Add to Library</h4>
            <p className={panelHelperCls}>
              Add texts to your searchable library. Each line will be stored with its embedding.
            </p>
            <div className={chatInputContainerCls}>
              <div className={chatInputWrapperCls}>
                <div className={chatInputInnerCls}>
                  <textarea
                    className={chatInputCls}
                    value={embedText}
                    onChange={(e) => onEmbedTextChange(e.target.value)}
                    disabled={isFeatureDisabled}
                    placeholder="Python tutorial\nJavaScript guide\nReact documentation"
                    rows={3}
                  />
                  <div className={chatInputBottomBarCls}>
                    <div className={chatInputLeftActionsCls}>
                    </div>
                    <div className={chatInputRightActionsCls}>
                      <span className={badgeCls + " text-[11px] py-1 px-2"}>{storedTexts.length} items</span>
                      <button 
                        type="button" 
                        className={chatSendButtonCls} 
                        onClick={onAddToLibrary} 
                        disabled={isFeatureDisabled || embedLoading}
                        title="Add to Library"
                      >
                        {embedLoading ? (
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="12" cy="12" r="10" />
                            <path d="M12 6v6l4 2" />
                          </svg>
                        ) : (
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <line x1="22" y1="2" x2="11" y2="13" />
                            <polygon points="22 2 15 22 11 13 2 9 22 2" />
                          </svg>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className={searchSectionCls}>
            <h4 className={sectionTitleSubCls}>Search Library</h4>
            <p className={panelHelperCls}>
              Enter a query to find the most similar texts in your library.
            </p>
            <div className={chatInputContainerCls}>
              <div className={chatInputWrapperCls}>
                <div className={chatInputInnerCls}>
                  <textarea
                    className={chatInputCls}
                    value={searchQuery}
                    onChange={(e) => onSearchQueryChange(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && onRunSearch()}
                    disabled={isFeatureDisabled || storedTexts.length === 0}
                    placeholder={storedTexts.length === 0 ? "Add texts to library first..." : "learn programming"}
                    rows={1}
                  />
                  <div className={chatInputBottomBarCls}>
                    <div className={chatInputLeftActionsCls}>
                    </div>
                    <div className={chatInputRightActionsCls}>
                      <button 
                        type="button" 
                        className={chatSendButtonCls} 
                        onClick={onRunSearch} 
                        disabled={isFeatureDisabled || storedTexts.length === 0 || embedLoading}
                        title="Search"
                      >
                        {embedLoading ? (
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="12" cy="12" r="10" />
                            <path d="M12 6v6l4 2" />
                          </svg>
                        ) : (
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <line x1="22" y1="2" x2="11" y2="13" />
                            <polygon points="22 2 15 22 11 13 2 9 22 2" />
                          </svg>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {embedLoading && (
              <Loader3D message="creating similarity matrix..." />
            )}
            
            {searchResults.length > 0 && (
              <div className={searchResultsCls}>
                <h4 className={resultsTitleCls}>Top Matches</h4>
                {searchResults.map((result) => (
                  <div key={result.id} className={searchResultItemCls}>
                    <div className={searchResultContentCls}>
                      <p className={searchResultTextCls}>{result.text}</p>
                      <span 
                        className={similarityScoreCls}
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
              <div className={libraryListCls}>
                <h4 className={resultsTitleCls}>Library ({storedTexts.length} items)</h4>
                {storedTexts.map((item) => (
                  <div key={item.id} className={libraryItemCls}>
                    <span className={libraryTextCls}>{item.text}</span>
                    <button
                      type="button"
                      className={removeButtonCls}
                      onClick={() => onRemoveFromLibrary(item.id)}
                      disabled={isFeatureDisabled}
                    >
                      <CloseIcon size={16} />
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
        <div className={embedModeContentCls}>
          <p className={panelHelperCls}>
            Enter multiple texts to visualize their embeddings and similarity relationships.
          </p>
          <div className={chatInputContainerCls}>
            <div className={chatInputWrapperCls}>
              <div className={chatInputInnerCls}>
                <textarea
                  className={chatInputCls}
                  value={embedText}
                  onChange={(e) => onEmbedTextChange(e.target.value)}
                  disabled={isFeatureDisabled}
                  placeholder="Machine learning\nArtificial intelligence\nDeep learning\nNeural networks"
                  rows={4}
                />
                <div className={chatInputBottomBarCls}>
                  <div className={chatInputLeftActionsCls}>
                  </div>
                  <div className={chatInputRightActionsCls}>
                    {allEmbeddings.length > 0 && (
                      <button 
                        type="button" 
                        className={chatStopButtonCls} 
                        onClick={onExportEmbeddings}
                        title="Export JSON"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                          <polyline points="7 10 12 15 17 10" />
                          <line x1="12" y1="15" x2="12" y2="3" />
                        </svg>
                      </button>
                    )}
                    <button 
                      type="button" 
                      className={chatSendButtonCls} 
                      onClick={onRunEmbeddings} 
                      disabled={isFeatureDisabled || embedLoading}
                      title="Visualize"
                    >
                      {embedLoading ? (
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

          {embedLoading && (
            <Loader3D message="creating similarity matrix..." />
          )}

          {comparisonResults && comparisonResults.length > 0 && (
            <div className={visualizationResultsCls}>
              <h4 className={resultsTitleCls}>Similarity Heatmap</h4>
              <div className={heatmapContainerCls}>
                <div className={heatmapCls}>
                  {comparisonResults.map((row, i) => (
                    <div key={i} className={heatmapRowCls}>
                      {row.map((similarity, j) => (
                        <div
                          key={j}
                          className={heatmapCellCls}
                          style={{
                            backgroundColor: similarity > 0.7 
                              ? `rgba(34, 211, 238, ${similarity * 0.6})` 
                              : similarity > 0.4 
                              ? `rgba(124, 58, 237, ${similarity * 0.5})`
                              : `rgba(113, 130, 166, ${Math.max(0, similarity) * 0.3})`,
                          }}
                          title={`Text ${i + 1} vs Text ${j + 1}: ${similarity.toFixed(3)}`}
                        >
                          <span className={heatmapValueCls}>{similarity.toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
                <div className={heatmapLabelsCls}>
                  {embedTexts.map((text, i) => (
                    <div key={i} className={heatmapLabelCls}>
                      <span className={heatmapLabelNumCls}>{i + 1}</span>
                      <span className={heatmapLabelTextCls} title={text}>
                        {text.length > 30 ? text.substring(0, 30) + "..." : text}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {allEmbeddings.length > 0 && (
                <div className={vectorPreviewCls}>
                  <h4 className={resultsTitleCls}>Vector Preview (First 16 dimensions)</h4>
                  {allEmbeddings.map((embedding, idx) => (
                    <div key={idx} className={vectorContainerCls}>
                      <div className={vectorLabelCls}>Text {idx + 1}: &quot;{embedTexts[idx]}&quot;</div>
                      <div className={vectorBarsCls}>
                        {embedding.slice(0, 16).map((value, dimIdx) => (
                          <div
                            key={dimIdx}
                            className={vectorBarCls}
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
    </div>
  );
}

