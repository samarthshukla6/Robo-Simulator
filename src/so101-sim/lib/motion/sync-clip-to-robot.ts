import type { MotionClip } from "@so101/types/motion";
import { useRobotStore } from "@so101/store/robot-store";

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Push clip frame into robot joint overrides (sliders / sim use the same source of truth). */
export function syncRobotJointsFromClipFrame(clip: MotionClip | null, frameIndex: number): void {
  if (!clip?.frames?.length) return;
  const idx = Math.max(0, Math.min(frameIndex, clip.frames.length - 1));
  const fr = clip.frames[idx];
  if (!fr?.qpos?.length) return;

  const { robotConfig } = useRobotStore.getState();
  const limits = robotConfig.jointLimits;
  const n = Math.min(6, fr.qpos.length, limits.length);
  const q: number[] = [];
  for (let i = 0; i < n; i++) {
    const [lo, hi] = limits[i]!;
    q.push(clamp(fr.qpos[i] ?? 0, lo, hi));
  }
  const prev = useRobotStore.getState().jointOverrides;
  while (q.length < 6) {
    q.push(prev[q.length] ?? robotConfig.defaultPose[q.length] ?? 0);
  }
  useRobotStore.getState().setJointOverrides(q);
}
