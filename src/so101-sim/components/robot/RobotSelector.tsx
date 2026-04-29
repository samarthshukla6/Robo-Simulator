"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@so101/components/ui/select";
import { useRobot } from "@so101/hooks/use-robot";

export function RobotSelector() {
  const { robotId, allRobots, setRobot } = useRobot();

  return (
    <div className="space-y-2">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-muted-foreground)]">
        Robot
      </h3>
      <Select value={robotId} onValueChange={setRobot}>
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Select robot" />
        </SelectTrigger>
        <SelectContent>
          {allRobots.map((robot) => (
            <SelectItem key={robot.id} value={robot.id}>
              {robot.displayName}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {allRobots.find((r) => r.id === robotId)?.description && (
        <p className="text-xs text-[var(--color-muted-foreground)]">
          {allRobots.find((r) => r.id === robotId)?.description}
        </p>
      )}
    </div>
  );
}
