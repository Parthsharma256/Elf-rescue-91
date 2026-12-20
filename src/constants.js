export const W = 320;
export const H = 180;

export const MAT_AIR      = 0;
export const MAT_SNOW     = 1;
export const MAT_STEEL    = 2;
export const MAT_BRIDGE   = 3;
export const MAT_WATER    = 4;

export function formatTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  const m = (s / 60) | 0;
  const r = s % 60;
  return m + ':' + (r < 10 ? '0' : '') + r;
}
