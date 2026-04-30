"use client";

import { useMemo, useRef, useState } from "react";
import {
  Circle,
  Download,
  Pencil,
  Play,
  Pause,
  Square,
  SkipBack,
  RefreshCw,
  Upload,
  Trash2,
} from "lucide-react";
import { Button } from "@so101/components/ui/button";
import { Slider } from "@so101/components/ui/slider";
import { Switch } from "@so101/components/ui/switch";
import { useMotion } from "@so101/hooks/use-motion";
import { useRobotStore } from "@so101/store/robot-store";
import { useSidebar } from "@/contexts/SidebarContext";

export function ReplayDock() {
  const sidebar = useSidebar();
  const lhsNavOpen = sidebar?.isLhsNavOpen ?? false;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [episodeName, setEpisodeName] = useState("");
  const {
    clip,
    episodes,
    activeEpisodeId,
    frameIndex,
    status,
    loop,
    play,
    pause,
    stop,
    seekTo,
    setLoop,
    selectEpisode,
    renameEpisode,
    deleteEpisode,
    loadFromFile,
    recording,
    recordFrameCount,
    startRecording,
    stopRecording,
  } = useMotion();

  const robotId = useRobotStore((s) => s.robotConfig.id);

  const isPlaying = status === "playing";
  const hasClip = clip !== null;
  const progress = hasClip ? frameIndex / Math.max(clip.frames.length - 1, 1) : 0;
  const totalSec = hasClip ? clip.frames.length / clip.fps : 0;
  const currentSec = hasClip ? frameIndex / clip.fps : 0;
  const canStartRecording = episodeName.trim().length > 0;
  const transportLocked = recording || !hasClip;

  const sortedEpisodes = useMemo(
    () => [...episodes].sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0)),
    [episodes]
  );

  const downloadEpisode = (episodeId: string) => {
    const episode = episodes.find((item) => item.episodeId === episodeId);
    if (!episode) return;
    const json = JSON.stringify(episode, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const safeName = episode.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    a.href = url;
    a.download = `${safeName || "episode"}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const togglePlayPause = () => {
    if (transportLocked) return;
    if (isPlaying) pause();
    else play();
  };

  return (
    <div
      className={`pointer-events-none absolute inset-x-0 bottom-0 z-30 flex pb-3 pt-2 transition-[padding,justify-content] duration-200 ease-out ${
        lhsNavOpen
          ? "justify-end pl-14 pr-3 md:pl-4 md:pr-4"
          : "justify-center px-3 md:px-4"
      }`}
    >
      <div
        className={`pointer-events-auto max-w-5xl overflow-hidden rounded-2xl border border-white/12 bg-black/45 shadow-[0_-8px_40px_rgba(0,0,0,0.45)] backdrop-blur-2xl ${
          lhsNavOpen ? "ml-auto w-[min(100%,64rem)]" : "w-full"
        }`}
      >
        {/* Transport — always visible */}
        <div className="flex flex-wrap items-center gap-3 border-b border-white/10 px-4 py-3">
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 shrink-0"
              onClick={() => seekTo(0)}
              disabled={transportLocked}
              title="Seek to start"
            >
              <SkipBack className="h-4 w-4" />
            </Button>
            <Button
              variant={isPlaying ? "secondary" : "default"}
              size="sm"
              className="min-w-28 gap-2"
              onClick={togglePlayPause}
              disabled={transportLocked}
              title={hasClip ? (isPlaying ? "Pause" : "Play") : "Load a demo or episode first"}
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {isPlaying ? "Pause" : "Play"}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 shrink-0"
              onClick={stop}
              disabled={transportLocked}
              title="Stop"
            >
              <Square className="h-4 w-4" />
            </Button>
          </div>

          {hasClip ? (
            <>
              <div className="min-w-[120px] flex-1 space-y-1">
                <p className="truncate text-xs font-medium text-[var(--color-foreground)]">{clip.name}</p>
                <Slider
                  min={0}
                  max={clip.frames.length - 1}
                  step={1}
                  value={[frameIndex]}
                  onValueChange={([i]) => seekTo(i)}
                  disabled={recording}
                />
                <div className="flex justify-between font-mono text-[10px] text-[var(--color-muted-foreground)]">
                  <span>{currentSec.toFixed(2)} s</span>
                  <span>{totalSec.toFixed(2)} s</span>
                </div>
              </div>
              <div className="h-1 w-24 shrink-0 overflow-hidden rounded-full bg-[var(--color-surface-3)] sm:w-32">
                <div className="h-full bg-[var(--color-primary)] transition-none" style={{ width: `${progress * 100}%` }} />
              </div>
              <div className="flex items-center gap-2">
                <RefreshCw className="h-3.5 w-3.5 text-[var(--color-muted-foreground)]" />
                <span className="text-xs text-[var(--color-muted-foreground)]">Loop</span>
                <Switch checked={loop} onCheckedChange={setLoop} disabled={recording} />
              </div>
            </>
          ) : (
            <p className="text-xs text-[var(--color-muted-foreground)]">
              Tap a demo bubble above, load JSON, or record an episode — then use Play.
            </p>
          )}
        </div>

        {/* Record & library */}
        <div className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-end sm:gap-4">
          <div className="min-w-0 flex-1 space-y-2">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--color-muted-foreground)]">
              Record &amp; episodes
            </p>
            <input
              type="text"
              value={episodeName}
              onChange={(e) => setEpisodeName(e.target.value)}
              placeholder="Episode name"
              disabled={recording}
              className="w-full rounded-lg border border-white/10 bg-white/6 px-3 py-2 text-xs text-[var(--color-foreground)] placeholder:text-[var(--color-muted-foreground)] focus:outline-none focus:ring-1 focus:ring-[var(--color-ring)] disabled:opacity-60"
            />
            <div className="flex flex-wrap gap-2">
              {!recording ? (
                <Button
                  variant="outline"
                  size="sm"
                  className="text-xs"
                  onClick={() => startRecording({ robotId, name: episodeName.trim(), fps: 50 })}
                  disabled={!canStartRecording}
                >
                  <Circle className="mr-1 h-3.5 w-3.5" /> Record
                </Button>
              ) : (
                <Button variant="destructive" size="sm" className="text-xs" onClick={stopRecording}>
                  Stop recording
                </Button>
              )}
              <Button
                variant="outline"
                size="sm"
                className="text-xs"
                onClick={() => fileInputRef.current?.click()}
                disabled={recording}
              >
                <Upload className="mr-1 h-3.5 w-3.5" />
                Load JSON
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void loadFromFile(file);
                  e.target.value = "";
                }}
              />
            </div>
            {recording && (
              <p className="text-[10px] text-[var(--color-muted-foreground)]">Recording… {recordFrameCount} frames</p>
            )}
          </div>

          {sortedEpisodes.length > 0 && (
            <div className="max-h-28 min-w-0 flex-1 overflow-y-auto rounded-lg border border-white/10 bg-white/4 p-2 sm:max-h-24">
              <p className="mb-1.5 text-[10px] text-[var(--color-muted-foreground)]">Saved</p>
              <div className="flex flex-wrap gap-1.5">
                {sortedEpisodes.map((episode) => {
                  const durationSec = episode.frames.length / Math.max(episode.fps, 1e-6);
                  const isActive = activeEpisodeId === episode.episodeId;
                  return (
                    <div
                      key={episode.episodeId}
                      className={`flex max-w-full items-center gap-1 rounded-md border px-2 py-1 text-[10px] ${
                        isActive ? "border-[var(--color-primary)] bg-[var(--color-primary)]/10" : "border-white/10 bg-black/20"
                      }`}
                    >
                      <button
                        type="button"
                        className="max-w-[100px] truncate text-left font-medium text-[var(--color-foreground)]"
                        onClick={() => episode.episodeId && selectEpisode(episode.episodeId)}
                        title={`${episode.frames.length} frames • ${durationSec.toFixed(2)} s`}
                      >
                        {episode.name}
                      </button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 shrink-0"
                        onClick={() => {
                          if (!episode.episodeId) return;
                          selectEpisode(episode.episodeId);
                          window.setTimeout(() => play(), 0);
                        }}
                      >
                        <Play className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 shrink-0"
                        onClick={() => {
                          if (!episode.episodeId) return;
                          const nextName = window.prompt("Rename episode", episode.name);
                          if (nextName?.trim()) renameEpisode(episode.episodeId, nextName);
                        }}
                      >
                        <Pencil className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 shrink-0"
                        onClick={() => episode.episodeId && downloadEpisode(episode.episodeId)}
                      >
                        <Download className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 shrink-0 text-red-400 hover:text-red-300"
                        onClick={() => episode.episodeId && deleteEpisode(episode.episodeId)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
