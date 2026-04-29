/** SO-101 joint limits for simulator canvas (matches calibrated MJCF / old calib query). */
export const SO101_LIMITS_NEW: [number, number][] = [
  [-1.91986, 1.91986],
  [-1.74533, 1.74533],
  [-1.69, 1.69],
  [-1.65806, 1.65806],
  [-2.74385, 2.84121],
  [-0.17453, 1.74533],
];

export const SO101_LIMITS_OLD: [number, number][] = [
  [-1.91986, 1.91986],
  [-3.31612, 0.17453],
  [-0.17453, 3.14159],
  [-1.65806, 1.65806],
  [-2.79252, 2.79252],
  [-0.17453, 1.74533],
];

export const SO101_DEFAULT_OLD: number[] = [0, 0.12, 1.05, -0.9, 0, 0.35];
