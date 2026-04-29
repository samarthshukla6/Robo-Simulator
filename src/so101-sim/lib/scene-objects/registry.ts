import type { SceneObject, SceneObjectType, Vec3 } from "@so101/types/object";

export const TYPE_LABEL: Record<SceneObjectType, string> = {
  cuboid: "Cuboid",
  cylinder: "Cylinder",
  pen: "Pen",
  penholder: "Pen Holder",
  ball: "Ball",
};

export const TYPE_SCALE: Record<SceneObjectType, Vec3> = {
  cuboid: { x: 0.06, y: 0.04, z: 0.04 },
  cylinder: { x: 0.02, y: 0.08, z: 0.02 },
  pen: { x: 0.008, y: 0.1, z: 0.008 },
  penholder: { x: 0.03, y: 0.06, z: 0.03 },
  ball: { x: 0.03, y: 0.03, z: 0.03 },
};

export const TYPE_MASS: Record<SceneObjectType, number> = {
  cuboid: 0.3,
  cylinder: 0.2,
  pen: 0.08,
  penholder: 0.28,
  ball: 0.12,
};

export const TYPE_RADIUS: Record<SceneObjectType, number> = {
  cuboid: 0.045,
  cylinder: 0.03,
  pen: 0.018,
  penholder: 0.035,
  ball: 0.03,
};

export const TYPE_COLORS: Record<SceneObjectType, string[]> = {
  cuboid: ["#8b5cf6", "#3b82f6", "#14b8a6", "#f97316"],
  cylinder: ["#ef4444", "#f59e0b", "#22c55e", "#06b6d4"],
  pen: ["#1e293b", "#334155", "#0f172a", "#64748b"],
  penholder: ["#78716c", "#a8a29e", "#57534e", "#44403c"],
  ball: ["#e11d48", "#db2777", "#f43f5e", "#f472b6"],
};

export function randomSpawnPosition(): Vec3 {
  const jitter = () => (Math.random() - 0.5) * 0.08;
  return { x: 0.14 + jitter(), y: 0.028, z: jitter() };
}

export function nextColor(type: SceneObjectType, cursor: number): string {
  const palette = TYPE_COLORS[type];
  return palette[cursor % palette.length];
}

export function createSceneObject(type: SceneObjectType, color: string): SceneObject {
  const scale = TYPE_SCALE[type];
  return {
    id: `${type}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    type,
    label: TYPE_LABEL[type],
    color,
    position: randomSpawnPosition(),
    rotation: { x: 0, y: 0, z: 0 },
    scale,
    velocity: { x: 0, y: 0, z: 0 },
    mass: TYPE_MASS[type],
    draggable: true,
    radius: TYPE_RADIUS[type],
    selected: false,
  };
}
