export type MujocoWasm = {
  MjModel: {
    loadFromXML: (xml: string) => unknown;
  };
  MjData: new (model: unknown) => unknown;
  mj_step: (model: unknown, data: unknown) => void;
  mj_forward: (model: unknown, data: unknown) => void;
  mj_step1?: (model: unknown, data: unknown) => void;
  mj_step2?: (model: unknown, data: unknown) => void;
  mj_resetData?: (model: unknown, data: unknown) => void;
  mj_name2id?: (model: unknown, objtype: number, name: string) => number;
  mjtObj?: { mjOBJ_JOINT: number; mjOBJ_ACTUATOR: number; mjOBJ_GEOM: number; mjOBJ_EQUALITY: number };
};

let mujocoPromise: Promise<MujocoWasm> | null = null;

export function normalizePhysicsError(message: unknown): string {
  const msg = String(message ?? "").toLowerCase();
  if (msg.includes("could not load mujoco wasm") || msg.includes(".wasm") || msg.includes("load_mujoco")) {
    return "MuJoCo physics is unavailable (missing/incompatible WASM binary). Visual mode is active, but true physics constraints and collisions are disabled.";
  }
  return String(message ?? "");
}

export async function loadMujoco(): Promise<MujocoWasm> {
  if (mujocoPromise) return mujocoPromise;

  const sources = [
    "/mujoco/mujoco_wasm.js",
    "https://cdn.jsdelivr.net/npm/mujoco-js@0.0.7/dist/mujoco_wasm.js",
    "https://unpkg.com/mujoco-js@0.0.7/dist/mujoco_wasm.js",
  ];

  mujocoPromise = (async () => {
    let lastErr: unknown = null;

    for (const url of sources) {
      try {
        const mod = (await import(/* webpackIgnore: true */ url)) as {
          default?: unknown;
          loadMujoco?: unknown;
          load_mujoco?: unknown;
        };

        const loaderCandidate: unknown = mod.default ?? mod.loadMujoco ?? mod.load_mujoco;
        const loader = typeof loaderCandidate === "function" ? loaderCandidate : typeof mod === "function" ? mod : null;
        if (typeof loader !== "function") {
          throw new Error(`MuJoCo loader not found in module: ${url}`);
        }
        return await (loader as () => Promise<MujocoWasm>)();
      } catch (err) {
        lastErr = err;
      }
    }

    const detail =
      lastErr instanceof Error ? lastErr.message : typeof lastErr === "string" ? lastErr : "unknown error";

    throw new Error(
      "Could not load MuJoCo WASM from local or CDN sources. " +
        "Tried mujoco_wasm.js from local + CDN. " +
        detail
    );
  })();

  return mujocoPromise;
}

export async function fetchMjcf(path: string): Promise<string> {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`MJCF fetch failed (${res.status}): ${path}`);
  return res.text();
}
