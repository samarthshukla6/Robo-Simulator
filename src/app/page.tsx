"use client";

import { useEffect } from "react";
import { Notification } from "@/components/notification";
import { AuthLoginTrigger } from "@/components/auth-login-trigger";
import { Header } from "@/components/header/header";
import { Welcome } from "@/components/hero/welcome";
import { ChatSection } from "@/components/sections/chat-section";
import { VisionSection } from "@/components/sections/vision-section";
import { StructuredSection } from "@/components/sections/structured-section";
import { EmbeddingsSection } from "@/components/sections/embeddings-section";
import { FinetuneSection } from "@/components/sections/finetune-section";
import { ErrorBoundary } from "@/components/error-boundary";
import { useApp } from "@/hooks/useApp";

const SECTION_TITLES: Record<string, string> = {
  home: "Solo Studio - Physical AI Playground",
  chat: "Chat | Solo Studio",
  vision: "Vision | Solo Studio",
  structured: "Structured JSON | Solo Studio",
  embeddings: "Embeddings | Solo Studio",
  finetune: "Fine Tune | Solo Studio",
};

export default function Home() {
  const {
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
  } = useApp();

  const handleResetChat = () => {
    chat.resetChat();
    vision.setVisionImage(null);
  };

  const handleStop = () => {
    chat.stop();
  };

  const handleHomeSend = () => {
    chat.sendChat();
  };

  // Set browser tab title by section
  useEffect(() => {
    const title = SECTION_TITLES[activeSection] ?? "Solo Studio";
    document.title = title;
  }, [activeSection]);

  // Sync theme to html and body so portaled dropdowns get [.theme-light_&] and first-paint script stays in sync
  useEffect(() => {
    document.documentElement.classList.toggle("theme-light", theme === "light");
    document.documentElement.classList.toggle("theme-dark", theme === "dark");
    document.body.classList.toggle("theme-light", theme === "light");
    document.body.classList.toggle("theme-dark", theme === "dark");
  }, [theme]);

  // Scroll to top when switching to home section to maintain consistent position
  useEffect(() => {
    if (activeSection === "home" && chat.messages.length === 0) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [activeSection, chat.messages.length]);

  // Show hero section only when on home and no messages (and not pending)
  const showHero = activeSection === "home" && chat.messages.length === 0 && !chat.pending;
  // Show chat section when on home with messages
  const showChat = activeSection === "home" && chat.messages.length > 0;

  const pageBgClass =
    theme === "light"
      ? "bg-[radial-gradient(circle_at_10%_20%,rgba(124,58,237,0.12),transparent_30%),radial-gradient(circle_at_80%_0%,rgba(34,211,238,0.12),transparent_32%),linear-gradient(145deg,#f6f8ff_0%,#e9edff_40%,#f6f8ff_100%)]"
      : "bg-[radial-gradient(circle_at_10%_20%,rgba(124,58,237,0.2),transparent_30%),radial-gradient(circle_at_80%_0%,rgba(34,211,238,0.18),transparent_32%),linear-gradient(145deg,#05080f_0%,#0a1223_40%,#05080f_100%)]";
  return (
    <div className={`page ${theme} ${theme === "light" ? "theme-light" : "theme-dark"} min-h-screen text-text-primary font-aspekta p-0 transition-[background_0.3s_ease,color_0.3s_ease] ${pageBgClass}`}>
      {auth.showOnboardingNotification && (
        <Notification
          message="Check the link on email to complete onboarding to access all features"
          onClose={() => auth.setShowOnboardingNotification(false)}
          type="info"
        />
      )}
      {auth.showQueryLimitNotification && (
        <Notification
          message={
            <>
              You&apos;ve reached the limit of 10 queries. Please{" "}
              <AuthLoginTrigger style={{ textDecoration: "underline", fontWeight: 600 }}>
                log in
              </AuthLoginTrigger>{" "}
              to access more features.
            </>
          }
          onClose={() => auth.setShowQueryLimitNotification(false)}
          type="warning"
        />
      )}
      <Header
        theme={theme}
        onThemeChange={setTheme}
        activeSection={activeSection}
        onSectionChange={setActiveSection}
        onLogoClick={() => {
          handleResetChat();
          setActiveSection("home");
        }}
      />
      <div className="flex relative items-stretch min-h-[calc(100vh-80px)] max-lg:min-h-[calc(100vh-100px)]">
        <main className="flex-1 p-6 w-full max-w-full min-h-0 relative flex flex-col items-stretch justify-start overflow-x-hidden gap-4.5 max-lg:p-4">
          {showHero && (
            <Welcome 
              onNavigateToSection={setActiveSection}
              input={chat.input}
              onInputChange={chat.setInput}
              onSend={handleHomeSend}
              pending={chat.pending}
              isFeatureDisabled={auth.isFeatureDisabled}
              modelId={model.modelId}
              onModelChange={model.setModelId}
              activeSection={activeSection}
              onStop={handleStop}
            />
          )}

          {showChat && (
            <ErrorBoundary>
              <ChatSection
                messages={chat.messages}
                input={chat.input}
                onInputChange={chat.setInput}
                onSend={() => chat.sendChat()}
                pending={chat.pending}
                isProcessing={chat.isProcessing}
                processingText={chat.processingText}
                onReset={handleResetChat}
                onStop={handleStop}
                chatFeedRef={chat.chatFeedRef}
                isFeatureDisabled={auth.isFeatureDisabled}
                modelId={model.modelId}
                onModelChange={model.setModelId}
                activeSection={activeSection}
                onSectionChange={setActiveSection}
                modelLoading={model.modelLoading}
                modelProgress={model.modelProgress}
              />
            </ErrorBoundary>
          )}

          {activeSection === "vision" && (
            <ErrorBoundary>
              <VisionSection
                messages={chat.messages}
                input={chat.input}
                onInputChange={chat.setInput}
                onSend={() => chat.sendChat()}
                pending={chat.pending}
                isProcessing={chat.isProcessing}
                processingText={chat.processingText}
                onReset={handleResetChat}
                onStop={handleStop}
                visionImage={vision.visionImage}
                onVisionFileChange={vision.handleVisionFile}
                chatFeedRef={chat.chatFeedRef}
                isFeatureDisabled={auth.isFeatureDisabled}
                modelId={model.modelId}
                onModelChange={model.setModelId}
                activeSection={activeSection}
                onSectionChange={setActiveSection}
                modelLoading={model.modelLoading}
                modelProgress={model.modelProgress}
              />
            </ErrorBoundary>
          )}

          {activeSection === "structured" && (
            <ErrorBoundary>
              <StructuredSection
                structuredPrompt={structured.structuredPrompt}
                onStructuredPromptChange={structured.setStructuredPrompt}
                onRunStructured={structured.runStructured}
                structuredResult={structured.structuredResult}
                structuredError={structured.structuredError}
                structuredLoading={structured.structuredLoading}
                isProcessing={chat.isProcessing}
                onCopy={structured.copyStructuredJSON}
                onDownload={structured.downloadStructuredJSON}
                copySuccess={structured.copySuccess}
                isFeatureDisabled={auth.isFeatureDisabled}
                activeSection={activeSection}
                onSectionChange={setActiveSection}
              />
            </ErrorBoundary>
          )}

          {activeSection === "embeddings" && (
            <ErrorBoundary>
              <EmbeddingsSection
                embedMode={embeddings.embedMode}
                onEmbedModeChange={embeddings.setEmbedMode}
                embedText={embeddings.embedText}
                onEmbedTextChange={embeddings.setEmbedText}
                onRunEmbeddings={embeddings.runEmbeddings}
                onAddToLibrary={embeddings.addToLibrary}
                onRunSearch={embeddings.runSearch}
                searchQuery={embeddings.searchQuery}
                onSearchQueryChange={embeddings.setSearchQuery}
                onRemoveFromLibrary={embeddings.removeFromLibrary}
                onExportEmbeddings={embeddings.exportEmbeddings}
                embedLoading={embeddings.embedLoading}
                embedTexts={embeddings.embedTexts}
                allEmbeddings={embeddings.allEmbeddings}
                comparisonResults={embeddings.comparisonResults}
                storedTexts={embeddings.storedTexts}
                searchResults={embeddings.searchResults}
                isFeatureDisabled={auth.isFeatureDisabled}
                activeSection={activeSection}
                onSectionChange={setActiveSection}
              />
            </ErrorBoundary>
          )}

          {activeSection === "finetune" && (
            <ErrorBoundary>
              <FinetuneSection
                formData={finetune.formData}
                updateField={finetune.updateField}
                loading={finetune.loading}
                error={finetune.error}
                evaluateResponse={finetune.evaluateResponse}
                evaluateFinetune={finetune.evaluateFinetune}
                resetForm={finetune.resetForm}
                selectedOrgPlan={finetune.selectedOrgPlan}
                hasAnyOrgWithPlan={finetune.hasAnyOrgWithPlan}
                profileLoading={finetune.profileLoading}
                allowVLA={finetune.allowVLA}
                organizationId={finetune.organizationId}
                organizations={finetune.organizations}
                getPlanLimits={finetune.getPlanLimits}
                llmBaseModels={finetune.llmBaseModels}
                vlaPolicyTypes={finetune.vlaPolicyTypes}
                libraries={finetune.libraries}
                fetchProfile={finetune.fetchProfile}
                isFeatureDisabled={auth.isFeatureDisabled}
                isLoggedIn={!!auth.user}
              />
            </ErrorBoundary>
          )}

        </main>
      </div>
    </div>
  );
}
