type Vec3 = { x: number; y: number; z: number };

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/**
 * Lightweight 3-link IK for interactive dragging.
 * This keeps the workflow responsive for viewport dragging and then lets
 * the simulation/wrist joints refine the final pose behavior.
 */
export function solveSo101Ik(
  targetWorld: Vec3,
  currentQ: number[],
  limits: [number, number][]
): number[] {
  const out = [...currentQ];

  // Segment lengths tuned for SO-101 proportions in scene units.
  const l1 = 0.14;
  const l2 = 0.14;

  const planarDist = Math.hypot(targetWorld.x, targetWorld.z);
  const baseYaw = Math.atan2(targetWorld.z, targetWorld.x);
  const x = planarDist;
  const y = targetWorld.y - 0.12;
  const reach = Math.max(0.04, Math.min(l1 + l2 - 0.01, Math.hypot(x, y)));

  const cosElbow = clamp((reach * reach - l1 * l1 - l2 * l2) / (2 * l1 * l2), -1, 1);
  const elbow = Math.acos(cosElbow);
  const shoulder =
    Math.atan2(y, x) - Math.atan2(l2 * Math.sin(elbow), l1 + l2 * Math.cos(elbow));
  const wristPitch = -(shoulder + elbow) * 0.85;

  out[0] = clamp(baseYaw, limits[0][0], limits[0][1]);
  out[1] = clamp(shoulder, limits[1][0], limits[1][1]);
  out[2] = clamp(elbow, limits[2][0], limits[2][1]);
  out[3] = clamp(wristPitch, limits[3][0], limits[3][1]);
  out[4] = clamp(out[4] ?? 0, limits[4][0], limits[4][1]);
  out[5] = clamp(out[5] ?? 0.2, limits[5][0], limits[5][1]);

  return out;
}
