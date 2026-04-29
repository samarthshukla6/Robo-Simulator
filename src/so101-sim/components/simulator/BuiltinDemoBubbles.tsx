"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { BUILTIN_MOTION_DEMOS } from "@so101/lib/motion/demo-catalog";
import { useMotion } from "@so101/hooks/use-motion";

const DEMOS = BUILTIN_MOTION_DEMOS.slice(0, 6);

export function BuiltinDemoBubbles() {
  const { loadBuiltinDemo, recording } = useMotion();
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const run = async (id: string) => {
    setErr(null);
    setLoadingId(id);
    try {
      await loadBuiltinDemo(id);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed to load demo");
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="pointer-events-none absolute left-0 right-0 top-3 z-20 flex flex-col items-center gap-2 px-4">
      <div className="pointer-events-auto flex max-w-full flex-wrap justify-center gap-2">
        {DEMOS.map((d) => {
          const busy = recording || loadingId !== null;
          const isLoading = loadingId === d.id;
          return (
            <button
              key={d.id}
              type="button"
              disabled={busy}
              title={d.description}
              onClick={() => void run(d.id)}
              className="flex max-w-44 items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3.5 py-2 text-left shadow-[0_4px_24px_rgba(0,0,0,0.35)] backdrop-blur-xl transition hover:border-white/25 hover:bg-white/12 disabled:cursor-not-allowed disabled:opacity-45"
            >
              {isLoading ? (
                <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-[var(--color-primary)]" />
              ) : null}
              <span className="truncate text-xs font-medium text-[var(--color-foreground)]">{d.name}</span>
            </button>
          );
        })}
      </div>
      {err ? (
        <p className="pointer-events-auto rounded-md border border-red-500/30 bg-red-950/80 px-2 py-1 text-[10px] text-red-300 backdrop-blur-sm">
          {err}
        </p>
      ) : null}
    </div>
  );
}
