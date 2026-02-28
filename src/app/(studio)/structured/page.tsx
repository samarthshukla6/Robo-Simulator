"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { StructuredSection } from "@/components/sections/structured-section";
import { ErrorBoundary } from "@/components/error-boundary";
import { useApp } from "@/hooks/useApp";
import { getPageTitle } from "@/lib/page-titles";

export default function StructuredPage() {
  const pathname = usePathname();
  const router = useRouter();
  const { auth, structured, chat } = useApp("structured");

  useEffect(() => {
    document.title = getPageTitle(pathname ?? "/structured");
  }, [pathname]);

  const onSectionChange = (section: string) => {
    router.push(section === "home" ? "/" : `/${section}`);
  };

  return (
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
        activeSection="structured"
        onSectionChange={onSectionChange}
      />
    </ErrorBoundary>
  );
}
