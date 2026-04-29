/**
 * Grasp candidate selection from MuJoCo's active contact list (mjData.ncon / mjData.contact).
 * Mirrors the logic needed for jaw–prop proximity before enabling a grasp weld.
 */

export type MjContactEntry = {
  geom1?: unknown;
  geom2?: unknown;
  dist?: unknown;
};

export type ContactVector = {
  size?: () => number;
  get?: (i: number) => unknown;
};

export type GraspContactScanParams = {
  jawGeomId: number;
  propGeomIds: Map<string, number>;
  draggingObjectId: string | null;
  ncon: number;
  contactVec: ContactVector | undefined;
  /** Treat contacts closer than this (m) as grasp candidates; MuJoCo dist is signed penetration gap. */
  maxPenetration: number;
};

/**
 * Returns the scene object id whose prop geom best contacts the jaw (smallest |dist| among qualifying contacts).
 */
export function findBestGraspCandidateFromContacts(p: GraspContactScanParams): { id: string; dist: number } | null {
  if (p.jawGeomId < 0 || !p.contactVec?.get) return null;

  const size = typeof p.contactVec.size === "function" ? p.contactVec.size() : p.ncon;
  let best: { id: string; dist: number } | null = null;

  for (let ci = 0; ci < Math.min(p.ncon, size); ci++) {
    const c = p.contactVec.get(ci) as MjContactEntry | undefined;
    if (!c) continue;
    const g1 = typeof c.geom1 === "number" ? c.geom1 : Number(c.geom1);
    const g2 = typeof c.geom2 === "number" ? c.geom2 : Number(c.geom2);
    const dist = typeof c.dist === "number" ? c.dist : Number(c.dist) || 0;
    if (!Number.isFinite(g1) || !Number.isFinite(g2)) continue;

    let propGeom = -1;
    if (g1 === p.jawGeomId) propGeom = g2;
    else if (g2 === p.jawGeomId) propGeom = g1;
    if (propGeom < 0) continue;

    let objectId: string | null = null;
    for (const [oid, gid] of p.propGeomIds.entries()) {
      if (gid === propGeom) {
        objectId = oid;
        break;
      }
    }
    if (!objectId || objectId === p.draggingObjectId) continue;
    if (dist >= p.maxPenetration) continue;
    const candDist = Math.abs(dist);
    if (!best || candDist < best.dist) best = { id: objectId, dist: candDist };
  }

  return best;
}
