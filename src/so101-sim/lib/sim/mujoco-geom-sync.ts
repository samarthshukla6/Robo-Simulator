import * as THREE from "three";
import { mjVecToThreeVec } from "@so101/lib/sim/mjcf-objects";
import { vecGet, vecSet } from "@so101/lib/sim/vec-mujoco";

export function readModelNeq(model: unknown): number {
  try {
    const m = model as { neq?: unknown };
    const v = m.neq;
    return typeof v === "number" ? v : Number(v) || 0;
  } catch {
    return 0;
  }
}

export function setEqActiveAll(data: unknown, neq: number, value: 0 | 1) {
  const d = data as { eq_active?: unknown };
  const vec = d.eq_active;
  if (!vec || neq <= 0) return;
  for (let i = 0; i < neq; i++) vecSet(vec, i, value);
}

export function zeroPropFreeJointQvel(data: unknown, dofAdr: number): void {
  if (dofAdr < 0) return;
  const qvel = (data as { qvel?: unknown }).qvel;
  if (!qvel) return;
  for (let k = 0; k < 6; k++) vecSet(qvel, dofAdr + k, 0);
}

const clampVel = (v: number, cap: number) => Math.min(cap, Math.max(-cap, v));

/** After disabling a grasp weld, hard zeroing qvel often launches the body; cap instead. */
export function dampPropFreeJointVelocityOnWeldRelease(
  data: unknown,
  dofAdr: number,
  opts?: { linCap?: number; angCap?: number }
): void {
  if (dofAdr < 0) return;
  const qvel = (data as { qvel?: unknown }).qvel;
  if (!qvel) return;
  const linCap = opts?.linCap ?? 0.1;
  const angCap = opts?.angCap ?? 0.25;
  for (let k = 0; k < 3; k++) {
    vecSet(qvel, dofAdr + k, clampVel(vecGet(qvel, dofAdr + k), linCap));
  }
  for (let k = 3; k < 6; k++) {
    vecSet(qvel, dofAdr + k, clampVel(vecGet(qvel, dofAdr + k), angCap));
  }
}

/**
 * After grasp weld release: gravity is along -Z in MJCF; kill most horizontal linear velocity so the
 * prop drops instead of flying sideways from constraint impulse.
 */
export function dampReleasePropVelocityWorldMj(
  data: unknown,
  dofAdr: number,
  opts?: { horizontalScale?: number; vertCap?: number; angCap?: number }
): void {
  if (dofAdr < 0) return;
  const qvel = (data as { qvel?: unknown }).qvel;
  if (!qvel) return;
  const hs = opts?.horizontalScale ?? 0.06;
  const vc = opts?.vertCap ?? 0.35;
  const ac = opts?.angCap ?? 0.2;
  const vx = vecGet(qvel, dofAdr + 0) * hs;
  const vy = vecGet(qvel, dofAdr + 1) * hs;
  const vz = vecGet(qvel, dofAdr + 2);
  vecSet(qvel, dofAdr + 0, clampVel(vx, vc));
  vecSet(qvel, dofAdr + 1, clampVel(vy, vc));
  vecSet(qvel, dofAdr + 2, clampVel(vz, vc));
  for (let k = 3; k < 6; k++) {
    vecSet(qvel, dofAdr + k, clampVel(vecGet(qvel, dofAdr + k), ac));
  }
}

export function geomXyzFromMj(data: unknown, geomId: number, out: THREE.Vector3) {
  const d = data as { geom_xpos?: unknown };
  const base = geomId * 3;
  const x = vecGet(d.geom_xpos, base + 0);
  const y = vecGet(d.geom_xpos, base + 1);
  const z = vecGet(d.geom_xpos, base + 2);
  const t = mjVecToThreeVec({ x, y, z });
  out.set(t.x, t.y, t.z);
}

export function geomQuatFromMj(data: unknown, geomId: number, qMap: THREE.Quaternion, out: THREE.Quaternion) {
  const d = data as { geom_xmat?: unknown };
  const base = geomId * 9;
  const m = new THREE.Matrix4();
  m.set(
    vecGet(d.geom_xmat, base + 0),
    vecGet(d.geom_xmat, base + 1),
    vecGet(d.geom_xmat, base + 2),
    0,
    vecGet(d.geom_xmat, base + 3),
    vecGet(d.geom_xmat, base + 4),
    vecGet(d.geom_xmat, base + 5),
    0,
    vecGet(d.geom_xmat, base + 6),
    vecGet(d.geom_xmat, base + 7),
    vecGet(d.geom_xmat, base + 8),
    0,
    0,
    0,
    0,
    1
  );
  out.setFromRotationMatrix(m);
  out.premultiply(qMap);
}
