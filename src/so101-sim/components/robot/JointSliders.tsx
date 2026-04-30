"use client";

import { RotateCcw } from "lucide-react";
import { Button } from "@so101/components/ui/button";
import { Slider } from "@so101/components/ui/slider";
import { useRobot } from "@so101/hooks/use-robot";
import { formatFixed, toDeg } from "@so101/lib/utils";

export function JointSliders() {
  const {
    robotConfig,
    jointOverrides,
    setJointOverride,
    resetOverrides,
  } = useRobot();

  const { jointNames, jointLimits } = robotConfig;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-muted-foreground)]">
          Joint movement
        </h3>
        <Button
          variant="ghost"
          size="sm"
          className="h-6 px-2 text-xs"
          onClick={resetOverrides}
        >
          <RotateCcw className="mr-1 h-3 w-3" />
          Reset
        </Button>
      </div>

      <div className="space-y-4">
        {jointNames.map((name, i) => {
          const [min, max] = jointLimits[i] ?? [-Math.PI, Math.PI];
          const value = jointOverrides[i] ?? 0;
          return (
            <div key={name} className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[var(--color-foreground)]">
                  {name}
                </span>
                <span className="font-mono text-xs text-[var(--color-muted-foreground)]">
                  {`${formatFixed(toDeg(value), 1)}°`}
                </span>
              </div>
              <Slider
                min={min}
                max={max}
                step={(max - min) / 200}
                value={[value]}
                onValueChange={([v]) => setJointOverride(i, v)}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
