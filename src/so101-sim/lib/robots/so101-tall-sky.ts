import { so101 } from "@so101/lib/robots/definitions/so101";

/**
 * “Tall / reach” home pose — identical to `so101.defaultPose` (initial app load + built-in replay frame 0).
 */
export function getSo101TallSkyQpos(): number[] {
  return [...so101.defaultPose];
}
