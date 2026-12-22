import { W, H } from './constants.js';

export function createEditorState() {
  return {
    tool: 'snow',
    brushSizes: [8, 16, 24],
    brushIdx: 1,
    painting: false,
    pack: 0,
    total: 10,
    need: 6,
    spawn: { x: 64, y: 38 },
    exit: { x: 256, y: 142 },
    rects: [
      { t: 'snow', x: 30, y: 74, w: 120, h: 16 },
      { t: 'snow', x: 170, y: 142, w: 120, h: 38 },
      { t: 'water', x: 0, y: 164, w: 170, h: 16 }
    ],
    conveyors: [],
    trampolines: []
  };
}

export function buildCustomLevelObject(editor) {
  return {
    id: 99,
    pack: editor.pack,
    code: 'CUSTOM',
    name: 'WORKSHOP STAGE',
    hint: 'PLAYTESTING YOUR CUSTOM WORKSHOP STAGE!',
    tutorial: false,
    total: editor.total,
    need: editor.need,
    time: 180,
    rate: 52,
    spawn: { ...editor.spawn },
    exit: { ...editor.exit },
    water: null,
    conveyors: editor.conveyors.map(c => ({ ...c })),
    trampolines: editor.trampolines.map(tr => ({ ...tr })),
    skills: { blocker: 6, builder: 8, digger: 6, basher: 6, parachute: 8, firework: 4 },
    buildTerrain(t) {
      editor.rects.forEach(r => {
        if (r.t === 'snow') t.fillSnowRect(r.x, r.y, r.w, r.h, false);
        else if (r.t === 'steel') t.fillSteelRect(r.x, r.y, r.w, r.h);
        else if (r.t === 'water') t.fillWaterRect(r.x, r.y, r.w, r.h);
        else if (r.t === 'oneway') t.fillOneWayRect(r.x, r.y, r.w, r.h, 1);
        else if (r.t === 'erase') t.carveRect(r.x, r.y, r.w, r.h, 1);
      });
    }
  };
}
