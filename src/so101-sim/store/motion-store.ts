import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { MotionClip, MotionFrame } from "@so101/types/motion";

type ReplayStatus = "idle" | "playing" | "paused" | "finished";

const DEFAULT_RECORD_FPS = 50;

function createEpisodeId() {
  return `ep_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

interface MotionStore {
  clip: MotionClip | null;
  activeEpisodeId: string | null;
  episodes: MotionClip[];
  frameIndex: number;
  status: ReplayStatus;
  loop: boolean;

  loadClip: (clip: MotionClip) => void;
  addEpisodeFromClip: (clip: MotionClip, options?: { select?: boolean }) => string;
  selectEpisode: (episodeId: string) => void;
  renameEpisode: (episodeId: string, name: string) => void;
  deleteEpisode: (episodeId: string) => void;
  play: () => void;
  pause: () => void;
  stop: () => void;
  seekTo: (frameIndex: number) => void;
  advance: () => void;
  setLoop: (loop: boolean) => void;

  // -----------------------------------------------------------------------
  // Episode recorder (records joint qpos over time as MotionClip JSON)
  // -----------------------------------------------------------------------
  recording: boolean;
  recordFps: number;
  recordRobotId: string | null;
  recordName: string | null;
  recordFrames: MotionFrame[];

  startRecording: (opts: { robotId: string; name: string; fps?: number }) => void;
  stopRecording: () => void;
  appendRecordingFrame: (qpos: number[]) => void;
}

export const useMotionStore = create<MotionStore>()(
  persist(
    (set, get) => ({
      clip: null,
      activeEpisodeId: null,
      episodes: [],
      frameIndex: 0,
      status: "idle",
      loop: false,

      recording: false,
      recordFps: DEFAULT_RECORD_FPS,
      recordRobotId: null,
      recordName: null,
      recordFrames: [],

      loadClip: (clip) => set({ clip, frameIndex: 0, status: "paused", activeEpisodeId: null }),
      addEpisodeFromClip: (clip, options) => {
        const episodeId = createEpisodeId();
        const namedClip = {
          ...clip,
          name: clip.name?.trim() || `Episode ${new Date().toLocaleTimeString()}`,
          episodeId,
          createdAt: Date.now(),
        } as MotionClip;
        set((state) => ({
          episodes: [...state.episodes, namedClip],
          clip: options?.select ? namedClip : state.clip,
          activeEpisodeId: options?.select ? episodeId : state.activeEpisodeId,
          frameIndex: options?.select ? 0 : state.frameIndex,
          status: options?.select ? "paused" : state.status,
        }));
        return episodeId;
      },
      selectEpisode: (episodeId) => {
        const episode = get().episodes.find((item) => item.episodeId === episodeId);
        if (!episode) return;
        set({ activeEpisodeId: episodeId, clip: episode, frameIndex: 0, status: "paused" });
      },
      renameEpisode: (episodeId, name) => {
        const nextName = name.trim();
        if (!nextName) return;
        set((state) => ({
          episodes: state.episodes.map((episode) =>
            episode.episodeId === episodeId ? { ...episode, name: nextName } : episode
          ),
          clip:
            state.clip && state.clip.episodeId === episodeId
              ? { ...state.clip, name: nextName }
              : state.clip,
        }));
      },
      deleteEpisode: (episodeId) => {
        set((state) => {
          const isActive = state.activeEpisodeId === episodeId;
          return {
            episodes: state.episodes.filter((episode) => episode.episodeId !== episodeId),
            activeEpisodeId: isActive ? null : state.activeEpisodeId,
            clip: isActive ? null : state.clip,
            frameIndex: isActive ? 0 : state.frameIndex,
            status: isActive ? "idle" : state.status,
          };
        });
      },

      play: () => set({ status: "playing" }),
      pause: () => set({ status: "paused" }),
      stop: () => set({ frameIndex: 0, status: "idle" }),
      seekTo: (frameIndex) => set({ frameIndex }),

      advance: () => {
        const { clip, frameIndex, loop, status } = get();
        if (!clip || status !== "playing") return;
        const next = frameIndex + 1;
        if (next >= clip.frames.length) {
          if (loop) {
            set({ frameIndex: 0 });
          } else {
            set({ frameIndex: clip.frames.length - 1, status: "finished" });
          }
        } else {
          set({ frameIndex: next });
        }
      },

      setLoop: (loop) => set({ loop }),

      startRecording: ({ robotId, name, fps }) => {
        set({
          recording: true,
          recordFps: fps ?? DEFAULT_RECORD_FPS,
          recordRobotId: robotId,
          recordName: name.trim(),
          recordFrames: [],
        });
      },

      appendRecordingFrame: (qpos: number[]) => {
        const state = get();
        if (!state.recording) return;

        const idx = state.recordFrames.length;
        const t = idx / Math.max(state.recordFps, 1e-6);

        set({
          recordFrames: [
            ...state.recordFrames,
            {
              qpos: Array.isArray(qpos) ? [...qpos] : [],
              t,
            },
          ],
        });
      },

      stopRecording: () => {
        const state = get();
        if (!state.recording) return;

        const robotId = state.recordRobotId ?? "";
        const name = state.recordName ?? "Episode";
        const fps = Math.max(state.recordFps, 1e-6);

        const recordedClip: MotionClip = {
          name,
          robotId,
          fps,
          frames: state.recordFrames,
        };

        const episodeId = createEpisodeId();
        const savedClip = {
          ...recordedClip,
          episodeId,
          createdAt: Date.now(),
        } as MotionClip;

        set((prev) => ({
          episodes: [...prev.episodes, savedClip],
          activeEpisodeId: episodeId,
          clip: savedClip,
          frameIndex: 0,
          status: "paused",
          recording: false,
          recordFps: DEFAULT_RECORD_FPS,
          recordRobotId: null,
          recordName: null,
          recordFrames: [],
        }));
      },
    }),
    {
      name: "so101-motion-store",
      partialize: (state) => ({
        episodes: state.episodes,
        activeEpisodeId: state.activeEpisodeId,
      }),
    }
  )
);
