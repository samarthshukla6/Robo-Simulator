import * as THREE from "three";

/**
 * MuJoCo uses Z-up (right-hand). Three.js uses Y-up.
 * Apply this quaternion offset to every body mesh root to align axes.
 */
export const MUJOCO_TO_THREEJS_QUAT = new THREE.Quaternion().setFromEuler(
  new THREE.Euler(-Math.PI / 2, 0, 0)
);

/**
 * Convert a MuJoCo quaternion [w, x, y, z] to a Three.js Quaternion.
 * MuJoCo stores [w, x, y, z]; Three.js expects [x, y, z, w].
 */
export function mjQuatToThree(
  w: number,
  x: number,
  y: number,
  z: number
): THREE.Quaternion {
  return new THREE.Quaternion(x, y, z, w);
}

/**
 * Convert a MuJoCo position [x, y, z] (Z-up) to a Three.js Vector3 (Y-up).
 */
export function mjPosToThree(x: number, y: number, z: number): THREE.Vector3 {
  // MuJoCo Z → Three.js Y, MuJoCo Y → Three.js -Z
  return new THREE.Vector3(x, z, -y);
}

/**
 * Clamp a joint value to its published limits.
 */
export function clampJoint(
  value: number,
  limits: [number, number]
): number {
  return Math.min(Math.max(value, limits[0]), limits[1]);
}
