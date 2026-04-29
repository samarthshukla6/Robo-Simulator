export interface RobotConfig {
  /** Unique identifier, used as URL slug and registry key */
  id: string;
  /** Human-readable label shown in the UI */
  displayName: string;
  /** Path relative to /public — loaded via fetch() in the browser */
  mjcfPath: string;
  /** Ordered list of actuated joint names matching MJCF <joint> names */
  jointNames: string[];
  /** [min, max] in radians for each joint (same order as jointNames) */
  jointLimits: [number, number][];
  /** Default resting pose in radians */
  defaultPose: number[];
  /** MuJoCo body name used as the end-effector reference frame */
  eeName: string;
  /** Short description shown in the robot selector */
  description?: string;
  /** URL to a thumbnail image */
  thumbnailUrl?: string;
}
