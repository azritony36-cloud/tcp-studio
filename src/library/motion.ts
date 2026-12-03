import { Easing, interpolate } from 'remotion';
export const ease = Easing.bezier(0.45, 0, 0.2, 1);
export const backOut = Easing.bezier(0.34, 1.56, 0.64, 1);
/** Keyframe helper: kf(t, [[seconds, value], ...], easing) */
export const kf = (t: number, keys: [number, number][], e = ease) =>
  interpolate(t, keys.map((k) => k[0]), keys.map((k) => k[1]), { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e });
