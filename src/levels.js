export const LEVELS = [
  // ---------- PACK 1: FLURRY ----------
  {
    id: 0, pack: 0, code: 'FLURRY 1', name: 'JUST DIG!',
    hint: 'TAP DIG (3) THEN TAP AN ELF ABOVE THE CABIN!',
    tutorial: true, total: 10, need: 6, time: 120, rate: 50,
    spawn: { x: 82, y: 38 }, exit: { x: 174, y: 142 },
    water: null, conveyors: [], trampolines: [],
    skills: { blocker: 0, builder: 0, digger: 6, basher: 0, parachute: 2, firework: 1 },
    buildTerrain(t) {
      t.fillSnowRect(40, 70, 228, 18, true);
      t.fillSnowRect(40, 38, 14, 50, false);
      t.fillSnowRect(254, 38, 14, 50, false);
      t.fillSnowRect(26, 142, 268, 38, false);
      t.fillSteelRect(26, 166, 268, 14);
    }
  }
];
