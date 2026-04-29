"use client";

import { useEffect, useRef, useState, useCallback, useMemo } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { STLLoader } from "three/examples/jsm/loaders/STLLoader.js";
import { useSimStore } from "@so101/store/sim-store";
import { useRobotStore } from "@so101/store/robot-store";
import { useMotionStore } from "@so101/store/motion-store";
import { useObjectStore } from "@so101/store/object-store";
import type { SceneObject } from "@so101/types/object";
import { threeVecToMjVec } from "@so101/lib/sim/mjcf-objects";
import { findBestGraspCandidateFromContacts } from "@so101/lib/sim/grasp-contact";
import {
  GRIPPER_HINGE_CLOSED_BELOW,
  GRIPPER_HINGE_OPEN_ABOVE,
  GRASP_CONTACT_MAX_PENETRATION_M,
  MJ_SUBSTEP_CAP_PER_FRAME,
  FALLBACK_GRASP_STABLE_SEC,
  FALLBACK_GRASP_RELEASE_COOLDOWN_SEC,
} from "@so101/lib/sim/grasp-config";
import {
  dampReleasePropVelocityWorldMj,
  geomQuatFromMj,
  geomXyzFromMj,
  readModelNeq,
  setEqActiveAll,
} from "@so101/lib/sim/mujoco-geom-sync";
import { syncRobotJointsFromClipFrame } from "@so101/lib/motion/sync-clip-to-robot";
import { readMjFreeJointQuat, writeFreeJointPoseAndZeroVelocity } from "@so101/lib/sim/kinematic-prop-drag";
import { vecGet, vecSet } from "@so101/lib/sim/vec-mujoco";
import { createMujocoSimulation } from "@so101/lib/sim/mujoco-bootstrap";
import { normalizePhysicsError } from "@so101/lib/sim/mujoco-wasm-loader";
import type { SimInstance } from "@so101/lib/sim/sim-instance";
import { SO101_DEFAULT_OLD, SO101_LIMITS_NEW, SO101_LIMITS_OLD } from "@so101/lib/sim/so101-calibration";

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

function SimHud() {
  const status = useSimStore((s) => s.status);
  const simTime = useSimStore((s) => s.simTime);
  const qpos = useSimStore((s) => s.qpos);

  const statusColor =
    status === "ready"
      ? "text-emerald-400"
      : status === "error"
        ? "text-red-400"
        : "text-amber-400";

  return (
    <div className="pointer-events-none absolute left-4 top-36 z-10 max-w-[min(100%-2rem,20rem)] space-y-0.5 font-mono text-[11px] leading-snug text-slate-500 md:top-28">
      <p>
        status: <span className={statusColor}>{status}</span>
      </p>
      <p>t = {simTime.toFixed(3)} s</p>
      {qpos.length > 0 && (
        <p className="max-w-xs truncate">
          q = [{qpos.map((v) => v.toFixed(2)).join(", ")}]
        </p>
      )}
    </div>
  );
}

