export interface MotionFrame {
  /** Joint positions in radians, one value per actuated joint */
  qpos: number[];
  /** Optional timestamp in seconds from the start of the clip */
  t?: number;
}

export interface MotionClip {
  /** Internal id when stored in local episode library */
  episodeId?: string;
  /** Display name shown in the replay UI */
  name: string;
  /** Creation timestamp (ms since epoch) */
  createdAt?: number;
  /** Frames sampled at `fps` */
  frames: MotionFrame[];
  /** Original capture / playback framerate */
  fps: number;
  /** Robot id this clip was recorded on */
  robotId: string;
}
