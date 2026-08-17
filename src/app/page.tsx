"use client";

import dynamic from "next/dynamic";
import { Header } from "@so101/components/layout/Header";
import { Sidebar as SimToolsSidebar } from "@so101/components/layout/Sidebar";
import "./sim-theme.css";

const SimulatorStage = dynamic(
  () => import("@so101/components/simulator/SimulatorStage").then((m) => m.SimulatorStage),
  { ssr: false, loading: () => null },
);

export default function HomePage() {
  return (
    <div
      data-so101-sim-root
      className="flex h-screen min-h-0 min-w-0 flex-col overflow-hidden bg-[var(--color-background)] text-[var(--color-foreground)]"
    >
      <Header />
      <div className="flex min-h-0 min-w-0 flex-1 flex-row overflow-hidden">
        <SimulatorStage />
        <SimToolsSidebar />
      </div>
    </div>
  );
}
