# MuJoCo WASM Files

Place the official MuJoCo WebAssembly files here.

## Download Instructions

```bash
# Option 1: Download from the official MuJoCo release
# Go to: https://github.com/google-deepmind/mujoco/releases
# Download the latest mujoco-X.X.X-wasm.zip
# Extract mujoco_wasm.js and mujoco_wasm.wasm here

# Option 2: Build from source (requires Emscripten)
git clone https://github.com/google-deepmind/mujoco.git
cd mujoco/wasm
./build.sh
cp dist/mujoco_wasm.js dist/mujoco_wasm.wasm /path/to/so101-sim/public/mujoco/
```

## Expected files

```
public/mujoco/
├── mujoco_wasm.js      # JavaScript glue code (attaches load_mujoco to window)
├── mujoco_wasm.wasm    # Compiled WebAssembly binary
└── README.md           # This file
```

## Without WASM

The simulator works without these files — it will show the fallback
primitive-geometry robot visualisation. Physics sliders, demo replay,
and the bridge panel all function in fallback mode.
