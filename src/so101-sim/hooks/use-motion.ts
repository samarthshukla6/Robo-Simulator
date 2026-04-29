"use client";

import { useCallback } from "react";
import { useMotionStore } from "@so101/store/motion-store";
import { loadClipFromFile, loadClipFromUrl, generateSinusoidClip, clampClipQposToLimits, prependTallSkyLeadIn } from "@so101/lib/motion/motion-lib";
import { buildGeneratedBuiltinClip } from "@so101/lib/motion/builtin-demo-clips";
import { getBuiltinDemo } from "@so101/lib/motion/demo-catalog";
import { syncRobotJointsFromClipFrame } from "@so101/lib/motion/sync-clip-to-robot";
import { useRobotStore } from "@so101/store/robot-store";
import { getSo101TallSkyQpos } from "@so101/lib/robots/so101-tall-sky";

export function useMotion() {
  const clip = useMotionStore((s) => s.clip);
  const episodes = useMotionStore((s) => s.episodes);
  const activeEpisodeId = useMotionStore((s) => s.activeEpisodeId);
  const frameIndex = useMotionStore((s) => s.frameIndex);
  const status = useMotionStore((s) => s.status);
  const loop = useMotionStore((s) => s.loop);
  const recording = useMotionStore((s) => s.recording);
  const recordFps = useMotionStore((s) => s.recordFps);
  const recordFrameCount = useMotionStore((s) => s.recordFrames.length);

  const {
    loadClip,
    addEpisodeFromClip,
    selectEpisode: selectEpisodeFromStore,
    renameEpisode,
    deleteEpisode,
    play,
    pause: pauseStore,
    stop: stopStore,
    seekTo: seekToStore,
    setLoop,
    startRecording,
    stopRecording,
  } =
    useMotionStore();

  const selectEpisode = useCallback(
    (episodeId: string) => {
      selectEpisodeFromStore(episodeId);
      const ms = useMotionStore.getState();
      if (ms.clip) syncRobotJointsFromClipFrame(ms.clip, 0);
    },
    [selectEpisodeFromStore]
  );

  const currentFrame = clip ? clip.frames[frameIndex] ?? null : null;

  const loadFromFile = useCallback(
    async (file: File) => {
      const c = await loadClipFromFile(file);
      addEpisodeFromClip(c, { select: true });
      syncRobotJointsFromClipFrame(useMotionStore.getState().clip, 0);
    },
    [addEpisodeFromClip]
  );

  const loadFromUrl = useCallback(
    async (url: string) => {
      const c = await loadClipFromUrl(url);
      loadClip(c);
      syncRobotJointsFromClipFrame(useMotionStore.getState().clip, 0);
    },
    [loadClip]
  );

  const loadDemo = useCallback(() => {
    const config = useRobotStore.getState().robotConfig;
    const center = config.id === "so101" ? getSo101TallSkyQpos() : undefined;
    const c = generateSinusoidClip(config.id, config.jointNames.length, 4, 50, center);
    addEpisodeFromClip(clampClipQposToLimits(c, config.jointLimits), { select: true });
    syncRobotJointsFromClipFrame(useMotionStore.getState().clip, 0);
  }, [addEpisodeFromClip]);

  const pause = useCallback(() => {
    pauseStore();
    const ms = useMotionStore.getState();
    if (ms.clip) syncRobotJointsFromClipFrame(ms.clip, ms.frameIndex);
  }, [pauseStore]);

  const stop = useCallback(() => {
    stopStore();
    const ms = useMotionStore.getState();
    if (ms.clip) syncRobotJointsFromClipFrame(ms.clip, ms.frameIndex);
  }, [stopStore]);

  const seekTo = useCallback(
    (i: number) => {
      seekToStore(i);
      const ms = useMotionStore.getState();
      if (ms.clip) syncRobotJointsFromClipFrame(ms.clip, i);
    },
    [seekToStore]
  );

  const loadBuiltinDemo = useCallback(
    async (id: string) => {
      const entry = getBuiltinDemo(id);
      if (!entry) return;
      const config = useRobotStore.getState().robotConfig;
      if (entry.kind === "sinusoid") {
        const center = config.id === "so101" ? getSo101TallSkyQpos() : undefined;
        const c = clampClipQposToLimits(
          generateSinusoidClip(config.id, config.jointNames.length, 4, 50, center),
          config.jointLimits
        );
        useMotionStore.getState().loadClip(c);
        syncRobotJointsFromClipFrame(useMotionStore.getState().clip, 0);
        useMotionStore.getState().play();
        return;
      }
      if (entry.kind === "generated") {
        const raw = buildGeneratedBuiltinClip(entry.generator);
        const c = clampClipQposToLimits(raw, config.jointLimits);
        useMotionStore.getState().loadClip(c);
        syncRobotJointsFromClipFrame(useMotionStore.getState().clip, 0);
        useMotionStore.getState().play();
        return;
      }
      let raw = await loadClipFromUrl(entry.path);
      if (entry.id === "full-range-sweep" && config.id === "so101") {
        raw = prependTallSkyLeadIn(raw, getSo101TallSkyQpos());
      }
      const c = clampClipQposToLimits(raw, config.jointLimits);
      useMotionStore.getState().loadClip(c);
      syncRobotJointsFromClipFrame(useMotionStore.getState().clip, 0);
      useMotionStore.getState().play();
    },
    []
  );

  return {
    clip,
    episodes,
    activeEpisodeId,
    frameIndex,
    status,
    loop,
    currentFrame,
    recording,
    recordFps,
    recordFrameCount,
    play,
    pause,
    stop,
    seekTo,
    setLoop,
    selectEpisode,
    renameEpisode,
    deleteEpisode,
    addEpisodeFromClip,
    loadFromFile,
    loadFromUrl,
    loadDemo,
    loadBuiltinDemo,
    startRecording,
    stopRecording,
  };
}
