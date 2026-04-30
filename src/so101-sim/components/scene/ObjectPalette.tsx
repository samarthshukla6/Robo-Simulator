"use client";

import { Box, Circle, Cylinder, PenLine, Trash2 } from "lucide-react";
import { Button } from "@so101/components/ui/button";
import { useObjectStore } from "@so101/store/object-store";
import type { SceneObjectType } from "@so101/types/object";

const ELEMENTS: { type: SceneObjectType; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { type: "cuboid", label: "Cuboid", icon: Box },
  { type: "cylinder", label: "Cylinder", icon: Cylinder },
  { type: "pen", label: "Pen", icon: PenLine },
  { type: "penholder", label: "Pen Holder", icon: Box },
  { type: "ball", label: "Ball", icon: Circle },
];

export function ObjectPalette() {
  const spawnObject = useObjectStore((s) => s.spawnObject);
  const clearObjects = useObjectStore((s) => s.clearObjects);
  const count = useObjectStore((s) => s.objects.length);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-muted-foreground)]">
          Elements
        </h3>
        {count > 0 && (
          <Button variant="ghost" size="sm" className="h-6 px-2 text-xs" onClick={clearObjects}>
            <Trash2 className="mr-1 h-3 w-3" />
            Clear
          </Button>
        )}
      </div>
      <div className="grid grid-cols-2 gap-2">
        {ELEMENTS.map(({ type, label, icon: Icon }) => (
          <Button
            key={type}
            variant="outline"
            size="sm"
            className="justify-start text-xs"
            onClick={() => spawnObject(type)}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </Button>
        ))}
      </div>
      <p className="text-[10px] text-[var(--color-muted-foreground)]">
        Click any element to spawn near the robot. Spawn repeatedly for multiple instances.
      </p>
    </div>
  );
}
