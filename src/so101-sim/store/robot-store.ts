import { create } from "zustand";
import { DEFAULT_ROBOT_ID, getRobot } from "@so101/lib/robots/registry";
import type { RobotConfig } from "@so101/types/robot";

interface RobotStore {
  robotId: string;
  robotConfig: RobotConfig;
  /** Per-joint position overrides set by the sliders (radians).
   *  Empty array = let physics run freely. */
  jointOverrides: number[];

  setRobot: (id: string) => void;
  setJointOverride: (index: number, value: number) => void;
  setJointOverrides: (values: number[]) => void;
  resetOverrides: () => void;
}

export const useRobotStore = create<RobotStore>((set, get) => {
  const initial = getRobot(DEFAULT_ROBOT_ID);
  return {
    robotId: initial.id,
    robotConfig: initial,
    jointOverrides: [...initial.defaultPose],

    setRobot: (id) => {
      const config = getRobot(id);
      set({
        robotId: id,
        robotConfig: config,
        jointOverrides: [...config.defaultPose],
      });
    },

    setJointOverride: (index, value) => {
      const overrides = [...get().jointOverrides];
      overrides[index] = value;
      set({ jointOverrides: overrides });
    },

    setJointOverrides: (jointOverrides) => set({ jointOverrides: [...jointOverrides] }),

    resetOverrides: () => {
      const config = get().robotConfig;
      set({ jointOverrides: [...config.defaultPose] });
    },
  };
});
