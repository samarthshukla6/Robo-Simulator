export type SimStatus = "idle" | "loading" | "ready" | "error";

export interface SimState {
  status: SimStatus;
  errorMessage: string | null;
  /** Current joint positions from physics (radians) */
  qpos: number[];
  /** Current joint velocities */
  qvel: number[];
  /** Real-time factor (1.0 = real-time, 2.0 = 2× speed) */
  speedMultiplier: number;
  /** Cumulative simulated time in seconds */
  simTime: number;
}
