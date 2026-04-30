import type { MotionClip, MotionFrame } from "@so101/types/motion";
import { solveSo101Ik } from "@so101/lib/robot/ik-solver";
import { so101 } from "@so101/lib/robots/definitions/so101";
import { getSo101TallSkyQpos } from "@so101/lib/robots/so101-tall-sky";
import type { GeneratedBuiltinId } from "@so101/lib/motion/demo-catalog";

const jointLimitsTuple = (): [number, number][] =>
  so101.jointLimits.map(([a, b]) => [a, b] as [number, number]);

const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const smoothstep = (u: number) => {
  const t = Math.min(1, Math.max(0, u));
  return t * t * (3 - 2 * t);
};
const smootherstep = (u: number) => smoothstep(smoothstep(u));

export function buildGeneratedBuiltinClip(id: GeneratedBuiltinId): MotionClip {
  switch (id) {
    case "calibration":
      return buildCalibrationClip();
    case "elephantTrumpet":
      return buildElephantTrumpetClip();
    case "elbowVibe":
      return buildElbowVibeClip();
    case "robotHiWave":
      return buildRobotHiWaveClip();
    default: {
      const _x: never = id;
      return _x;
    }
  }
}

/**
 * Calibration: start from shared tall home (slider-defined). Each joint hits min then max;
 * only **that** joint returns to `home[j]` afterward so the rest pose stays consistent.
 */
function buildCalibrationClip(): MotionClip {
  const fps = 50;
  const limits = so101.jointLimits;
  const home = getSo101TallSkyQpos();
  const frames: MotionFrame[] = [];
  let q = [...home];
  let t = 0;
  const dt = 1 / fps;

  const pushHold = (sec: number) => {
    const n = Math.max(1, Math.round(sec * fps));
    for (let i = 0; i < n; i++) {
      frames.push({ qpos: [...q], t });
      t += dt;
    }
  };

  const moveToward = (target: number[], dur: number) => {
    const n = Math.max(2, Math.round(dur * fps));
    const q0 = [...q];
    for (let i = 1; i <= n; i++) {
      const u = smoothstep(i / n);
      q = q0.map((v, j) => lerp(v, target[j]!, u));
      frames.push({ qpos: [...q], t });
      t += dt;
    }
  };

  pushHold(0.35);
  for (let j = 0; j < 6; j++) {
    const qMin = [...q];
    qMin[j] = limits[j]![0];
    moveToward(qMin, 1.05);
    pushHold(0.22);
    const qMax = [...q];
    qMax[j] = limits[j]![1];
    moveToward(qMax, 1.05);
    pushHold(0.22);
    const qBack = [...q];
    qBack[j] = home[j]!;
    moveToward(qBack, 0.85);
    pushHold(0.18);
  }
  pushHold(0.4);

  return {
    name: "Joint calibration",
    robotId: so101.id,
    fps,
    frames,
  };
}

