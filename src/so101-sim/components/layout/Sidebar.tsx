"use client";

import { Separator } from "@so101/components/ui/separator";
import { RobotSelector } from "@so101/components/robot/RobotSelector";
import { JointSliders } from "@so101/components/robot/JointSliders";
import { SimControls } from "@so101/components/simulator/SimControls";
import { ObjectPalette } from "@so101/components/scene/ObjectPalette";

export function Sidebar() {
  return (
    <aside className="flex h-full w-72 shrink-0 flex-col overflow-y-auto border-l border-[var(--color-border)] bg-[var(--color-surface-1)]">
      <section className="px-4 py-4">
        <RobotSelector />
      </section>

      <Separator />

      <section className="px-4 py-4">
        <SimControls />
      </section>

      <Separator />

      <section className="px-4 py-4">
        <JointSliders />
      </section>

      <Separator />

      <section className="px-4 py-4">
        <ObjectPalette />
      </section>
    </aside>
  );
}
