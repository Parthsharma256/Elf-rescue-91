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

export function encodeEditorLevel(editor) {
  const payload = {
    v: 2, p: editor.pack, tot: editor.total, nd: editor.need,
    sp: [editor.spawn.x, editor.spawn.y], ex: [editor.exit.x, editor.exit.y],
    r: editor.rects.map(r => [r.t[0], r.x, r.y, r.w, r.h]),
    cv: editor.conveyors.map(c => [c.x, c.y, c.w, c.dir]),
    tr: editor.trampolines.map(tr => [tr.x, tr.y, tr.power])
  };
  return 'ELF91:' + btoa(JSON.stringify(payload));
}

export function decodeEditorLevel(editor, str) {
  try {
    const clean = str.trim().replace(/^ELF91:/, '');
    const d = JSON.parse(atob(clean));
    const mapT = { s: 'snow', t: 'steel', w: 'water', o: 'oneway', e: 'erase' };
    editor.pack = Math.max(0, Math.min(2, d.p | 0));
    editor.total = Math.max(4, Math.min(24, d.tot || 10));
    editor.need = Math.max(1, Math.min(editor.total, d.nd || 6));
    editor.spawn = { x: d.sp[0] | 0, y: d.sp[1] | 0 };
    editor.exit = { x: d.ex[0] | 0, y: d.ex[1] | 0 };
    editor.rects = (d.r || []).map(a => ({ t: mapT[a[0]] || 'snow', x: a[1] | 0, y: a[2] | 0, w: a[3] | 0, h: a[4] | 0 }));
    editor.conveyors = (d.cv || []).map(a => ({ x: a[0] | 0, y: a[1] | 0, w: a[2] | 0, dir: a[3] || 1 }));
    editor.trampolines = (d.tr || []).map(a => ({ x: a[0] | 0, y: a[1] | 0, power: a[2] || 46 }));
    return true;
  } catch (_) {
    return false;
  }
}
