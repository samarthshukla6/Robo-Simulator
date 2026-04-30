"use client";

import { memo, useEffect } from "react";
import { usePathname } from "next/navigation";
import { SimulatorStage } from "@so101/components/simulator/SimulatorStage";
import { Sidebar as SimToolsSidebar } from "@so101/components/layout/Sidebar";
import { getPageTitle } from "@/lib/page-titles";
import "../../../so101-sim-theme.css";

function SoloSimViewInner() {
  const pathname = usePathname();

  useEffect(() => {
    document.title = getPageTitle(pathname ?? "/");
  }, [pathname]);

  return (
    <div
      data-so101-sim-root
      className="flex h-full min-h-0 min-w-0 flex-1 flex-row overflow-hidden bg-[var(--color-background)] text-[var(--color-foreground)]"
    >
      <SimulatorStage />
      <SimToolsSidebar />
    </div>
  );
}

export const SoloSimView = memo(SoloSimViewInner);
