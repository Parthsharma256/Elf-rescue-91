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

export function applyEditorTool(editor, px, py) {
  const gx = ((px / 4) | 0) * 4;
  const gy = ((py / 4) | 0) * 4;
  const sz = editor.brushSizes[editor.brushIdx];
  const t = editor.tool;
  if (t === 'hatch') {
    editor.spawn = { x: Math.max(20, Math.min(W - 20, gx)), y: Math.max(16, Math.min(H - 30, gy)) };
  } else if (t === 'exit') {
    editor.exit = { x: Math.max(20, Math.min(W - 20, gx)), y: Math.max(28, Math.min(H - 12, gy)) };
  } else if (t === 'conveyor') {
    editor.conveyors.push({ x: Math.max(4, gx - 20), y: gy, w: 42, dir: 1 });
    editor.painting = false;
  } else if (t === 'spring') {
    editor.trampolines.push({ x: gx, y: gy, power: 46 });
    editor.painting = false;
  } else {
    const rx = Math.max(0, gx - (sz >> 1));
    const ry = Math.max(0, gy - (sz >> 1));
    editor.rects.push({ t, x: rx, y: ry, w: sz, h: sz });
    if (t === 'erase') {
      editor.conveyors = editor.conveyors.filter(c => !(gx >= c.x - 4 && gx <= c.x + c.w + 4 && Math.abs(gy - c.y) < 10));
      editor.trampolines = editor.trampolines.filter(tr => Math.hypot(tr.x - gx, tr.y - gy) > 12);
    }
    if (editor.rects.length > 260) editor.rects.shift();
  }
}
