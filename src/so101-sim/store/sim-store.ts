import { create } from "zustand";
import type { SimState, SimStatus } from "@so101/types/sim";

interface SimStore extends SimState {
  setStatus: (status: SimStatus, errorMessage?: string) => void;
  setQpos: (qpos: number[]) => void;
  setQvel: (qvel: number[]) => void;
  setSpeedMultiplier: (v: number) => void;
  tickSimTime: (dtSeconds: number) => void;
  reset: () => void;
}

const initialState: SimState = {
  status: "idle",
  errorMessage: null,
  qpos: [],
  qvel: [],
  speedMultiplier: 1.0,
  simTime: 0,
};

export const useSimStore = create<SimStore>((set) => ({
  ...initialState,

  setStatus: (status, errorMessage) =>
    set({ status, errorMessage: errorMessage ?? null }),

  setQpos: (qpos) => set({ qpos }),
  setQvel: (qvel) => set({ qvel }),
  setSpeedMultiplier: (speedMultiplier) => set({ speedMultiplier }),
  tickSimTime: (dtSeconds) =>
    set((s) => ({ simTime: s.simTime + dtSeconds })),
  reset: () => set(initialState),
}));
