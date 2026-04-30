import type { SceneObject, SceneObjectType } from "@so101/types/object";

export function sanitizeMjName(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_]/g, "_");
}

/** Default-collision props: high friction, margin, soft contacts to reduce stacking pop and scatter. */
const PROP_GEOM_EXTRA =
  'friction="1.25 0.18 0.02" condim="4" margin="0.002" solref="0.045 1.2" solimp="0.9995 0.99995 0.0025"';

function mjGeomForType(
  id: string,
  type: SceneObjectType,
  rgba: string,
  size: { x: number; y: number; z: number },
  mass: number
): string {
  const m = mass.toFixed(4);
  if (type === "ball") {
    const r = size.x;
    return `<geom name="prop_${id}_geom" type="sphere" size="${r}" rgba="${rgba}" mass="${m}" ${PROP_GEOM_EXTRA}/>`;
  }
  if (type === "cylinder" || type === "pen" || type === "penholder") {
    const r = size.x;
    const h = size.y * 0.5;
    return `<geom name="prop_${id}_geom" type="cylinder" size="${r} ${h}" rgba="${rgba}" mass="${m}" ${PROP_GEOM_EXTRA}/>`;
  }
  const sx = size.x * 0.5;
  const sy = size.y * 0.5;
  const sz = size.z * 0.5;
  return `<geom name="prop_${id}_geom" type="box" size="${sx} ${sy} ${sz}" rgba="${rgba}" mass="${m}" ${PROP_GEOM_EXTRA}/>`;
}

/**
 * Build a small MJCF fragment for a free-moving prop body.
 * Coordinates are expected in MuJoCo world frame (Z-up in this project's MJCF).
 */
export function buildPropBodyXml(obj: SceneObject): string {
  const id = sanitizeMjName(obj.id);
  const rgba = hexToMjRgba(obj.color);
  const posMj = threeVecToMjVec(obj.position);
  const geom = mjGeomForType(id, obj.type, rgba, obj.scale, obj.mass);
  return `
    <body name="prop_${id}" pos="${posMj.x} ${posMj.y} ${posMj.z}">
      <freejoint name="prop_${id}_free"/>
      ${geom}
    </body>
  `.trim();
}

/** Inactive weld between moving jaw body and prop body; enable at runtime via `eq_active`. */
export function buildPropGraspWeldXml(propIdSanitized: string, jawBodyName: string): string {
  return `<weld name="grasp_weld_${propIdSanitized}" active="false" body1="${jawBodyName}" body2="prop_${propIdSanitized}" solref="0.06 0.75" solimp="0.97 0.998 0.001"/>`;
}

/** Extra solver iterations for mesh-heavy robot + dynamic props (mujoco-js). */
export function mergeMjcfSolverBoost(xml: string): string {
  if (/\biterations="/i.test(xml)) return xml;
  return xml.replace("<option ", '<option iterations="100" noslip_iterations="1" ');
}

/**
 * Insert dynamic prop bodies before `</worldbody>` and optional grasp welds into `<equality/>`.
 */
export function composeMjcfWithSceneObjects(baseXml: string, fragments: { propsXml: string; equalityInnerXml: string }): string {
  let xml = mergeMjcfSolverBoost(baseXml);
  const wb = xml.lastIndexOf("</worldbody>");
  if (wb === -1) throw new Error("MJCF missing </worldbody>");

  xml = `${xml.slice(0, wb)}\n${fragments.propsXml}\n${xml.slice(wb)}`;

  if (xml.includes("<equality/>")) {
    xml = xml.replace("<equality/>", `<equality>\n${fragments.equalityInnerXml}\n</equality>`);
  } else if (/<equality\b[^>]*\/>/.test(xml)) {
    xml = xml.replace(/<equality\b[^>]*\/>/, `<equality>\n${fragments.equalityInnerXml}\n</equality>`);
  } else {
    const mjEnd = xml.lastIndexOf("</mujoco>");
    if (mjEnd === -1) throw new Error("MJCF missing </mujoco>");
    xml = `${xml.slice(0, mjEnd)}  <equality>\n${fragments.equalityInnerXml}\n  </equality>\n${xml.slice(mjEnd)}`;
  }

  return xml;
}

export function threeVecToMjVec(v: { x: number; y: number; z: number }): { x: number; y: number; z: number } {
  // Heuristic axis remap between Three (Y-up) props and MuJoCo MJCF here (Z-up gravity).
  return { x: v.x, y: v.z, z: v.y };
}

export function mjVecToThreeVec(v: { x: number; y: number; z: number }): { x: number; y: number; z: number } {
  return { x: v.x, y: v.z, z: v.y };
}

function hexToMjRgba(hex: string): string {
  const h = hex.replace("#", "").trim();
  if (h.length === 6) {
    const r = parseInt(h.slice(0, 2), 16) / 255;
    const g = parseInt(h.slice(2, 4), 16) / 255;
    const b = parseInt(h.slice(4, 6), 16) / 255;
    return `${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} 1`;
  }
  return "0.7 0.7 0.7 1";
}
