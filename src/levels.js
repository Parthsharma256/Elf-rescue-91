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
  },
  {
    id: 1, pack: 0, code: 'FLURRY 2', name: 'CANDY CANE GAP',
    hint: 'BUILD ACROSS THE MOAT, THEN USE CHUTE ON THE DROP!',
    tutorial: false, total: 12, need: 8, time: 150, rate: 48,
    spawn: { x: 52, y: 42 }, exit: { x: 270, y: 148 },
    water: { y: 162, w: 206 }, conveyors: [], trampolines: [],
    skills: { blocker: 2, builder: 6, digger: 2, basher: 2, parachute: 12, firework: 2 },
    buildTerrain(t) {
      t.fillSnowRect(20, 76, 98, 22, true);
      t.fillSnowRect(20, 40, 12, 42, false);
      t.fillSnowRect(146, 68, 84, 22, true);
      t.fillSnowRect(206, 148, 102, 32, false);
      t.fillWaterRect(0, 162, 206, 18);
      t.fillSteelRect(206, 168, 102, 12);
    }
  },
  {
    id: 2, pack: 0, code: 'FLURRY 3', name: "BLOCKER'S WALL",
    hint: 'BLOCK THE CROWD WHILE ONE ELF BASHES THE WALL!',
    tutorial: false, total: 14, need: 10, time: 165, rate: 52,
    spawn: { x: 64, y: 38 }, exit: { x: 274, y: 142 },
    water: { y: 164, w: 236 }, conveyors: [], trampolines: [],
    skills: { blocker: 4, builder: 4, digger: 2, basher: 4, parachute: 4, firework: 3 },
    buildTerrain(t) {
      t.fillSnowRect(38, 86, 148, 18, true);
      t.fillSnowRect(140, 50, 28, 38, false);
      t.fillSteelRect(136, 40, 36, 10);
      t.fillSnowRect(178, 106, 48, 14, true);
      t.fillSnowRect(236, 142, 72, 38, false);
      t.fillWaterRect(0, 164, 236, 16);
      t.fillSteelRect(236, 168, 72, 12);
    }
  },
  {
    id: 3, pack: 0, code: 'FLURRY 4', name: 'NORTH POLE VAULT',
    hint: 'DIG THE SNOW SHAFT, BASH THE WALL, BRIDGE THE MOAT!',
    tutorial: false, total: 16, need: 11, time: 180, rate: 54,
    spawn: { x: 58, y: 28 }, exit: { x: 270, y: 148 },
    water: { y: 164, w: 222 }, conveyors: [], trampolines: [],
    skills: { blocker: 4, builder: 5, digger: 4, basher: 4, parachute: 6, firework: 4 },
    buildTerrain(t) {
      t.fillSteelRect(26, 62, 80, 12);
      t.fillSnowRect(106, 62, 60, 14, true);
      t.fillSteelRect(26, 28, 10, 36);
      t.fillSteelRect(166, 28, 10, 48);
      t.fillSnowRect(46, 112, 146, 16, true);
      t.fillSteelRect(46, 80, 10, 34);
      t.fillSnowRect(144, 84, 26, 30, false);
      t.fillSteelRect(140, 74, 34, 10);
      t.fillSnowRect(222, 148, 86, 32, false);
      t.fillWaterRect(0, 164, 222, 16);
      t.fillSteelRect(222, 168, 86, 12);
    }
  },

  // ---------- PACK 2: BLIZZARD (One-Way Walls, Conveyors, Trampolines) ----------
  {
    id: 4, pack: 1, code: 'BLIZZARD 1', name: 'ONE-WAY WORKSHOP',
    hint: 'ONE-WAY WALLS ONLY BASH IN THE ARROW DIRECTION!',
    tutorial: false, total: 14, need: 10, time: 160, rate: 52,
    spawn: { x: 54, y: 36 }, exit: { x: 276, y: 144 },
    water: { y: 164, w: 210 }, conveyors: [], trampolines: [],
    skills: { blocker: 3, builder: 4, digger: 3, basher: 5, parachute: 4, firework: 2 },
    buildTerrain(t) {
      t.fillSnowRect(22, 74, 152, 18, true);
      t.fillSteelRect(22, 34, 10, 42);
      // One-way right wall on upper deck
      t.fillOneWayRect(114, 42, 24, 32, 1);
      t.fillSteelRect(110, 32, 32, 10);
      // Lower deck with one-way right gate
      t.fillSnowRect(154, 110, 88, 16, true);
      t.fillOneWayRect(194, 82, 22, 28, 1);
      t.fillSteelRect(190, 72, 30, 10);
      // Exit deck
      t.fillSnowRect(210, 144, 98, 36, false);
      t.fillWaterRect(0, 164, 210, 16);
      t.fillSteelRect(210, 168, 98, 12);
    }
  },
  {
    id: 5, pack: 1, code: 'BLIZZARD 2', name: 'TOY CONVEYOR',
    hint: 'CONVEYOR BELTS PUSH ELVES! BRIDGE BEFORE THE EDGE!',
    tutorial: false, total: 14, need: 10, time: 160, rate: 50,
    spawn: { x: 46, y: 36 }, exit: { x: 274, y: 136 },
    water: { y: 162, w: 230 },
    conveyors: [
      { x: 66, y: 74, w: 62, dir: 1 },
      { x: 162, y: 108, w: 58, dir: -1 }
    ],
    trampolines: [],
    skills: { blocker: 3, builder: 6, digger: 2, basher: 3, parachute: 6, firework: 2 },
    buildTerrain(t) {
      t.fillSnowRect(22, 74, 122, 16, true);
      t.fillSteelRect(22, 36, 10, 40);
      t.fillSnowRect(148, 108, 86, 16, true);
      t.fillSnowRect(230, 136, 80, 44, false);
      t.fillWaterRect(0, 162, 230, 18);
      t.fillSteelRect(230, 168, 80, 12);
    }
  },
  {
    id: 6, pack: 1, code: 'BLIZZARD 3', name: 'GIFT BOUNCE',
    hint: 'GIFT TRAMPOLINES LAUNCH ELVES UP TO HIGH LEDGES!',
    tutorial: false, total: 14, need: 10, time: 165, rate: 52,
    spawn: { x: 48, y: 88 }, exit: { x: 266, y: 66 },
    water: { y: 164, w: 320 },
    conveyors: [],
    trampolines: [
      { x: 112, y: 130, power: 48 },
      { x: 196, y: 98, power: 46 }
    ],
    skills: { blocker: 3, builder: 5, digger: 2, basher: 3, parachute: 4, firework: 2 },
    buildTerrain(t) {
      t.fillSnowRect(20, 130, 106, 20, true);
      t.fillSteelRect(20, 88, 10, 44);
      t.fillSnowRect(132, 98, 78, 18, true);
      t.fillSnowRect(218, 66, 86, 22, true);
      t.fillSteelRect(294, 34, 10, 54);
      t.fillWaterRect(0, 164, 320, 16);
    }
  },
  {
    id: 7, pack: 1, code: 'BLIZZARD 4', name: 'TWIN CHIMNEYS',
    hint: 'RIDE THE BELT, BOUNCE UP, AND BASH THE ONE-WAY GATE!',
    tutorial: false, total: 16, need: 12, time: 175, rate: 55,
    spawn: { x: 46, y: 34 }, exit: { x: 274, y: 142 },
    water: { y: 164, w: 224 },
    conveyors: [{ x: 64, y: 82, w: 54, dir: 1 }],
    trampolines: [{ x: 164, y: 124, power: 44 }],
    skills: { blocker: 3, builder: 5, digger: 3, basher: 4, parachute: 4, firework: 3 },
    buildTerrain(t) {
      t.fillSnowRect(20, 82, 114, 16, true);
      t.fillSteelRect(20, 34, 10, 50);
      t.fillSnowRect(126, 124, 54, 16, true);
      t.fillSnowRect(184, 94, 88, 16, true);
      t.fillOneWayRect(222, 66, 20, 28, 1);
      t.fillSteelRect(218, 56, 28, 10);
      t.fillSnowRect(224, 142, 86, 38, false);
      t.fillWaterRect(0, 164, 224, 16);
      t.fillSteelRect(224, 168, 86, 12);
    }
  },

  // ---------- PACK 3: FROSTBITE (High-Skill Finale Stages) ----------
  {
    id: 8, pack: 2, code: 'FROSTBITE 1', name: 'TRAMPOLINE EXPRESS',
    hint: 'CHAIN TWO GIFT SPRINGS OVER THE FROZEN MOAT!',
    tutorial: false, total: 16, need: 12, time: 170, rate: 56,
    spawn: { x: 44, y: 78 }, exit: { x: 278, y: 82 },
    water: { y: 162, w: 320 },
    conveyors: [{ x: 126, y: 112, w: 46, dir: 1 }],
    trampolines: [
      { x: 90, y: 126, power: 44 },
      { x: 186, y: 112, power: 46 }
    ],
    skills: { blocker: 3, builder: 6, digger: 2, basher: 2, parachute: 6, firework: 2 },
    buildTerrain(t) {
      t.fillSnowRect(18, 126, 86, 18, true);
      t.fillSteelRect(18, 78, 10, 50);
      t.fillSnowRect(114, 112, 86, 16, true);
      t.fillSnowRect(214, 82, 92, 20, true);
      t.fillSteelRect(296, 48, 10, 54);
      t.fillWaterRect(0, 162, 320, 18);
    }
  },
  {
    id: 9, pack: 2, code: 'FROSTBITE 2', name: 'STEEL LABYRINTH',
    hint: 'FIND THE SNOW POCKETS BETWEEN THE RIVETED STEEL!',
    tutorial: false, total: 16, need: 12, time: 185, rate: 54,
    spawn: { x: 50, y: 26 }, exit: { x: 268, y: 148 },
    water: { y: 164, w: 204 },
    conveyors: [{ x: 100, y: 110, w: 48, dir: 1 }],
    trampolines: [],
    skills: { blocker: 4, builder: 5, digger: 4, basher: 4, parachute: 6, firework: 3 },
    buildTerrain(t) {
      t.fillSteelRect(22, 60, 74, 12);
      t.fillSnowRect(96, 60, 44, 14, true);
      t.fillSteelRect(140, 60, 62, 12);
      t.fillSteelRect(22, 26, 10, 36);
      t.fillSteelRect(192, 26, 10, 46);
      t.fillSnowRect(48, 110, 146, 14, true);
      t.fillSteelRect(48, 78, 10, 34);
      t.fillOneWayRect(156, 82, 20, 28, 1);
      t.fillSteelRect(152, 72, 28, 10);
      t.fillSnowRect(204, 148, 104, 32, false);
      t.fillWaterRect(0, 164, 204, 16);
      t.fillSteelRect(204, 168, 104, 12);
    }
  },
  {
    id: 10, pack: 2, code: 'FROSTBITE 3', name: 'CANDY EXPRESS',
    hint: 'BEAT THE REVERSE CONVEYOR WITH A WELL-TIMED BRIDGE!',
    tutorial: false, total: 18, need: 14, time: 190, rate: 58,
    spawn: { x: 46, y: 34 }, exit: { x: 274, y: 142 },
    water: { y: 164, w: 224 },
    conveyors: [
      { x: 74, y: 76, w: 50, dir: -1 },
      { x: 164, y: 112, w: 46, dir: 1 }
    ],
    trampolines: [{ x: 220, y: 112, power: 38 }],
    skills: { blocker: 4, builder: 7, digger: 3, basher: 4, parachute: 6, firework: 3 },
    buildTerrain(t) {
      t.fillSnowRect(20, 76, 120, 16, true);
      t.fillSteelRect(20, 34, 10, 44);
      t.fillSnowRect(150, 112, 82, 16, true);
      t.fillSnowRect(224, 142, 84, 38, false);
      t.fillOneWayRect(236, 114, 18, 28, 1);
      t.fillSteelRect(232, 104, 26, 10);
      t.fillWaterRect(0, 164, 224, 16);
      t.fillSteelRect(224, 168, 84, 12);
    }
  },
  {
    id: 11, pack: 2, code: 'FROSTBITE 4', name: "SANTA'S SLEIGH",
    hint: 'GRAND FINALE! COMBINE EVERY SKILL AND MECHANIC!',
    tutorial: false, total: 20, need: 15, time: 210, rate: 60,
    spawn: { x: 44, y: 26 }, exit: { x: 276, y: 74 },
    water: { y: 164, w: 320 },
    conveyors: [{ x: 70, y: 116, w: 52, dir: 1 }],
    trampolines: [
      { x: 144, y: 116, power: 44 },
      { x: 216, y: 110, power: 48 }
    ],
    skills: { blocker: 5, builder: 7, digger: 4, basher: 5, parachute: 8, firework: 4 },
    buildTerrain(t) {
      t.fillSteelRect(18, 60, 56, 12);
      t.fillSnowRect(74, 60, 48, 14, true);
      t.fillSteelRect(18, 26, 10, 36);
      t.fillSteelRect(122, 26, 10, 48);
      t.fillSnowRect(46, 116, 112, 16, true);
      t.fillSteelRect(46, 84, 10, 34);
      t.fillSnowRect(166, 110, 62, 16, true);
      t.fillOneWayRect(182, 82, 18, 28, 1);
      t.fillSteelRect(178, 72, 26, 10);
      t.fillSnowRect(236, 74, 72, 20, true);
      t.fillSteelRect(298, 42, 10, 52);
      t.fillWaterRect(0, 164, 320, 16);
    }
  }
];

export const PRESET_CODES = {
  A: 'ELF91:' + btoa(JSON.stringify({
    v:2, p:1, tot:12, nd:8, sp:[48,36], ex:[268,128],
    r:[['s',20,76,100,16],['t',20,36,10,42],['s',156,100,64,16],['s',232,128,72,36],['w',0,164,232,16]],
    cv:[[62,76,48,1]], tr:[]
  })),
  B: 'ELF91:' + btoa(JSON.stringify({
    v:2, p:2, tot:12, nd:8, sp:[48,88], ex:[266,68],
    r:[['s',20,128,108,18],['t',20,88,10,42],['s',144,96,68,16],['s',224,68,80,18],['w',0,164,320,16]],
    cv:[], tr:[[108,128,48],[192,96,46]]
  }))
};
