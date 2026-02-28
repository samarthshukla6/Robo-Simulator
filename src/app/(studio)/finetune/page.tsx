"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { FinetuneSection } from "@/components/sections/finetune-section";
import { ErrorBoundary } from "@/components/error-boundary";
import { useApp } from "@/hooks/useApp";
import { getPageTitle } from "@/lib/page-titles";

export default function FinetunePage() {
  const pathname = usePathname();
  const { auth, finetune } = useApp("finetune");

  useEffect(() => {
    document.title = getPageTitle(pathname ?? "/finetune");
  }, [pathname]);

  return (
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
  );
}
