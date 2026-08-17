"use client";

import dynamic from "next/dynamic";

const SimView = dynamic(
  () => import("@/studio/_components/features/sim/sim-view").then((m) => m.SimView),
  { ssr: false, loading: () => null },
);

export default function HomePage() {
  return <SimView />;
}
