/**
 * Runtime inventory of which MuJoCo C APIs the bundled mujoco-js WASM exposes.
 * Used to gate optional paths (mj_step1/2, mjSpec, mj_recompile, etc.).
 *
 * The public `mujoco_wasm.js` is a large Emscripten bundle; we probe the resolved
 * module object rather than parsing the file at build time.
 */

export type MujocoWasmCapabilities = {
  mj_step1: boolean;
  mj_step2: boolean;
  mj_recompile: boolean;
  mj_makeSpec: boolean;
  mj_parseXML: boolean;
  mj_compile: boolean;
  mj_deleteSpec: boolean;
  mj_resetData: boolean;
  mj_sensorAcc: boolean;
};

function hasFn(obj: Record<string, unknown>, key: string): boolean {
  return typeof obj[key] === "function";
}

/** Probe the loaded MuJoCo module (same object that exposes mj_step, MjModel, …). */
export function inspectMujocoWasmCapabilities(mujoco: unknown): MujocoWasmCapabilities {
  const m = mujoco as Record<string, unknown>;
  return {
    mj_step1: hasFn(m, "mj_step1"),
    mj_step2: hasFn(m, "mj_step2"),
    mj_recompile: hasFn(m, "mj_recompile"),
    mj_makeSpec: hasFn(m, "mj_makeSpec"),
    mj_parseXML: hasFn(m, "mj_parseXML"),
    mj_compile: hasFn(m, "mj_compile"),
    mj_deleteSpec: hasFn(m, "mj_deleteSpec"),
    mj_resetData: hasFn(m, "mj_resetData"),
    mj_sensorAcc: hasFn(m, "mj_sensorAcc"),
  };
}
