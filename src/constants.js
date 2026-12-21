export const W = 320;
export const H = 180;

export const MAT_AIR      = 0;
export const MAT_SNOW     = 1;
export const MAT_STEEL    = 2;
export const MAT_BRIDGE   = 3;
export const MAT_WATER    = 4;
export const MAT_ONEWAY_R = 5;
export const MAT_ONEWAY_L = 6;

export const SKILLS = [
  { id: 'blocker',   name: 'BLOCK', key: '1' },
  { id: 'builder',   name: 'BUILD', key: '2' },
  { id: 'digger',    name: 'DIG',   key: '3' },
  { id: 'basher',    name: 'BASH',  key: '4' },
  { id: 'parachute', name: 'CHUTE', key: '5' },
  { id: 'firework',  name: 'BOOM',  key: '6' }
];

export const PACKS = [
  { id: 0, name: 'FLURRY',    snowSpeed: 1.0, wind: -0.14 },
  { id: 1, name: 'BLIZZARD',  snowSpeed: 1.7, wind: -0.55 },
  { id: 2, name: 'FROSTBITE', snowSpeed: 2.1, wind: -0.75 }
];

export const STORAGE_KEY = 'elf_rescue_91_v2';

export function rateToTicks(r) {
  return Math.max(14, Math.round(106 - r * 0.92));
}

export function formatTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  const m = (s / 60) | 0;
  const r = s % 60;
  return m + ':' + (r < 10 ? '0' : '') + r;
}
