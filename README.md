# Sim Studio

**Browser-based MuJoCo WASM simulator for the SO-101 robot arm.**

Sim Studio is a standalone Next.js application focused exclusively on physical simulation — joint control, motion replay, scene objects, and grasp physics for the Standard Open Arm 101 (SO-101).

---

## Features

- **MuJoCo WASM physics** — full rigid-body simulation in the browser
- **SO-101 robot arm** — 5-DOF arm with parallel gripper, calibrated MJCF
- **Joint sliders** — real-time joint position control
- **Motion replay** — built-in demo clips and custom motion file import
- **Scene objects** — add boxes, spheres, and cylinders to the workspace
- **Grasp simulation** — contact-based gripper grasp detection

---

## Getting Started

### Prerequisites

- Node.js 20+
- A browser with WebGPU or WebGL support

### Installation

```bash
cd sim-studio
npm install
npm run dev
```

Open [http://localhost:3001](http://localhost:3001).

### Production

```bash
npm run build
npm start
```

---

## Project Structure

```
sim-studio/
├── public/
│   ├── mujoco/          # MuJoCo WASM loader
│   ├── robots/so101/    # MJCF + mesh assets
│   └── motion/demos/    # Sample motion clips
└── src/
    ├── app/             # Next.js app shell
    └── so101-sim/       # Simulator components, stores, physics
```

---

## Related Project

**WebGPU Studio** (sibling project) — local-first AI workspace for chat, vision, embeddings, and structured output using WebGPU-accelerated models.

---

## Acknowledgments

- [MuJoCo](https://mujoco.org/) — physics engine
- [mujoco-js](https://www.npmjs.com/package/mujoco-js) — WASM bindings
- [Google DeepMind mujoco_menagerie](https://github.com/google-deepmind/mujoco_menagerie) — SO-101 MJCF assets
