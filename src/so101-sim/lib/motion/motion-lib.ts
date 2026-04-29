import type { MotionClip, MotionFrame } from "@so101/types/motion";

/**
 * Load a demo clip from a JSON file.
 *
 * Expected JSON shape:
 * {
 *   "name": "Pick and place demo",
 *   "robotId": "so101",
 *   "fps": 50,
 *   "frames": [
 *     { "qpos": [0, 0, 0, 0, 0, 0.04] },
 *     ...
 *   ]
 * }
 */
export async function loadClipFromUrl(url: string): Promise<MotionClip> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch motion clip: ${res.statusText}`);
  const data = (await res.json()) as MotionClip;
  if (!Array.isArray(data.frames) || data.frames.length === 0) {
    throw new Error("Motion clip has no frames.");
  }
  return data;
}

/**
 * Load a clip from a user-selected File object (drag-and-drop / file picker).
 */
export async function loadClipFromFile(file: File): Promise<MotionClip> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string) as MotionClip;
        resolve(data);
      } catch (err) {
        reject(new Error(`Invalid JSON: ${String(err)}`));
      }
    };
    reader.onerror = () => reject(new Error("File read failed"));
    reader.readAsText(file);
  });
}

const smoothstep = (u: number) => {
  const t = Math.min(1, Math.max(0, u));
  return t * t * (3 - 2 * t);
};

/**
 * Generate a simple sinusoidal demo clip for testing without real data.
 * Optional `centerQ` offsets the sine (e.g. SO-101 demo home pose from sliders).
 */
export function generateSinusoidClip(
  robotId: string,
  numJoints: number,
  durationSeconds = 4,
  fps = 50,
  centerQ?: readonly number[]
): MotionClip {
  const totalFrames = Math.round(durationSeconds * fps);
  const frames: MotionFrame[] = Array.from({ length: totalFrames }, (_, i) => {
    const t = (i / fps) * (2 * Math.PI);
    return {
      qpos: Array.from({ length: numJoints }, (_, j) => {
        const c = centerQ?.[j] ?? 0;
        return c + 0.4 * Math.sin(t + (j * Math.PI) / numJoints);
      }),
      t: i / fps,
    };
  });
  return { name: "Sinusoid Demo", frames, fps, robotId };
}

/** Prepend hold + blend from `startQ` into the clip’s first frame (tall intro for URL demos). */
export function prependTallSkyLeadIn(
  clip: MotionClip,
  startQ: readonly number[],
  opts?: { holdSec?: number; blendSec?: number }
): MotionClip {
  const fps = clip.fps;
  const holdSec = opts?.holdSec ?? 0.5;
  const blendSec = opts?.blendSec ?? 0.85;
  const holdN = Math.max(1, Math.round(holdSec * fps));
  const blendN = Math.max(2, Math.round(blendSec * fps));
  const target = clip.frames[0]?.qpos ?? [...startQ];
  const nJ = Math.min(startQ.length, target.length);
  const extra: MotionFrame[] = [];
  for (let i = 0; i < holdN; i++) {
    extra.push({ qpos: [...startQ], t: i / fps });
  }
  for (let i = 1; i <= blendN; i++) {
    const u = smoothstep(i / blendN);
    extra.push({
      qpos: startQ.map((s, j) => (j < nJ ? s + (target[j]! - s) * u : s)),
      t: (holdN + i) / fps,
    });
  }
  const shift = holdN + blendN;
  return {
    ...clip,
    frames: [
      ...extra,
      ...clip.frames.map((f, i) => ({
        ...f,
        t: (shift + i) / fps,
      })),
    ],
  };
}

/** Clamp every frame qpos to robot joint limits (radians). */
export function clampClipQposToLimits(
  clip: MotionClip,
  jointLimits: readonly (readonly [number, number])[]
): MotionClip {
  const n = jointLimits.length;
  return {
    ...clip,
    frames: clip.frames.map((f) => ({
      ...f,
      qpos: (f.qpos ?? []).map((q, i) => {
        if (i >= n) return q;
        const lim = jointLimits[i]!;
        return Math.min(lim[1], Math.max(lim[0], q));
      }),
    })),
  };
}
