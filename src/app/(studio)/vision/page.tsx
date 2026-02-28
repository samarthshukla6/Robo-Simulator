"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { VisionSection } from "@/components/sections/vision-section";
import { ErrorBoundary } from "@/components/error-boundary";
import { useApp } from "@/hooks/useApp";
import { getPageTitle } from "@/lib/page-titles";

export default function VisionPage() {
  const pathname = usePathname();
  const router = useRouter();
  const { auth, model, vision, chat } = useApp("vision");

  useEffect(() => {
    document.title = getPageTitle(pathname ?? "/vision");
  }, [pathname]);

  const onSectionChange = (section: string) => {
    router.push(section === "home" ? "/" : `/${section}`);
  };

  const handleResetChat = () => {
    chat.resetChat();
    vision.setVisionImage(null);
  };

  return (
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
        onStop={chat.stop}
        visionImage={vision.visionImage}
        onVisionFileChange={vision.handleVisionFile}
        chatFeedRef={chat.chatFeedRef}
        isFeatureDisabled={auth.isFeatureDisabled}
        modelId={model.modelId}
        onModelChange={model.setModelId}
        activeSection="vision"
        onSectionChange={onSectionChange}
        modelLoading={model.modelLoading}
        modelProgress={model.modelProgress}
      />
    </ErrorBoundary>
  );
}