function buildElephantTrumpetClip(): MotionClip {
  const fps = 50;
  const duration = 10.5;
  const n = Math.round(duration * fps);
  const rest = getSo101TallSkyQpos();
  const limits = so101.jointLimits;
  const clamp = (v: number, i: number) =>
    Math.min(limits[i]![1], Math.max(limits[i]![0], v));

  // Higher reach, all joints free — reads less “locked” than pinning shoulder.
  const peak0 = solveSo101Ik({ x: 0.008, y: 0.56, z: 0.028 }, [...rest], jointLimitsTuple());
  const peak = peak0.map((v, i) => clamp(v, i));

  const frames: MotionFrame[] = [];
  const denom = Math.max(1, n - 1);

  for (let i = 0; i < n; i++) {
    const u = i / denom;

    let arc = 0;
    if (u < 0.05) arc = 0;
    else if (u < 0.48) arc = smootherstep((u - 0.05) / (0.48 - 0.05));
    else if (u < 0.76) arc = 1;
    else arc = 1 - smootherstep((u - 0.76) / (1 - 0.76));

    const qCore = rest.map((v, j) => lerp(v, peak[j]!, arc));

    const wEnv =
      arc > 0.12
        ? Math.min(1, arc * 1.15) * (u < 0.76 ? 1 : 1 - smootherstep((u - 0.76) / (1 - 0.76)))
        : 0;
    const wPhase = Math.max(0, (u - 0.12) / (1 - 0.12));

    const qpos = qCore.map((base, j) => {
      const sway =
        wEnv *
        (j === 0
          ? 0.12 * Math.sin(wPhase * Math.PI * 2.1) + 0.045 * Math.sin(wPhase * Math.PI * 4.8)
          : j === 1
            ? 0.11 * Math.sin(wPhase * Math.PI * 2.6 + 0.2)
            : j === 2
              ? 0.18 * Math.sin(wPhase * Math.PI * 2.9 + 0.55)
              : j === 3
                ? 0.22 * Math.sin(wPhase * Math.PI * 3.4 + 0.15)
                : j === 4
                  ? 0.42 * Math.sin(wPhase * Math.PI * 3.9 + 0.35)
                  : j === 5
                    ? 0.08 * Math.sin(wPhase * Math.PI * 4.2)
                    : 0);
      return clamp(base + sway, j);
    });

    frames.push({ qpos, t: i * (1 / fps) });
  }

  return { name: "Elephant trumpet", robotId: so101.id, fps, frames };
}

function buildElbowVibeClip(): MotionClip {
  const fps = 50;
  const duration = 8.5;
  const n = Math.round(duration * fps);
  const limits = so101.jointLimits;
  const clamp = (v: number, i: number) =>
    Math.min(limits[i]![1], Math.max(limits[i]![0], v));

  const base = getSo101TallSkyQpos();
  const frames: MotionFrame[] = [];
  const beatHz = 1.05;
  const elbowAmp = 0.62;

  for (let i = 0; i < n; i++) {
    const tsec = i / fps;
    const env = smoothstep(Math.min(1, tsec / 0.45)) * smoothstep(Math.min(1, (duration - tsec) / 0.55));
    const beat = 2 * Math.PI * beatHz * tsec;
    const elbowWobble = env * elbowAmp * Math.sin(beat) + env * 0.1 * Math.sin(beat * 2 + 0.6);
    const qpos = base.map((v, j) => {
      if (j === 2) return clamp(v + elbowWobble, j);
      if (j === 3) return clamp(v + env * 0.06 * Math.sin(beat + 0.4), j);
      return clamp(v, j);
    });
    frames.push({ qpos, t: tsec });
  }

  return { name: "Elbow vibe", robotId: so101.id, fps, frames };
}

function buildRobotHiWaveClip(): MotionClip {
  const fps = 50;
  const duration = 4.2;
  const n = Math.round(duration * fps);
  const limits = so101.jointLimits;
  const clamp = (v: number, i: number) =>
    Math.min(limits[i]![1], Math.max(limits[i]![0], v));

  const base = getSo101TallSkyQpos();
  const frames: MotionFrame[] = [];
  const f = 1.05;

  for (let i = 0; i < n; i++) {
    const tsec = i / fps;
    const env = smoothstep(Math.min(1, tsec / 0.28)) * smoothstep(Math.min(1, (duration - tsec) / 0.32));
    const ph = 2 * Math.PI * f * tsec;
    const qpos = [
      clamp(base[0]! + env * 0.4 * Math.sin(ph), 0),
      clamp(base[1]!, 1),
      clamp(base[2]!, 2),
      clamp(base[3]! + env * 0.08 * Math.sin(ph * 2 + 0.5), 3),
      clamp(base[4]! + env * 0.55 * Math.sin(ph + Math.PI / 3.2), 4),
      clamp(base[5]!, 5),
    ];
    frames.push({ qpos, t: tsec });
  }

  return { name: "Robot Hi", robotId: so101.id, fps, frames };
}
