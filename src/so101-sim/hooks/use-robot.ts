"use client";

import { useRobotStore } from "@so101/store/robot-store";
import { getAllRobots } from "@so101/lib/robots/registry";

export function useRobot() {
  const robotId = useRobotStore((s) => s.robotId);
  const robotConfig = useRobotStore((s) => s.robotConfig);
  const jointOverrides = useRobotStore((s) => s.jointOverrides);
  const setRobot = useRobotStore((s) => s.setRobot);
  const setJointOverride = useRobotStore((s) => s.setJointOverride);
  const setJointOverrides = useRobotStore((s) => s.setJointOverrides);
  const resetOverrides = useRobotStore((s) => s.resetOverrides);

  const allRobots = getAllRobots();

  return {
    robotId,
    robotConfig,
    jointOverrides,
    allRobots,
    setRobot,
    setJointOverride,
    setJointOverrides,
    resetOverrides,
  };
}
