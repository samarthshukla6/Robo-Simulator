"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { EmbeddingsSection } from "@/components/sections/embeddings-section";
import { ErrorBoundary } from "@/components/error-boundary";
import { useApp } from "@/hooks/useApp";
import { getPageTitle } from "@/lib/page-titles";

export default function EmbeddingsPage() {
  const pathname = usePathname();
  const router = useRouter();
  const { auth, embeddings } = useApp("embeddings");

  useEffect(() => {
    document.title = getPageTitle(pathname ?? "/embeddings");
  }, [pathname]);

  const onSectionChange = (section: string) => {
    router.push(section === "home" ? "/" : `/${section}`);
  };

  return (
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
        activeSection="embeddings"
        onSectionChange={onSectionChange}
      />
    </ErrorBoundary>
  );
}
