import type { RobotConfig } from "@so101/types/robot";
import { so101 } from "./definitions/so101";

/**
 * Central robot registry.
 *
 * To add a new robot:
 *  1. Create src/lib/robots/definitions/<id>.ts
 *  2. Import it here and add one entry to ROBOTS
 *  3. Drop its MJCF + meshes in public/robots/<id>/
 *
 * Everything else (canvas, sliders, replay) is robot-agnostic.
 */
const ROBOTS: RobotConfig[] = [
  so101,
  // e.g. soArm100, panda, xarm6
];

const robotMap = new Map<string, RobotConfig>(
  ROBOTS.map((r) => [r.id, r])
);

/** All registered robots, ordered for display. */
export function getAllRobots(): RobotConfig[] {
  return ROBOTS;
}

/** Retrieve a robot by its unique id. Throws if not found. */
export function getRobot(id: string): RobotConfig {
  const robot = robotMap.get(id);
  if (!robot) throw new Error(`Robot "${id}" is not registered.`);
  return robot;
}

/** The default robot shown on first load. */
export const DEFAULT_ROBOT_ID = so101.id;
