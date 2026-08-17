/**
 * Shared WebLLM worker and engine ownership.
 *
 * Both pieces of state here are module-level on purpose:
 *
 * - The worker outlives React mounts. Strict Mode double-invokes effects and Fast
 *   Refresh remounts components, so a worker owned by an effect gets terminated while
 *   an engine is still initializing on it. A terminated worker never replies, and the
 *   pending init promise neither resolves nor rejects, which surfaced as a loader that
 *   spun forever on the first message.
 * - Engines are cached per model id. @mlc-ai/web-llm's worker engine takes over the
 *   worker's message handler when it is created, so building a second engine for the
 *   same worker silently steals the replies the first one is waiting on.
 */

import { webLLM, type WebLLMProgress } from "@built-in-ai/web-llm";

type WebLLMModel = ReturnType<typeof webLLM>;

/** No progress report and no completion for this long means the worker is gone. */
const STALL_TIMEOUT_MS = 60_000;

let sharedWorker: Worker | null = null;
const modelsById = new Map<string, WebLLMModel>();

export function getWebLLMWorker(): Worker | null {
  if (typeof window === "undefined") return null;
  if (!sharedWorker) {
    sharedWorker = new Worker(new URL("../../app/web-llm-worker.ts", import.meta.url), {
      type: "module",
    });
  }
  return sharedWorker;
}

export function getWebLLMModel(modelId: string): WebLLMModel {
  const cached = modelsById.get(modelId);
  if (cached) return cached;

  const model = webLLM(modelId, { worker: getWebLLMWorker() ?? undefined });
  modelsById.set(modelId, model);
  return model;
}

/** Drop a cached engine so the next attempt starts from a clean one. */
export function evictWebLLMModel(modelId: string): void {
  modelsById.delete(modelId);
}

/**
 * Load a model's weights, failing loudly if the worker stops reporting progress
 * instead of leaving the caller awaiting a promise that can never settle.
 */
export async function prepareWebLLMSession(
  model: WebLLMModel,
  onProgress: (progress: WebLLMProgress) => void,
): Promise<void> {
  if (!model.createSessionWithProgress) return;

  let stallTimer: ReturnType<typeof setTimeout> | undefined;
  let reportStall: (() => void) | undefined;

  const armStallTimer = () => {
    clearTimeout(stallTimer);
    stallTimer = setTimeout(() => reportStall?.(), STALL_TIMEOUT_MS);
  };

  const stalled = new Promise<never>((_, reject) => {
    reportStall = () =>
      reject(
        new Error(
          "Model loading stalled: the background worker stopped responding. Reload the page and try again.",
        ),
      );
  });

  armStallTimer();
  try {
    await Promise.race([
      model.createSessionWithProgress((progress) => {
        armStallTimer();
        onProgress(progress);
      }),
      stalled,
    ]);
  } finally {
    clearTimeout(stallTimer);
  }
}
