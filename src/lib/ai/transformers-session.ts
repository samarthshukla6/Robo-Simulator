/**
 * Shared Transformers.js worker.
 *
 * Kept at module level for the same reason as the WebLLM worker: an effect-owned worker
 * is terminated on every Strict Mode double-mount and Fast Refresh remount, and killing
 * it mid-download leaves the vision model's init promise permanently unsettled.
 */

let sharedWorker: Worker | null = null;

export function getTransformersJSWorker(): Worker | null {
  if (typeof window === "undefined") return null;
  if (!sharedWorker) {
    sharedWorker = new Worker(
      new URL("../../app/transformers-js-worker.ts", import.meta.url),
      { type: "module" },
    );
  }
  return sharedWorker;
}
