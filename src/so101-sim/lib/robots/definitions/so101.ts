import type { RobotConfig } from "@so101/types/robot";

const DEG = Math.PI / 180;

/**
 * Joint limits (radians) — calibrated MJCF actuators.
 */
const SO101_JOINT_LIMITS: [number, number][] = [
  [-1.91986, 1.91986], // shoulder_pan
  [-1.74533, 1.74533], // shoulder_lift
  [-1.69, 1.69], // elbow_flex
  [-1.65806, 1.65806], // wrist_flex
  [-2.74385, 2.84121], // wrist_roll
  [-0.17453, 1.74533], // gripper hinge (SO-101)
];

function clampToLimits(q: number[], limits: [number, number][]): number[] {
  return q.map((v, i) => {
    const lim = limits[i]!;
    return Math.min(lim[1], Math.max(lim[0], v));
  });
}

/**
 * Tall reach home — same degrees / clamp rules as `getSo101TallSkyQpos()` and frame-0 of built-in replays.
 *
 * shoulder_pan 0°, shoulder_lift -60°, elbow_flex -3.9°, wrist_flex 61.7°, wrist_roll -72.4°, gripper -10°
 */
const SO101_DEFAULT_POSE = clampToLimits(
  [0, -60 * DEG, -3.9 * DEG, 61.7 * DEG, -72.4 * DEG, -10 * DEG],
  SO101_JOINT_LIMITS
);

/**
 * SO-101 (Standard Open Arm 101) — 5-DOF serial arm + gripper.
 * MJCF sourced from Google DeepMind mujoco_menagerie (so_arm100 branch).
 * Joint order matches the MJCF actuator order.
 */
export const so101: RobotConfig = {
  id: "so101",
  displayName: "SO-101",
  description: "5-DOF open-source robot arm with a parallel gripper",
  mjcfPath: "/robots/so101/scene.xml",
  jointNames: [
    "shoulder_pan",
    "shoulder_lift",
    "elbow_flex",
    "wrist_flex",
    "wrist_roll",
    "gripper",
  ],
  jointLimits: SO101_JOINT_LIMITS,
  defaultPose: SO101_DEFAULT_POSE,
  eeName: "gripper",
};
