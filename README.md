<div align="center">

# Robo Physics Simulator

**Browser-based MuJoCo physics simulator for the SO-101 open-source robot arm**

[![Live Demo](https://img.shields.io/badge/Live_Demo-robo--simulator--peach.vercel.app-violet?style=for-the-badge)](https://robo-simulator-peach.vercel.app/)
[![MuJoCo](https://img.shields.io/badge/Physics-MuJoCo_WASM-059669?style=for-the-badge&logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCI+PHBhdGggZmlsbD0iI2ZmZiIgZD0iTTEyIDJMMTMuMDkgOC4yNkwyMCA5TDEzLjA5IDE1Ljc0TDEyIDIyTDEwLjkxIDE1Ljc0TDQgOUwxMC45MSA4LjI2TDEyIDJaIi8+PC9zdmc+)](https://mujoco.org/)
[![Next.js](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![Three.js](https://img.shields.io/badge/Three.js-r171-000?style=for-the-badge&logo=three.js)](https://threejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

*Run full rigid-body robot simulation entirely in the browser — no backend, no install.*

[Try the live simulator →](https://robo-simulator-peach.vercel.app/)

</div>

---

<table>
<tr>
<td width="22%" align="center" valign="top">
<br/>
<img src="https://raw.githubusercontent.com/TheRobotStudio/SO-ARM100/main/media/SO101_Follower.webp" alt="SO-101 Follower Arm" width="180"/>
<br/><br/>
<sub><b>SO-101 Follower</b><br/>Real hardware reference<br/>
<a href="https://github.com/TheRobotStudio/SO-ARM100">TheRobotStudio/SO-ARM100</a></sub>
</td>
<td width="56%" valign="top">

## What is this?

**Robo Physics Simulator** is a standalone web app that simulates the [**SO-101**](https://huggingface.co/docs/lerobot/so101) (Standard Open Arm 101) — an open-source 6-DOF teleoperation robot arm built by [The Robot Studio](https://www.therobotstudio.com) in collaboration with [Hugging Face LeRobot](https://huggingface.co/lerobot).

The simulator loads the official **MJCF model** (MuJoCo XML + STL meshes) derived from the CAD assembly, runs **MuJoCo WASM** physics in the browser, and renders the scene with **Three.js** — giving you joint control, motion replay, dynamic scene objects, and contact-based grasping without any server-side compute.

**Live app:** [robo-simulator-peach.vercel.app](https://robo-simulator-peach.vercel.app/)

</td>
<td width="22%" align="center" valign="top">
<br/>
<img src="https://raw.githubusercontent.com/TheRobotStudio/SO-ARM100/main/media/SO101_Leader.webp" alt="SO-101 Leader Arm" width="180"/>
<br/><br/>
<sub><b>SO-101 Leader</b><br/>Teleoperation counterpart<br/>
<a href="https://huggingface.co/docs/lerobot/so101">LeRobot SO-101 docs</a></sub>
</td>
</tr>
</table>

---

## Features

| Feature | Description |
|---------|-------------|
| **MuJoCo WASM physics** | Full rigid-body simulation with contacts, equality constraints, and implicit integration (`timestep=0.002`, gravity, elliptic friction cone) |
| **SO-101 robot model** | Calibrated MJCF with 6 actuated joints — shoulder pan/lift, elbow flex, wrist flex/roll, parallel gripper |
| **3D mesh rendering** | STL meshes from the official menagerie model, synced each frame from MuJoCo `xpos` / `xquat` |
| **Joint sliders** | Real-time position control with calibrated joint limits (radians) |
| **Motion replay** | Built-in demo trajectories, JSON clip import/export, episode recording to browser storage |
| **Scene objects** | Spawn cuboids, cylinders, spheres, and pen props near the robot at runtime |
| **Grasp simulation** | Contact-based gripper detection with weld equality constraints for picked objects |
| **Orbit camera** | Drag to orbit, scroll to zoom — inspect reach and collisions from any angle |

---

## The SO-101 Robot

The SO-101 is a low-cost, 3D-printable robot arm designed for **embodied AI** research and **imitation learning** with the Hugging Face [LeRobot](https://github.com/huggingface/lerobot) stack.

<table>
<tr>
<td align="center" width="50%">
<img src="https://raw.githubusercontent.com/rabhishek100/so101-6dof-and-extended-versions/main/stl_files/so101_extended/S101_extended_assembled_mod.png" alt="SO-101 Extended Assembly" width="320"/>
<br/>
<sub>Extended-link SO-101 assembly render (community variant)</sub>
</td>
<td align="center" width="50%">
<img src="https://raw.githubusercontent.com/rabhishek100/so101-6dof-and-extended-versions/main/stl_files/so101_6dof/SO101_dof6_assembled_mod.png" alt="SO-101 6-DOF Assembly" width="320"/>
<br/>
<sub>6-DOF SO-101 assembly render (community variant)</sub>
</td>
</tr>
</table>

| Spec | Detail |
|------|--------|
| **DOF** | 6 (5 arm joints + parallel gripper) |
| **Motors** | Feetech STS3215 servos |
| **Reach** | ~420 mm |
| **Structure** | 3D-printed PLA/PETG parts + off-the-shelf hardware |
| **Simulation format** | MJCF (`scene.xml`) + STL collision/visual meshes |
| **Calibration** | New-calib (mid-range zero) — matches LeRobot defaults |
| **License** | Apache 2.0 (hardware + LeRobot ecosystem) |

> Hardware docs: [SO-101 Assembly Guide](https://huggingface.co/docs/lerobot/so101) · [SO-ARM100 GitHub](https://github.com/TheRobotStudio/SO-ARM100) · [MuJoCo Menagerie SO-101](https://github.com/google-deepmind/mujoco_menagerie)

---

## Tech Stack

### Core

| Layer | Technology | Role |
|-------|------------|------|
| **Framework** | [Next.js 15](https://nextjs.org/) + [React 19](https://react.dev/) | App shell, routing, SSR-safe dynamic imports |
| **Language** | [TypeScript 5](https://www.typescriptlang.org/) | End-to-end type safety |
| **Physics** | [MuJoCo](https://mujoco.org/) via [mujoco-js](https://www.npmjs.com/package/mujoco-js) | WASM rigid-body engine (`mj_step`, `mj_forward`, contacts) |
| **3D rendering** | [Three.js r171](https://threejs.org/) | WebGL scene graph, STL loader, orbit controls |
| **State** | [Zustand 5](https://zustand.docs.pmnd.rs/) | Robot joints, sim clock, motion clips, scene objects |
| **UI** | [Tailwind CSS 3](https://tailwindcss.com/) + [Radix UI](https://www.radix-ui.com/) | Sliders, selects, switches, tooltips |

### Why MuJoCo in the browser?

MuJoCo is the gold standard for contact-rich robot simulation. Running it via **WebAssembly** means:

- Physics runs **client-side** — zero server GPU/CPU cost at scale
- Same MJCF assets used in research (menagerie, LeRobot, Isaac-style pipelines)
- Deterministic substeps for stable gripper contact and prop interaction
- `Cross-Origin-Opener-Policy` + `Cross-Origin-Embedder-Policy` headers enable WASM threading/shared memory

---

## Technical Implementation

### Architecture overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        Browser (Client)                         │
├─────────────────────────────────────────────────────────────────┤
│  Next.js App Shell                                              │
│    └── SimulatorCanvas (Three.js render loop)                   │
│          ├── OrbitControls + STLLoader meshes                   │
│          ├── MuJoCo WASM (mujoco-js)                            │
│          │     ├── MjModel.loadFromXML(scene.xml)               │
│          │     ├── mj_step / mj_forward each frame              │
│          │     └── contact arrays → grasp detection             │
│          └── Zustand stores ← joint sliders, motion replay      │
├─────────────────────────────────────────────────────────────────┤
│  public/robots/so101/   MJCF + STL assets (static)              │
│  public/mujoco/         mujoco_wasm.js loader                   │
│  public/motion/demos/   Sample trajectory JSON clips            │
└─────────────────────────────────────────────────────────────────┘
```

### Physics pipeline

1. **Asset loading** — MJCF XML and referenced STL meshes are fetched from `/public/robots/so101/` and written into MuJoCo's in-memory virtual filesystem (Emscripten MEMFS).
2. **Scene composition** — Runtime-spawned props (boxes, cylinders, balls) are injected into the MJCF `<worldbody>` and optional weld equality constraints are added for grasping.
3. **Simulation step** — Each animation frame runs capped MuJoCo substeps (`mj_step`) with implicit-fast integration, elliptic friction cone, and configurable sim speed multiplier.
4. **State sync** — Joint `qpos` / geom `xpos`+`xquat` are read from MuJoCo and applied to Three.js mesh transforms.
5. **Grasp logic** — Gripper hinge angle + contact penetration thresholds trigger equality weld activation; release damps prop velocity to avoid jitter.

### 3D modeling pipeline

| Stage | Format | Source |
|-------|--------|--------|
| CAD design | Onshape | Original SO-101 mechanical design |
| Robot description | MJCF + URDF | [mujoco_menagerie](https://github.com/google-deepmind/mujoco_menagerie) / SO-ARM100 Simulation folder |
| Visual meshes | STL (`assets/`) | Per-link meshes: base, upper/under arm, wrist, gripper jaw |
| Collision | MuJoCo geoms | Mesh + primitive collision geoms with contype/conaffinity groups |
| Runtime props | Procedural MJCF | Cuboid, cylinder, sphere, pen — composed into scene XML at spawn time |

### Joint model

The simulator exposes six actuated joints matching the MJCF actuator order:

| Joint | Range (approx.) |
|-------|-----------------|
| `shoulder_pan` | ±110° |
| `shoulder_lift` | ±100° |
| `elbow_flex` | ±97° |
| `wrist_flex` | ±95° |
| `wrist_roll` | −157° … +163° |
| `gripper` | −10° … +100° (parallel jaw) |

Default home pose: tall reach configuration (`shoulder_lift −60°`, `wrist_flex 61.7°`, etc.) — aligned with built-in demo motion clips.

### Motion system

- **Built-in demos** — Procedurally generated and static JSON clips (e.g. full-range sweep)
- **Episode recorder** — Captures joint `qpos` at configurable FPS, exports JSON
- **Episode library** — Persisted in browser via Zustand + `localStorage`
- **Replay dock** — Play / pause / seek / loop transport with timeline scrubber

---

## Project Structure

```
sim-studio/
├── public/
│   ├── mujoco/                 # MuJoCo WASM loader (local + CDN fallback)
│   ├── robots/so101/
│   │   ├── scene.xml           # Root MJCF scene (floor + robot + assets)
│   │   ├── assets/             # STL visual/collision meshes
│   │   └── object_pool.xml     # Prop object definitions
│   └── motion/demos/           # Sample motion JSON clips
└── src/
    ├── app/                    # Next.js pages (layout, sim shell)
    └── so101-sim/
        ├── components/
        │   ├── simulator/      # SimulatorCanvas, controls, demo bubbles
        │   ├── robot/          # Joint sliders, robot selector
        │   ├── replay/         # ReplayDock transport UI
        │   └── scene/          # Object spawn palette
        ├── lib/sim/            # MuJoCo bootstrap, geom sync, grasp, IK
        ├── lib/motion/         # Clip I/O, demo catalog, frame sync
        ├── lib/robots/         # SO-101 config, joint limits, calibration
        └── store/              # Zustand stores (sim, robot, motion, objects)
```

---

## Getting Started

### Prerequisites

- **Node.js** 20+
- A modern browser (Chrome / Edge recommended for WASM performance)

### Install & run locally

```bash
git clone https://github.com/samarthshukla6/Robo-Physics-Simulator.git
cd Robo-Physics-Simulator
npm install
npm run dev
```

Open **[http://localhost:3001](http://localhost:3001)** — the sim runs on port **3001** by default.

### Production build

```bash
npm run build
npm start
```

### Deploy

The live demo is hosted on [Vercel](https://vercel.com/). Connect this repo and deploy — no environment variables required.

---

## Usage

1. **Wait for MuJoCo WASM** to initialize (loading overlay on first visit).
2. **Drag joint sliders** in the right panel to move the arm.
3. **Click demo bubbles** floating above the scene for built-in motion clips.
4. **Spawn objects** from the Elements palette (cuboid, cylinder, ball, pen).
5. **Close the gripper** onto an object — contact physics + weld constraints simulate grasping.
6. **Record episodes** via the Replay Dock — name, record, export JSON for LeRobot-style pipelines.

---

## Related Projects

| Project | Description |
|---------|-------------|
| [**WebGPU Studio**](https://github.com/samarthshukla6/WebGPU-Studio) | Sibling repo — local-first AI workspace (chat, vision, embeddings) using WebGPU |
| [**LeRobot**](https://github.com/huggingface/lerobot) | Hugging Face library for real SO-101 teleoperation and imitation learning |
| [**SO-ARM100**](https://github.com/TheRobotStudio/SO-ARM100) | Official open hardware — STL files, BOM, assembly guide |
| [**MuJoCo Menagerie**](https://github.com/google-deepmind/mujoco_menagerie) | Curated MJCF robot models including SO-101 |

---

## Acknowledgments

- [**MuJoCo**](https://mujoco.org/) — DeepMind / Google open physics engine
- [**mujoco-js**](https://www.npmjs.com/package/mujoco-js) — WASM bindings for browser MuJoCo
- [**The Robot Studio**](https://www.therobotstudio.com) + [**Hugging Face**](https://huggingface.co/lerobot) — SO-101 hardware design and LeRobot ecosystem
- [**Google DeepMind mujoco_menagerie**](https://github.com/google-deepmind/mujoco_menagerie) — SO-101 MJCF assets used in this simulator
- [**Three.js**](https://threejs.org/) — WebGL rendering backbone

---

<div align="center">

**Built for the open robotics community**

[Live Demo](https://robo-simulator-peach.vercel.app/) · [Report an Issue](https://github.com/samarthshukla6/Robo-Physics-Simulator/issues) · [WebGPU Studio](https://github.com/samarthshukla6/WebGPU-Studio)

</div>
