export type VecLike = {
  size?: () => number;
  get?: (idx: number) => unknown;
  set?: (idx: number, value: number) => unknown;
  length?: number;
  [idx: number]: unknown;
};

export function vecSize(vec: unknown): number {
  try {
    const v = vec as VecLike | unknown[];
    if (typeof (v as VecLike)?.size === "function") return (v as VecLike).size?.() ?? 0;
    if (Array.isArray(vec)) return vec.length;
    if (typeof (v as VecLike)?.length === "number") return (v as VecLike).length ?? 0;
  } catch {
    // ignore
  }
  return 0;
}

export function vecGet(vec: unknown, idx: number): number {
  try {
    const size = vecSize(vec);
    if (typeof size === "number" && idx >= size) return 0;
    const v = vec as VecLike | unknown[];
    if (typeof (v as VecLike)?.get === "function") {
      const out = (v as VecLike).get?.(idx);
      return typeof out === "number" ? out : Number(out) || 0;
    }
    if (Array.isArray(vec)) return Number(vec[idx]) || 0;
    return Number((v as VecLike)[idx]) || 0;
  } catch {
    return 0;
  }
}

export function vecSet(vec: unknown, idx: number, value: number): void {
  try {
    const size = vecSize(vec);
    if (typeof size === "number" && idx >= size) return;
    const v = vec as VecLike | unknown[];
    if (typeof (v as VecLike)?.set === "function") {
      (v as VecLike).set?.(idx, value);
      return;
    }
    if (Array.isArray(vec)) {
      (vec as unknown[])[idx] = value;
      return;
    }
    (v as VecLike)[idx] = value;
  } catch {
    // ignore
  }
}
