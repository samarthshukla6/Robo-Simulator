/**
 * Built-in motion clips: generated in-app, static JSON under /public/motion/demos,
 * or sinusoid (no file).
 */
export type GeneratedBuiltinId = "calibration" | "elephantTrumpet" | "elbowVibe" | "robotHiWave";

export type BuiltinDemoEntry =
  | {
      id: string;
      name: string;
      description: string;
      kind: "url";
      path: string;
    }
  | {
      id: string;
      name: string;
      description: string;
      kind: "sinusoid";
    }
  | {
      id: string;
      name: string;
      description: string;
      kind: "generated";
      generator: GeneratedBuiltinId;
    };

export const BUILTIN_MOTION_DEMOS: BuiltinDemoEntry[] = [
  {
    id: "calibration",
    name: "Calibration",
    description: "Base→tip: each joint to limit min, then max, one at a time",
    kind: "generated",
    generator: "calibration",
  },
  {
    id: "elephant-trumpet",
    name: "Elephant trumpet",
    description: "Slow trunk-up arc with a proud forward curve",
    kind: "generated",
    generator: "elephantTrumpet",
  },
  {
    id: "elbow-vibe",
    name: "Elbow vibe",
    description: "Rhythmic elbow flex — like a hand vibing to a beat",
    kind: "generated",
    generator: "elbowVibe",
  },
  {
    id: "robot-hi",
    name: "Robot Hi",
    description: "Wave with the arm raised and the wrist tipped up",
    kind: "generated",
    generator: "robotHiWave",
  },
  {
    id: "full-range-sweep",
    name: "Full Range Sweep",
    description: "Slow coordinated motion across joint limits",
    kind: "url",
    path: "/motion/demos/full-range-sweep.json",
  },
  {
    id: "sinusoid",
    name: "Sinusoid",
    description: "All joints sine wave — good physics smoke test",
    kind: "sinusoid",
  },
];

export function getBuiltinDemo(id: string): BuiltinDemoEntry | undefined {
  return BUILTIN_MOTION_DEMOS.find((d) => d.id === id);
}
