"use client";

import dynamic from "next/dynamic";
import { LoadingOverlay } from "./LoadingOverlay";
import { BuiltinDemoBubbles } from "./BuiltinDemoBubbles";
import { ReplayDock } from "@so101/components/replay/ReplayDock";

const SimulatorCanvas = dynamic(() => import("./SimulatorCanvas").then((m) => m.SimulatorCanvas), {
  ssr: false,
  loading: () => <LoadingOverlay message="Initializing MuJoCo WASM…" />,
});

export function SimulatorStage() {
  return (
    <div className="relative min-h-0 min-w-0 flex-1">
      <SimulatorCanvas />
      <BuiltinDemoBubbles />
      <ReplayDock />
    </div>
  );
}