export function SimulatorCanvas() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const simRef = useRef<SimInstance | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const robotConfig = useRobotStore((s) => s.robotConfig);
  const setStatus = useSimStore((s) => s.setStatus);
  const sceneObjects = useObjectStore((s) => s.objects);

  const propsModelKey = useMemo(() => {
    const ids = sceneObjects.map((o) => o.id).sort();
    return ids.join("|");
  }, [sceneObjects]);

  // Quick calibration switch for debugging visual alignment.
  // Use: /simulator?calib=old
  const calibMode =
    typeof window !== "undefined" && new URLSearchParams(window.location.search).get("calib") === "old"
      ? "old"
      : "new";

  const activeLimits = calibMode === "old" ? SO101_LIMITS_OLD : SO101_LIMITS_NEW;
  const activeDefaultPose = calibMode === "old" ? SO101_DEFAULT_OLD : robotConfig.defaultPose;

  const initSim = useCallback(async () => {
    setStatus("loading");
    setLoadError(null);
    try {
      const mjcfPath = calibMode === "old" ? "/robots/so101/scene_old_calib.xml" : robotConfig.mjcfPath;
      const sceneObjectsNow = useObjectStore.getState().objects;
      const storeIdsKey = sceneObjectsNow
        .map((o) => o.id)
        .sort()
        .join("|");
      if (process.env.NODE_ENV !== "production" && storeIdsKey !== propsModelKey) {
        console.warn("[SimulatorCanvas] object id key drift vs store", { storeIdsKey, propsModelKey });
      }
      const simulation = await createMujocoSimulation({
        mjcfPath,
        sceneObjects: sceneObjectsNow,
        robotConfig,
        activeDefaultPose,
      });
      simRef.current = simulation;
      setStatus("ready");
    } catch (err) {
      const msg = normalizePhysicsError(err instanceof Error ? err.message : String(err));
      setLoadError(msg);
      setStatus("error");
    }
  }, [robotConfig, setStatus, calibMode, activeDefaultPose, propsModelKey]);

  useEffect(() => {
    void initSim();
    return () => {
      const sim = simRef.current;
      simRef.current = null;
      if (!sim) return;
      const data = sim.data as { delete?: () => void };
      const model = sim.model as { delete?: () => void };
      setTimeout(() => {
        try {
          data?.delete?.();
          model?.delete?.();
        } catch {
          /* ignore WASM teardown errors */
        }
      }, 0);
    };
  }, [initSim]);

  useEffect(() => {
    if (!mountRef.current) return;

    const container = mountRef.current;
    const width = container.clientWidth || 800;
    const height = container.clientHeight || 600;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#020617");

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.01, 20);
    /** Initial orbit offset — camera distance ×1.45 from target (was ×1.28) for a wider view. */
    const orbitTarget = new THREE.Vector3(0, 0.2, 0);
    const camOffset = new THREE.Vector3(0.55, 0.35, 0.45).sub(orbitTarget).multiplyScalar(1.45);
    camera.position.copy(orbitTarget).add(camOffset);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.target.copy(orbitTarget);

    scene.add(new THREE.AmbientLight(0xffffff, 0.5));
    const key = new THREE.DirectionalLight(0xffffff, 1.4);
    key.position.set(3, 6, 3);
    scene.add(key);

    const fill = new THREE.DirectionalLight(0xffffff, 0.35);
    fill.position.set(-3, 2, -3);
    scene.add(fill);

    const grid = new THREE.GridHelper(10, 100, "#334155", "#1e293b");
    grid.position.y = -0.001;
    scene.add(grid);

    const yellowMat = new THREE.MeshStandardMaterial({
      color: "#f4d23c",
      metalness: 0.25,
      roughness: 0.55,
    });
    const darkMat = new THREE.MeshStandardMaterial({
      color: "#20242b",
      metalness: 0.45,
      roughness: 0.35,
    });

    const robot = new THREE.Group();
    // STL assets are authored in a different up-axis than Three.js expects.
    // The sign here determines whether the whole arm appears flipped/upside-down.
    robot.rotation.x = -Math.PI / 2;
    // Sit on/near the grid plane (STL mesh bbox extends below this root).
    robot.position.y = 0.02;
    scene.add(robot);
    const shoulderPivot = new THREE.Group();
    shoulderPivot.position.set(0.0388353, 0, 0.0624);
    robot.add(shoulderPivot);

    const shoulderLiftPivot = new THREE.Group();
    shoulderLiftPivot.position.set(-0.0303992, -0.0182778, -0.0542);
    shoulderPivot.add(shoulderLiftPivot);

    const elbowPivot = new THREE.Group();
    elbowPivot.position.set(-0.11257, -0.028, 0);
    shoulderLiftPivot.add(elbowPivot);

    const wristFlexPivot = new THREE.Group();
    wristFlexPivot.position.set(-0.1349, 0.0052, 0);
    elbowPivot.add(wristFlexPivot);

    const wristRollPivot = new THREE.Group();
    wristRollPivot.position.set(0, -0.0611, 0.0181);
    wristFlexPivot.add(wristRollPivot);

    const gripperPivot = new THREE.Group();
    gripperPivot.position.set(0.0202, 0.0188, -0.0234);
    wristRollPivot.add(gripperPivot);

    const checkpointMaterial = new THREE.MeshStandardMaterial({
      color: "#38bdf8",
      emissive: "#082f49",
      roughness: 0.35,
      metalness: 0.25,
    });
    const checkpointGeometry = new THREE.SphereGeometry(0.012, 12, 12);
    const jointCheckpoints: Array<{ jointIndex: number; node: THREE.Object3D; mesh: THREE.Mesh }> = [
      { jointIndex: 0, node: shoulderPivot, mesh: new THREE.Mesh(checkpointGeometry, checkpointMaterial) },
      { jointIndex: 1, node: shoulderLiftPivot, mesh: new THREE.Mesh(checkpointGeometry, checkpointMaterial) },
      { jointIndex: 2, node: elbowPivot, mesh: new THREE.Mesh(checkpointGeometry, checkpointMaterial) },
      { jointIndex: 3, node: wristFlexPivot, mesh: new THREE.Mesh(checkpointGeometry, checkpointMaterial) },
      { jointIndex: 4, node: wristRollPivot, mesh: new THREE.Mesh(checkpointGeometry, checkpointMaterial) },
      { jointIndex: 5, node: gripperPivot, mesh: new THREE.Mesh(checkpointGeometry, checkpointMaterial) },
    ];
    for (const cp of jointCheckpoints) {
      cp.mesh.userData.jointIndex = cp.jointIndex;
      cp.node.add(cp.mesh);
    }

    const robotColliders: Array<{ node: THREE.Object3D; radius: number }> = [
      { node: shoulderPivot, radius: 0.06 },
      { node: shoulderLiftPivot, radius: 0.055 },
      { node: elbowPivot, radius: 0.05 },
      { node: wristFlexPivot, radius: 0.045 },
      { node: wristRollPivot, radius: 0.04 },
      { node: gripperPivot, radius: 0.035 },
    ];

    const objectLayer = new THREE.Group();
    scene.add(objectLayer);
    const objectMeshes = new Map<string, THREE.Mesh>();
    const objectVelocities = new Map<string, THREE.Vector3>();
    let graspedObjectId: string | null = null;
    let graspStableTime = 0;
    let graspReleaseCooldown = 0;
    /** When MuJoCo grasp welds are active, which object id has its equality constraint enabled */
    let graspEqActiveId: string | null = null;
    const mjQuatMap = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2);
    const geomTmpPos = new THREE.Vector3();
    const geomTmpQuat = new THREE.Quaternion();

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const dragHit = new THREE.Vector3();
    const tmpVecA = new THREE.Vector3();
    const tmpVecB = new THREE.Vector3();
    const tmpVecC = new THREE.Vector3();
    const tmpQuat = new THREE.Quaternion();
    let draggingObjectId: string | null = null;
    let draggingJointIndex: number | null = null;
    let lastPointerX = 0;
    let lastPointerY = 0;

    const makeObjectMesh = (obj: SceneObject): THREE.Mesh => {
      let geometry: THREE.BufferGeometry;
      if (obj.type === "ball") {
        geometry = new THREE.SphereGeometry(obj.scale.x, 24, 24);
      } else if (obj.type === "cylinder" || obj.type === "pen" || obj.type === "penholder") {
        geometry = new THREE.CylinderGeometry(obj.scale.x, obj.scale.z, obj.scale.y, 20);
      } else {
        geometry = new THREE.BoxGeometry(obj.scale.x, obj.scale.y, obj.scale.z);
      }
      const material = new THREE.MeshStandardMaterial({
        color: obj.color,
        metalness: obj.type === "pen" ? 0.6 : 0.15,
        roughness: obj.type === "pen" ? 0.3 : 0.65,
      });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData.objectId = obj.id;
      return mesh;
    };

    const syncObjectMeshes = (objects: SceneObject[], syncPoseFromStore: boolean) => {
      const nextIds = new Set(objects.map((obj) => obj.id));
      for (const [id, mesh] of objectMeshes) {
        if (nextIds.has(id)) continue;
        objectLayer.remove(mesh);
        mesh.geometry.dispose();
        if (Array.isArray(mesh.material)) mesh.material.forEach((m) => m.dispose());
        else mesh.material.dispose();
        objectMeshes.delete(id);
        objectVelocities.delete(id);
      }

      for (const obj of objects) {
        let mesh = objectMeshes.get(obj.id);
        if (!mesh) {
          mesh = makeObjectMesh(obj);
          objectMeshes.set(obj.id, mesh);
          objectLayer.add(mesh);
        }
        if (syncPoseFromStore) {
          mesh.position.set(obj.position.x, obj.position.y, obj.position.z);
          mesh.rotation.set(obj.rotation.x, obj.rotation.y, obj.rotation.z);
          mesh.scale.set(1, 1, 1);
        }
        const mat = mesh.material as THREE.MeshStandardMaterial;
        mat.emissive.set(obj.selected ? "#1e3a8a" : "#000000");
      }
    };

    const worldToPointer = (event: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
    };

    const updateDragPlaneHeight = () => {
      dragPlane.constant = 0;
    };

    const onPointerDown = (event: PointerEvent) => {
      worldToPointer(event);
      const checkpointMeshes = jointCheckpoints.map((cp) => cp.mesh);
      const hits = raycaster.intersectObjects([...checkpointMeshes, ...objectMeshes.values()], false);
      if (hits.length === 0) return;
      const first = hits[0]?.object as THREE.Object3D | undefined;
      if (!first) return;

      const maybeJointIndex = first.userData.jointIndex;
      if (typeof maybeJointIndex === "number") {
        draggingJointIndex = maybeJointIndex;
        controls.enabled = false;
        lastPointerX = event.clientX;
        lastPointerY = event.clientY;
        return;
      }

      const id = String(first.userData.objectId ?? "");
      if (!id) return;
      draggingObjectId = id;
      controls.enabled = false;
      useObjectStore.getState().setSelected(id);
      updateDragPlaneHeight();
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!draggingObjectId && draggingJointIndex === null) return;

      if (draggingJointIndex !== null) {
        const dx = event.clientX - lastPointerX;
        const dy = event.clientY - lastPointerY;
        lastPointerX = event.clientX;
        lastPointerY = event.clientY;
        const delta = (dx - dy) * 0.006;
        const state = useRobotStore.getState();
        const limits = state.robotConfig.jointLimits;
        const q = [...state.jointOverrides];
        const [min, max] = limits[draggingJointIndex] ?? [-Math.PI, Math.PI];
        q[draggingJointIndex] = clamp((q[draggingJointIndex] ?? 0) + delta, min, max);
        state.setJointOverrides(q);
        return;
      }

      worldToPointer(event);
      if (!raycaster.ray.intersectPlane(dragPlane, dragHit)) return;

      if (draggingObjectId) {
        const obj = useObjectStore.getState().objects.find((entry) => entry.id === draggingObjectId);
        if (!obj) return;
        useObjectStore.getState().updateTransform(draggingObjectId, {
          position: { x: dragHit.x, y: Math.max(obj.scale.y * 0.5, dragHit.y), z: dragHit.z },
          velocity: { x: 0, y: 0, z: 0 },
        });
      }
    };

    const onPointerUp = () => {
      draggingObjectId = null;
      draggingJointIndex = null;
      controls.enabled = true;
    };

    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerup", onPointerUp);
    renderer.domElement.addEventListener("pointerleave", onPointerUp);

    const wxyzToQuaternion = (w: number, x: number, y: number, z: number) =>
      new THREE.Quaternion(x, y, z, w);

    // Baseline orientations for each joint frame, copied from MJCF body quats at qpos=0.
    // We apply joint angles as a local +Z rotation on top of these baseline quats.
    const shoulderPivotBaseQuat = wxyzToQuaternion(3.56167e-16, 1.22818e-15, -1, -4.14635e-16);
    const shoulderLiftPivotBaseQuat = wxyzToQuaternion(0.5, -0.5, -0.5, -0.5);
    const elbowPivotBaseQuat = wxyzToQuaternion(0.707107, -5.98613e-17, -2.58051e-17, 0.707107);
    const wristFlexPivotBaseQuat = wxyzToQuaternion(0.707107, 9.58722e-16, -7.51313e-16, -0.707107);
    const wristRollPivotBaseQuat = wxyzToQuaternion(0.0172091, -0.0172091, 0.706897, 0.706897);
    const gripperPivotBaseQuat = wxyzToQuaternion(0.707107, 0.707107, -1.85362e-08, 1.85362e-08);

    const zAxis = new THREE.Vector3(0, 0, 1);
    const tmpRotQuat = new THREE.Quaternion();
    const applyJointZ = (obj: THREE.Object3D, baseQuat: THREE.Quaternion, angle: number) => {
      tmpRotQuat.setFromAxisAngle(zAxis, angle);
      obj.quaternion.copy(baseQuat).multiply(tmpRotQuat);
    };
    const stlLoader = new STLLoader();

    const addStl = (
      parent: THREE.Object3D,
      file: string,
      material: THREE.Material,
      pos: [number, number, number],
      quatWxyz: [number, number, number, number]
    ) =>
      new Promise<void>((resolve, reject) => {
        stlLoader.load(
          `/robots/so101/meshes/${file}`,
          (geometry) => {
            const mesh = new THREE.Mesh(geometry, material);
            mesh.castShadow = true;
            mesh.receiveShadow = true;
            mesh.position.set(pos[0], pos[1], pos[2]);
            mesh.quaternion.copy(
              wxyzToQuaternion(quatWxyz[0], quatWxyz[1], quatWxyz[2], quatWxyz[3])
            );
            parent.add(mesh);
            resolve();
          },
          undefined,
          (err) => reject(err)
        );
      });

    void Promise.all([
      addStl(robot, "base_motor_holder_so101_v1.stl", yellowMat, [-0.00636471, -0.00009944, -0.0024], [0.5, 0.5, 0.5, 0.5]),
      addStl(robot, "base_so101_v2.stl", yellowMat, [-0.00636471, 0, -0.0024], [0.5, 0.5, 0.5, 0.5]),
      addStl(robot, "waveshare_mounting_plate_so101_v2.stl", yellowMat, [-0.0309827, -0.00019944, 0.0474], [0.5, 0.5, 0.5, 0.5]),
      addStl(shoulderPivot, "motor_holder_so101_base_v1.stl", yellowMat, [-0.0675992, -0.000177759, 0.0158499], [0.5, 0.5, -0.5, 0.5]),
      addStl(shoulderPivot, "rotation_pitch_so101_v1.stl", yellowMat, [0.0122008, 0.0000222413, 0.0464], [0.707107, -0.707107, 0, 0]),
      addStl(shoulderLiftPivot, "upper_arm_so101_v1.stl", yellowMat, [-0.065085, 0.012, 0.0182], [0, 1, 0, 0]),
      addStl(elbowPivot, "under_arm_so101_v1.stl", yellowMat, [-0.0648499, -0.032, 0.0182], [0, 1, 0, 0]),
      addStl(elbowPivot, "motor_holder_so101_wrist_v1.stl", yellowMat, [-0.0648499, -0.032, 0.018], [3.92687e-16, -1, -1.9186e-15, -6.38378e-16]),
      addStl(wristFlexPivot, "wrist_roll_pitch_so101_v2.stl", yellowMat, [0, -0.028, 0.0181], [0.5, -0.5, -0.5, -0.5]),
      addStl(wristRollPivot, "wrist_roll_follower_so101_v1.stl", yellowMat, [0, -0.000218214, 0.000949706], [0, 1, 0, 0]),
      addStl(gripperPivot, "moving_jaw_so101_v1.stl", yellowMat, [0, 0, 0.0189], [1, 0, 0, 0]),
      addStl(robot, "sts3215_03a_v1.stl", darkMat, [0.0263353, 0, 0.0437], [1, 0, 0, 0]),
      addStl(shoulderPivot, "sts3215_03a_v1.stl", darkMat, [-0.0303992, 0.000422241, -0.0417], [0.5, 0.5, 0.5, -0.5]),
      addStl(shoulderLiftPivot, "sts3215_03a_v1.stl", darkMat, [-0.11257, -0.0155, 0.0187], [0, -0.707107, 0.707107, 0]),
      addStl(elbowPivot, "sts3215_03a_v1.stl", darkMat, [-0.1224, 0.0052, 0.0187], [0, 0, 1, 0]),
      addStl(wristFlexPivot, "sts3215_03a_no_horn_v1.stl", darkMat, [0, -0.0424, 0.0306], [0.5, 0.5, 0.5, -0.5]),
    ]).catch((err) => {
      console.error("SO-101 mesh loading failed:", err);
      setLoadError((prev) => prev ?? "SO-101 meshes failed to load.");
    });

    const onResize = () => {
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 600;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    let raf = 0;
    let lastT = performance.now();
    const fixedDt = 0.002; // matches SO-101 MJCF timestep
    let motionAccumulator = 0;
    let recordAccumulator = 0;
    const loop = (t: number) => {
      const { speedMultiplier } = useSimStore.getState();
      const mj = simRef.current;
      const dtWall = Math.min((t - lastT) / 1000, 0.1);
      lastT = t;
      const dtReal = dtWall * speedMultiplier;

      const motionForAdvance = useMotionStore.getState();
      // Replay advances in wall time so clip FPS is correct even when sim speed is low.
      if (motionForAdvance.clip && motionForAdvance.status === "playing" && dtWall > 0) {
        motionAccumulator += dtWall;
        const frameDt = 1 / Math.max(motionForAdvance.clip.fps, 1e-6);
        while (motionAccumulator >= frameDt) {
          useMotionStore.getState().advance();
          motionAccumulator -= frameDt;
        }
      } else {
        motionAccumulator = 0;
      }

      // While a clip is playing, drive robot store from the clip so sliders/HUD match and manual pose is consistent after stop.
      const motionSync = useMotionStore.getState();
      if (motionSync.clip && motionSync.status === "playing" && !motionSync.recording) {
        syncRobotJointsFromClipFrame(motionSync.clip, motionSync.frameIndex);
      }

      const { jointOverrides } = useRobotStore.getState();
      const desiredQpos: number[] | null = jointOverrides;
      const motion = useMotionStore.getState();

      const objects = useObjectStore.getState().objects;
      const useMjProps = Boolean(mj?.propGeomIds && mj.propGeomIds.size > 0);
      syncObjectMeshes(objects, !useMjProps);

      let hudQpos: number[] = [];
      if (mj) {
        const dataVecs = mj.data as { ctrl: unknown; qpos: unknown; qvel?: unknown; ncon?: number; contact?: unknown };
        const clampedDesiredQ =
          desiredQpos &&
          activeLimits.map(([min, max], i) => clamp(desiredQpos[i] ?? 0, min, max));

        // Robot: write both qpos and ctrl each frame. Pure ctrl-first is ideal for MuJoCo actuators,
        // but mujoco-js builds here do not advance joint qpos reliably from ctrl alone for UI sliders,
        // so we keep kinematic qpos in sync (same pattern as before the ctrl-only experiment).
        if (clampedDesiredQ) {
          const n = Math.min(clampedDesiredQ.length, mj.jointQposAddrs.length, mj.actuatorCtrlIdxs.length);
          for (let i = 0; i < n; i++) {
            vecSet(dataVecs.qpos, mj.jointQposAddrs[i], clampedDesiredQ[i]!);
            vecSet(dataVecs.ctrl, mj.actuatorCtrlIdxs[i], clampedDesiredQ[i]!);
          }
        }

        // Manual object dragging: kinematic free-joint pose (see kinematic-prop-drag.ts).
        if (useMjProps && draggingObjectId) {
          const dragged = objects.find((o) => o.id === draggingObjectId);
          const free = mj.propFreeJoint.get(draggingObjectId);
          if (dragged && free) {
            const mjPos = threeVecToMjVec({
              x: dragHit.x,
              y: Math.max(dragged.scale.y * 0.5, dragHit.y),
              z: dragHit.z,
            });
            const preservedQuat = readMjFreeJointQuat(dataVecs.qpos, vecGet, free.qposAdr);
            writeFreeJointPoseAndZeroVelocity(
              dataVecs.qpos,
              dataVecs.qvel,
              vecSet,
              free.qposAdr,
              free.dofAdr,
              mjPos,
              preservedQuat
            );

            if (graspEqActiveId === draggingObjectId) {
              const neq = readModelNeq(mj.model);
              setEqActiveAll(mj.data, neq, 0);
              const released = mj.propFreeJoint.get(draggingObjectId);
              if (released) dampReleasePropVelocityWorldMj(mj.data, released.dofAdr);
              graspEqActiveId = null;
              graspedObjectId = null;
            }
          }
        }

        mj.mujoco.mj_forward(mj.model, mj.data);

        const gripperJoint = useRobotStore.getState().jointOverrides[5] ?? 0;
        const gripperClosed = gripperJoint < GRIPPER_HINGE_CLOSED_BELOW;
        const gripperOpen = gripperJoint > GRIPPER_HINGE_OPEN_ABOVE;

        // Apply grasp weld *before* mj_step: stepping while the jaw opens but the weld is still
        // active drives huge constraint impulses and can eject props out of view when released.
        if (useMjProps) {
          const neq = readModelNeq(mj.model);
          if (gripperOpen) {
            if (graspEqActiveId) {
              const releasedId = graspEqActiveId;
              setEqActiveAll(mj.data, neq, 0);
              const released = mj.propFreeJoint.get(releasedId);
              if (released) dampReleasePropVelocityWorldMj(mj.data, released.dofAdr);
              graspEqActiveId = null;
              graspedObjectId = null;
            }
          } else if (gripperClosed && !graspEqActiveId && mj.jawGeomId >= 0) {
            const ncon = typeof dataVecs.ncon === "number" ? dataVecs.ncon : Number(dataVecs.ncon) || 0;
            const contactVec = dataVecs.contact as { size?: () => number; get?: (i: number) => unknown } | undefined;
            const best = findBestGraspCandidateFromContacts({
              jawGeomId: mj.jawGeomId,
              propGeomIds: mj.propGeomIds,
              draggingObjectId,
              ncon,
              contactVec,
              maxPenetration: GRASP_CONTACT_MAX_PENETRATION_M,
            });

            if (best) {
              const eqIdx = mj.graspEqIdx.get(best.id);
              if (typeof eqIdx === "number" && eqIdx >= 0) {
                setEqActiveAll(mj.data, neq, 0);
                const eqVec = (mj.data as { eq_active?: unknown }).eq_active;
                if (eqVec) vecSet(eqVec, eqIdx, 1);
                graspEqActiveId = best.id;
                graspedObjectId = best.id;
              }
            }
          }
        }

        if (useMjProps) {
          mj.mujoco.mj_forward(mj.model, mj.data);
        }

        if (dtReal > 0) {
          const rawSteps = Math.round(dtReal / fixedDt);
          const steps = Math.min(MJ_SUBSTEP_CAP_PER_FRAME, Math.max(1, rawSteps));
          // `mj_step1`/`mj_step2` (when exported) help when control must run mid-pipeline; here `ctrl`
          // is set before forward, so plain `mj_step` matches this WASM build.
          for (let i = 0; i < steps; i++) mj.mujoco.mj_step(mj.model, mj.data);
        }

        if (useMjProps) {
          mj.mujoco.mj_forward(mj.model, mj.data);

          for (const obj of objects) {
            const mesh = objectMeshes.get(obj.id);
            const geomId = mj.propGeomIds.get(obj.id);
            if (!mesh || typeof geomId !== "number" || geomId < 0) continue;
            geomXyzFromMj(mj.data, geomId, geomTmpPos);
            mesh.position.copy(geomTmpPos);
            geomQuatFromMj(mj.data, geomId, mjQuatMap, geomTmpQuat);
            mesh.quaternion.copy(geomTmpQuat);
          }
        }

        const qposVec = dataVecs.qpos;
        const qposForJoints = mj.jointQposAddrs.map((addr) => vecGet(qposVec, addr));
        const visualQ = clampedDesiredQ ?? qposForJoints;
        hudQpos = visualQ.slice(0, 6);
        useSimStore.getState().setQpos(hudQpos);
        if (dtReal > 0) useSimStore.getState().tickSimTime(dtReal);

        if (motion.recording && dtReal > 0) {
          recordAccumulator += dtReal;
          const frameDt = 1 / Math.max(motion.recordFps, 1e-6);
          while (recordAccumulator >= frameDt) {
            motion.appendRecordingFrame(hudQpos);
            recordAccumulator -= frameDt;
          }
        } else {
          recordAccumulator = 0;
        }

        const q = visualQ;
        applyJointZ(shoulderPivot, shoulderPivotBaseQuat, q[0] ?? 0);
        applyJointZ(shoulderLiftPivot, shoulderLiftPivotBaseQuat, q[1] ?? 0);
        applyJointZ(elbowPivot, elbowPivotBaseQuat, q[2] ?? 0);
        applyJointZ(wristFlexPivot, wristFlexPivotBaseQuat, q[3] ?? 0);
        applyJointZ(wristRollPivot, wristRollPivotBaseQuat, q[4] ?? 0);
        applyJointZ(gripperPivot, gripperPivotBaseQuat, q[5] ?? 0);
      } else {
        const qSource = desiredQpos ?? jointOverrides;
        const q = activeLimits.map(([min, max], i) => clamp(qSource[i] ?? 0, min, max));
        applyJointZ(shoulderPivot, shoulderPivotBaseQuat, q[0] ?? 0);
        applyJointZ(shoulderLiftPivot, shoulderLiftPivotBaseQuat, q[1] ?? 0);
        applyJointZ(elbowPivot, elbowPivotBaseQuat, q[2] ?? 0);
        applyJointZ(wristFlexPivot, wristFlexPivotBaseQuat, q[3] ?? 0);
        applyJointZ(wristRollPivot, wristRollPivotBaseQuat, q[4] ?? 0);
        applyJointZ(gripperPivot, gripperPivotBaseQuat, q[5] ?? 0);

        hudQpos = q.slice(0, 6);
        useSimStore.getState().setQpos(hudQpos);

        if (motion.recording && dtReal > 0) {
          recordAccumulator += dtReal;
          const frameDt = 1 / Math.max(motion.recordFps, 1e-6);
          while (recordAccumulator >= frameDt) {
            motion.appendRecordingFrame(hudQpos);
            recordAccumulator -= frameDt;
          }
        } else {
          recordAccumulator = 0;
        }
      }

      gripperPivot.getWorldPosition(dragHit);

      if (!useMjProps) {
        // Physics approximation for scene objects (gravity + solid collisions + grasp/push).
        const objectState = useObjectStore.getState();
        const runtimeObjects = objectState.objects
          .map((obj) => {
            const mesh = objectMeshes.get(obj.id);
            if (!mesh) return null;
            const vel = objectVelocities.get(obj.id) ?? new THREE.Vector3(0, 0, 0);
            objectVelocities.set(obj.id, vel);
            return { obj, mesh, vel };
          })
          .filter((entry): entry is { obj: SceneObject; mesh: THREE.Mesh; vel: THREE.Vector3 } => entry !== null);

        const gripperJoint = useRobotStore.getState().jointOverrides[5] ?? 0;
        const gripperClosed = gripperJoint < GRIPPER_HINGE_CLOSED_BELOW;
        const gripperOpen = gripperJoint > GRIPPER_HINGE_OPEN_ABOVE;
        gripperPivot.getWorldQuaternion(tmpQuat);
        const gripForward = tmpVecA.set(0, -1, 0).applyQuaternion(tmpQuat).normalize();
        const gripPoint = tmpVecB.copy(dragHit).addScaledVector(gripForward, 0.035);
        const robotColliderWorld = robotColliders.map((c) => ({
          center: c.node.getWorldPosition(new THREE.Vector3()),
          radius: c.radius,
        }));

        if (graspReleaseCooldown > 0) {
          graspReleaseCooldown = Math.max(0, graspReleaseCooldown - dtReal);
        }

        let bestGraspCandidate: { id: string; dist: number } | null = null;

        for (const entry of runtimeObjects) {
          const { obj, mesh, vel } = entry;
          if (draggingObjectId === obj.id) continue;

          const toGrip = tmpVecA.subVectors(gripPoint, mesh.position);
          const distToGrip = toGrip.length();
          const canGrasp = distToGrip < obj.radius + 0.022;

          if (graspedObjectId === obj.id) {
            if (gripperOpen || distToGrip > obj.radius + 0.08) {
              graspedObjectId = null;
              graspStableTime = 0;
              graspReleaseCooldown = FALLBACK_GRASP_RELEASE_COOLDOWN_SEC;
              tmpVecC.copy(toGrip).normalize();
              vel.addScaledVector(tmpVecC, 0.12);
            } else if (gripperClosed) {
              mesh.position.lerp(gripPoint, 0.22);
              vel.multiplyScalar(0.85);
            }
          } else {
            if (gripperClosed && canGrasp && graspReleaseCooldown <= 0) {
              if (!bestGraspCandidate || distToGrip < bestGraspCandidate.dist) {
                bestGraspCandidate = { id: obj.id, dist: distToGrip };
              }
            }

            // Gravity.
            vel.y -= 4.2 * dtReal;
            vel.multiplyScalar(0.992);
            mesh.position.addScaledVector(vel, Math.min(dtReal * 60, 1));

            // Floor collision.
            const floorY = Math.max(obj.scale.y * 0.5, obj.radius);
            if (mesh.position.y < floorY) {
              mesh.position.y = floorY;
              vel.y *= -0.22;
              vel.x *= 0.9;
              vel.z *= 0.9;
            }

            // Robot solid collisions and pushing.
            for (const collider of robotColliderWorld) {
              const delta = tmpVecC.subVectors(mesh.position, collider.center);
              const dist = Math.max(delta.length(), 1e-6);
              const minDist = obj.radius + collider.radius;
              if (dist >= minDist) continue;
              const penetration = minDist - dist;
              const n = tmpVecA.copy(delta).multiplyScalar(1 / dist);
              mesh.position.addScaledVector(n, penetration);
              const push = Math.min(2.4 * penetration, 0.35);
              vel.addScaledVector(n, push * dtReal);
            }
          }
        }

        if (!graspedObjectId && gripperClosed && bestGraspCandidate && graspReleaseCooldown <= 0) {
          graspStableTime += dtReal;
          if (graspStableTime > FALLBACK_GRASP_STABLE_SEC) {
            graspedObjectId = bestGraspCandidate.id;
            graspStableTime = 0;
          }
        } else if (!gripperClosed || graspReleaseCooldown > 0) {
          graspStableTime = 0;
        }

        // Object-object solid collision resolution.
        for (let i = 0; i < runtimeObjects.length; i++) {
          for (let j = i + 1; j < runtimeObjects.length; j++) {
            const a = runtimeObjects[i];
            const b = runtimeObjects[j];
            if (draggingObjectId === a.obj.id || draggingObjectId === b.obj.id) continue;
            const delta = tmpVecC.subVectors(a.mesh.position, b.mesh.position);
            const dist = Math.max(delta.length(), 1e-6);
            const minDist = a.obj.radius + b.obj.radius;
            if (dist >= minDist) continue;
            const n = tmpVecA.copy(delta).multiplyScalar(1 / dist);
            const penetration = minDist - dist;
            a.mesh.position.addScaledVector(n, penetration * 0.5);
            b.mesh.position.addScaledVector(n, -penetration * 0.5);

            const relVel = tmpVecB.subVectors(a.vel, b.vel);
            const vn = relVel.dot(n);
            const bias = Math.max(0, penetration - 0.0005) * 6;
            let impulse = -(vn + bias);
            if (impulse > 0) impulse = 0;
            impulse = Math.max(impulse, -0.35);
            const invMassA = 1 / Math.max(a.obj.mass, 0.05);
            const invMassB = 1 / Math.max(b.obj.mass, 0.05);
            const denom = invMassA + invMassB;
            const jImpulse = impulse / denom;
            a.vel.addScaledVector(n, jImpulse * invMassA);
            b.vel.addScaledVector(n, -jImpulse * invMassB);
          }
        }

        // Write back to store.
        for (const { obj, mesh, vel } of runtimeObjects) {
          objectState.updateTransform(obj.id, {
            position: { x: mesh.position.x, y: mesh.position.y, z: mesh.position.z },
            velocity: { x: vel.x, y: vel.y, z: vel.z },
          });
        }
      }

      controls.update();
      renderer.render(scene, camera);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      renderer.domElement.removeEventListener("pointerleave", onPointerUp);
      controls.dispose();

      const domEl = renderer.domElement;
      const heavyDispose = () => {
        renderer.dispose();
        scene.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry.dispose();
            if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
            else obj.material.dispose();
          }
        });
        if (domEl.parentNode === container) container.removeChild(domEl);
      };

      // Defer GPU/mesh teardown until after the current frame so the next route can paint first.
      setTimeout(heavyDispose, 0);
    };
  }, [activeLimits]);

  return (
    <div className="relative h-full w-full bg-[var(--color-background)]">
      {loadError && (
        <div className="absolute inset-x-0 bottom-44 z-10 mx-auto max-w-md px-6">
          <div className="rounded-lg border border-amber-800/50 bg-amber-950/80 p-3 backdrop-blur-sm">
            <p className="text-xs font-semibold text-amber-300">
              Physics engine not loaded — showing fallback visualisation
            </p>
            <p className="mt-1 text-[10px] text-amber-400/70">{loadError}</p>
          </div>
        </div>
      )}

      <div ref={mountRef} className="h-full w-full" />

      <SimHud />
    </div>
  );
}
