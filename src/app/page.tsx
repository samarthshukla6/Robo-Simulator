"use client";

import React from "react";
import { Notification } from "@/components/notification";
import { Header } from "@/components/header/header";
import { GuideSection } from "@/components/sections/guide-section";
import { ChatSection } from "@/components/sections/chat-section";
import { VisionSection } from "@/components/sections/vision-section";
import { StructuredSection } from "@/components/sections/structured-section";
import { EmbeddingsSection } from "@/components/sections/embeddings-section";
import { useApp } from "@/hooks/useApp";
import styles from "./page.module.css";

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
    handleQuickPrompt,
  } = useApp();

  const handleResetChat = () => {
    chat.resetChat();
    vision.setVisionImage(null);
  };

  const handleStop = () => {
    chat.stop();
  };

  return (
    <div className={`${styles.page} ${styles[theme]}`}>
      {auth.showOnboardingNotification && (
        <Notification
          message="Check the link on email to complete onboarding to access all features"
          onClose={() => auth.setShowOnboardingNotification(false)}
          type="info"
        />
      )}
      <Header
        theme={theme}
        onThemeChange={setTheme}
        activeSection={activeSection}
        onSectionChange={setActiveSection}
      />
      <div className={styles.mainContainer}>
        <main className={styles.content}>
          {activeSection === "guide" && (
            <GuideSection onNavigateToSection={setActiveSection} />
          )}

          {activeSection === "chat" && (
            <ChatSection
              messages={chat.messages}
              input={chat.input}
              onInputChange={chat.setInput}
              onSend={() => chat.sendChat()}
              onQuickPrompt={handleQuickPrompt}
              pending={chat.pending}
              isProcessing={chat.isProcessing}
              processingText={chat.processingText}
              onReset={handleResetChat}
              onStop={handleStop}
              chatFeedRef={chat.chatFeedRef}
              isFeatureDisabled={auth.isFeatureDisabled}
              modelId={model.modelId}
              onModelChange={model.setModelId}
              selectedPreset={model.selectedPreset}
              activeSection={activeSection}
              onSectionChange={setActiveSection}
              modelLoading={model.modelLoading}
              modelProgress={model.modelProgress}
            />
          )}

          {activeSection === "vision" && (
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
              selectedPreset={model.selectedPreset}
              activeSection={activeSection}
              onSectionChange={setActiveSection}
              modelLoading={model.modelLoading}
              modelProgress={model.modelProgress}
            />
          )}

          {activeSection === "structured" && (
            <StructuredSection
              structuredPrompt={structured.structuredPrompt}
              onStructuredPromptChange={structured.setStructuredPrompt}
              onRunStructured={structured.runStructured}
              structuredResult={structured.structuredResult}
              structuredError={structured.structuredError}
              structuredLoading={structured.structuredLoading}
              isProcessing={chat.isProcessing}
              selectedPreset={model.selectedPreset}
              onCopy={structured.copyStructuredJSON}
              onDownload={structured.downloadStructuredJSON}
              copySuccess={structured.copySuccess}
              isFeatureDisabled={auth.isFeatureDisabled}
              activeSection={activeSection}
              onSectionChange={setActiveSection}
            />
          )}

          {activeSection === "embeddings" && (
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
          )}

        </main>
      </div>
    </div>
  );
}
