import type { SceneObject } from "@so101/types/object";
import type { RobotConfig } from "@so101/types/robot";
import {
  buildPropBodyXml,
  buildPropGraspWeldXml,
  composeMjcfWithSceneObjects,
  sanitizeMjName,
} from "@so101/lib/sim/mjcf-objects";
import { readModelNeq, setEqActiveAll } from "@so101/lib/sim/mujoco-geom-sync";
import { vecGet, vecSet, vecSize } from "@so101/lib/sim/vec-mujoco";
import { fetchMjcf, loadMujoco } from "@so101/lib/sim/mujoco-wasm-loader";
import {
  GRIPPER_JAW_COLLISION_GEOM,
  MOVING_JAW_BODY,
  type SimInstance,
} from "@so101/lib/sim/sim-instance";

type FSModule = {
  mkdir: (path: string) => void;
  mount: (memfs: unknown, opts: { root: string }, path: string) => void;
  writeFile: (path: string, data: Uint8Array) => void;
};

type MujocoEmscriptenModule = Awaited<ReturnType<typeof loadMujoco>> & {
  FS?: FSModule;
  MEMFS?: unknown;
};

type MujocoModelInternals = {
  jnt_qposadr: unknown;
  jnt_dofadr?: unknown;
};

export type CreateMujocoSimulationParams = {
  mjcfPath: string;
  sceneObjects: SceneObject[];
  robotConfig: RobotConfig;
  activeDefaultPose: number[];
};

