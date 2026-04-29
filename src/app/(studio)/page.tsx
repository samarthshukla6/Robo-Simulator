"use client";

import dynamic from "next/dynamic";

const SoloSimView = dynamic(
  () => import("@/studio/_components/features/solo-sim/solo-sim-view").then((m) => m.SoloSimView),
  { ssr: false, loading: () => null },
);

export default function HomePage() {
  return <SoloSimView />;
}
