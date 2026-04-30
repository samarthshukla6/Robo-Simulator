"use client";

import { RotateCcw } from "lucide-react";
import { Button } from "@so101/components/ui/button";
import { Slider } from "@so101/components/ui/slider";
import { useSimStore } from "@so101/store/sim-store";
import { formatFixed } from "@so101/lib/utils";

export function SimControls() {
  const speed = useSimStore((s) => s.speedMultiplier);
  const simTime = useSimStore((s) => s.simTime);
  const setSpeed = useSimStore((s) => s.setSpeedMultiplier);
  const reset = useSimStore((s) => s.reset);

  return (
    <div className="space-y-3">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-muted-foreground)]">
        Simulation
      </h3>

      <Button
        variant="ghost"
        size="sm"
        onClick={reset}
        title="Reset simulation"
        className="w-full"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        Reset Simulation
      </Button>

      {/* Speed */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-xs text-[var(--color-muted-foreground)]">
            Speed
          </span>
          <span className="font-mono text-xs text-[var(--color-foreground)]">
            {speed.toFixed(1)}×
          </span>
        </div>
        <Slider
          min={0.1}
          max={4}
          step={0.1}
          value={[speed]}
          onValueChange={([v]) => setSpeed(v)}
        />
      </div>

      {/* Sim time */}
      <p className="font-mono text-xs text-[var(--color-muted-foreground)]">
        t = {formatFixed(simTime, 2)} s
      </p>
    </div>
  );
}