export async function createMujocoSimulation(p: CreateMujocoSimulationParams): Promise<SimInstance> {
  const [mujoco, baseXml] = await Promise.all([loadMujoco(), fetchMjcf(p.mjcfPath)]);

  const propsXml = p.sceneObjects.map((obj) => buildPropBodyXml(obj)).join("\n");
  const equalityInnerXml = p.sceneObjects
    .map((obj) => buildPropGraspWeldXml(sanitizeMjName(obj.id), MOVING_JAW_BODY))
    .join("\n");
  const composedXml = composeMjcfWithSceneObjects(baseXml, { propsXml, equalityInnerXml });

  let model: unknown;
  const moduleWithFS = mujoco as unknown as MujocoEmscriptenModule;
  if (moduleWithFS.FS && moduleWithFS.MEMFS) {
    try {
      moduleWithFS.FS.mkdir("/working");
    } catch {
      // already exists
    }
    try {
      moduleWithFS.FS.mount(moduleWithFS.MEMFS, { root: "." }, "/working");
    } catch {
      // mount may already be done
    }
    const encoder = new TextEncoder();
    moduleWithFS.FS.writeFile("/working/scene.xml", encoder.encode(composedXml));

    const meshNames = Array.from(
      new Set(Array.from(composedXml.matchAll(/mesh="([^"]+)"/g)).map((m) => m[1]).filter(Boolean))
    );
    if (meshNames.length > 0) {
      try {
        moduleWithFS.FS.mkdir("/working/assets");
      } catch {
        // already exists
      }

      for (const meshName of meshNames) {
        const stlPublicPath = `/robots/so101/assets/${meshName}.stl`;
        const stlFsPath = `/working/assets/${meshName}.stl`;
        try {
          const res = await fetch(stlPublicPath);
          if (!res.ok) continue;
          const buf = new Uint8Array(await res.arrayBuffer());
          moduleWithFS.FS.writeFile(stlFsPath, buf);
        } catch {
          // continue if missing
        }
      }
    }

    model = mujoco.MjModel.loadFromXML("/working/scene.xml");
  } else {
    model = mujoco.MjModel.loadFromXML(composedXml);
  }

  const data = new mujoco.MjData(model);

  const jointQposAddrs: number[] = [];
  const actuatorCtrlIdxs: number[] = [];

  const dataVecs = data as { qpos: unknown; ctrl: unknown };
  const qposSize = vecSize(dataVecs.qpos);
  try {
    const mj_name2id = mujoco.mj_name2id;
    const mjtObj = mujoco.mjtObj;

    if (typeof mj_name2id === "function" && mjtObj) {
      const modelInternals = model as MujocoModelInternals;
      for (let i = 0; i < p.robotConfig.jointNames.length; i++) {
        const jointName = p.robotConfig.jointNames[i];

        let actuatorIdx = i;
        try {
          const actuatorId = mj_name2id(model, mjtObj.mjOBJ_ACTUATOR, jointName);
          if (typeof actuatorId === "number" && actuatorId >= 0) actuatorIdx = actuatorId;
        } catch {
          // keep i
        }
        actuatorCtrlIdxs.push(actuatorIdx);

        const jointId = mj_name2id(model, mjtObj.mjOBJ_JOINT, jointName);
        const jointOk = typeof jointId === "number" && jointId >= 0;

        if (jointOk) {
          const qposAdr = vecGet(modelInternals.jnt_qposadr, jointId);
          const addrOk =
            typeof qposAdr === "number" &&
            qposAdr >= 0 &&
            (typeof qposSize === "number" ? qposAdr < qposSize : true);
          jointQposAddrs.push(addrOk ? qposAdr : i);
        } else {
          jointQposAddrs.push(i);
        }
      }
    }
  } catch {
    // fallback
  }

  const needFallback =
    jointQposAddrs.length !== p.robotConfig.jointNames.length ||
    actuatorCtrlIdxs.length !== p.robotConfig.jointNames.length ||
    new Set(jointQposAddrs).size !== p.robotConfig.jointNames.length;

  if (needFallback) {
    jointQposAddrs.length = 0;
    actuatorCtrlIdxs.length = 0;
    for (let i = 0; i < p.robotConfig.jointNames.length; i++) {
      jointQposAddrs.push(i);
      actuatorCtrlIdxs.push(i);
    }
  }

  try {
    mujoco.mj_forward(model, data);
    const defaults = p.activeDefaultPose;
    for (let i = 0; i < Math.min(defaults.length, jointQposAddrs.length); i++) {
      vecSet(dataVecs.qpos, jointQposAddrs[i], defaults[i] ?? 0);
      vecSet(dataVecs.ctrl, actuatorCtrlIdxs[i], defaults[i] ?? 0);
    }
    mujoco.mj_forward(model, data);
  } catch {
    // ignore
  }

  const propGeomIds = new Map<string, number>();
  const propFreeJoint = new Map<string, { qposAdr: number; dofAdr: number }>();
  const graspEqIdx = new Map<string, number>();
  let jawGeomId = -1;

  try {
    const mj_name2id = mujoco.mj_name2id;
    const mjtObj = mujoco.mjtObj;
    if (typeof mj_name2id === "function" && mjtObj?.mjOBJ_JOINT && mjtObj.mjOBJ_GEOM && mjtObj.mjOBJ_EQUALITY) {
      const modelInternals = model as MujocoModelInternals;
      jawGeomId = mj_name2id(model, mjtObj.mjOBJ_GEOM, GRIPPER_JAW_COLLISION_GEOM);

      for (const obj of p.sceneObjects) {
        const sid = sanitizeMjName(obj.id);
        const geomName = `prop_${sid}_geom`;
        const jointName = `prop_${sid}_free`;

        const geomId = mj_name2id(model, mjtObj.mjOBJ_GEOM, geomName);
        if (typeof geomId === "number" && geomId >= 0) propGeomIds.set(obj.id, geomId);

        const jointId = mj_name2id(model, mjtObj.mjOBJ_JOINT, jointName);
        if (typeof jointId === "number" && jointId >= 0) {
          const qposAdr = vecGet(modelInternals.jnt_qposadr, jointId);
          const dofAdr = modelInternals.jnt_dofadr ? vecGet(modelInternals.jnt_dofadr, jointId) : -1;
          if (typeof qposAdr === "number" && qposAdr >= 0 && typeof dofAdr === "number" && dofAdr >= 0) {
            propFreeJoint.set(obj.id, { qposAdr, dofAdr });
          }
        }

        const eqName = `grasp_weld_${sid}`;
        const eqId = mj_name2id(model, mjtObj.mjOBJ_EQUALITY, eqName);
        if (typeof eqId === "number" && eqId >= 0) graspEqIdx.set(obj.id, eqId);
      }
    }
  } catch {
    // props visual-only
  }

  const neq = readModelNeq(model);
  setEqActiveAll(data, neq, 0);

  return {
    mujoco,
    model,
    data,
    jointQposAddrs,
    actuatorCtrlIdxs,
    propGeomIds,
    propFreeJoint,
    graspEqIdx,
    jawGeomId,
  };
}
