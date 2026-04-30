/**
 * Kinematic dragging for MuJoCo free-floating props.
 *
 * MuJoCo documents free-joint state in mjData.qpos (7: xyz + unit quaternion) and
 * mjData.qvel (6: linear + angular). Writing qpos and zeroing qvel is the standard
 * way to reposition a floating body for UI-driven "mouse pick" when not using the
 * native viewer's mocap + weld pattern.
 */

export type VecWriter = (vec: unknown, idx: number, value: number) => void;
export type VecReader = (vec: unknown, idx: number) => number;

/** Read MuJoCo free-joint quaternion (w,x,y,z) at qpos base address. */
export function readMjFreeJointQuat(qpos: unknown, read: VecReader, qposAdr: number): {
  w: number;
  x: number;
  y: number;
  z: number;
} {
  return {
    w: read(qpos, qposAdr + 3),
    x: read(qpos, qposAdr + 4),
    y: read(qpos, qposAdr + 5),
    z: read(qpos, qposAdr + 6),
  };
}

function normalizeQuat(q: { w: number; x: number; y: number; z: number }): { w: number; x: number; y: number; z: number } {
  const n = Math.hypot(q.w, q.x, q.y, q.z) || 1;
  return { w: q.w / n, x: q.x / n, y: q.y / n, z: q.z / n };
}

/**
 * Set free-joint translation; pass `quat` from readMjFreeJointQuat before overwriting
 * to preserve orientation while dragging.
 */
export function writeFreeJointPoseAndZeroVelocity(
  qpos: unknown,
  qvel: unknown | undefined,
  write: VecWriter,
  qposAdr: number,
  dofAdr: number,
  mjPos: { x: number; y: number; z: number },
  quat?: { w: number; x: number; y: number; z: number } | null,
): void {
  write(qpos, qposAdr + 0, mjPos.x);
  write(qpos, qposAdr + 1, mjPos.y);
  write(qpos, qposAdr + 2, mjPos.z);

  const q = quat != null ? normalizeQuat(quat) : { w: 1, x: 0, y: 0, z: 0 };
  write(qpos, qposAdr + 3, q.w);
  write(qpos, qposAdr + 4, q.x);
  write(qpos, qposAdr + 5, q.y);
  write(qpos, qposAdr + 6, q.z);

  if (qvel && typeof dofAdr === "number" && dofAdr >= 0) {
    for (let k = 0; k < 6; k++) write(qvel, dofAdr + k, 0);
  }
}
