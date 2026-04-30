/**
 * Central grasp / gripper / MuJoCo stepping thresholds (hinge gripper in radians).
 * Primitive collision for props is the supported path; mesh collision remains optional per-type.
 */
export const GRIPPER_HINGE_CLOSED_BELOW = 0.22;
export const GRIPPER_HINGE_OPEN_ABOVE = 0.42;

/** MuJoCo contact dist threshold (m); allow modest penetration so weld arms before visual slip. */
export const GRASP_CONTACT_MAX_PENETRATION_M = 0.007;

/** Cap mj_step calls per animation frame to avoid spiral-of-death while keeping ~96ms coverage at dt=0.002. */
export const MJ_SUBSTEP_CAP_PER_FRAME = 48;

/** Fallback visual-mode grasp timing (seconds). */
export const FALLBACK_GRASP_STABLE_SEC = 0.08;
export const FALLBACK_GRASP_RELEASE_COOLDOWN_SEC = 0.18;
