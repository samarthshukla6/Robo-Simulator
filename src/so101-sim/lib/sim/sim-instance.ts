import type { MujocoWasm } from "@so101/lib/sim/mujoco-wasm-loader";

export interface SimInstance {
  mujoco: MujocoWasm;
  model: unknown;
  data: unknown;
  jointQposAddrs: number[];
  actuatorCtrlIdxs: number[];
  propGeomIds: Map<string, number>;
  propFreeJoint: Map<string, { qposAdr: number; dofAdr: number }>;
  graspEqIdx: Map<string, number>;
  jawGeomId: number;
}

export const GRIPPER_JAW_COLLISION_GEOM = "gripper_moving_jaw_collision";
export const MOVING_JAW_BODY = "moving_jaw_so101_v1";
