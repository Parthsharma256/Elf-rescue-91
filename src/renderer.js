import { W, H, MAT_WATER } from './constants.js';

const ICONS = {
  blocker: '<svg class="skill-icon" viewBox="0 0 16 16"><rect x="2" y="2" width="12" height="12" fill="#e63946"/><rect x="4" y="6" width="8" height="4" fill="#fff"/></svg>',
  builder: '<svg class="skill-icon" viewBox="0 0 16 16"><rect x="2" y="11" width="5" height="3" fill="#ffd166"/><rect x="6" y="7" width="5" height="3" fill="#e63946"/><rect x="10" y="3" width="4" height="3" fill="#ffd166"/></svg>',
  digger: '<svg class="skill-icon" viewBox="0 0 16 16"><rect x="7" y="2" width="2" height="8" fill="#c68b59"/><rect x="4" y="9" width="8" height="4" fill="#9aa8cb"/></svg>',
  basher: '<svg class="skill-icon" viewBox="0 0 16 16"><rect x="2" y="7" width="8" height="2" fill="#c68b59"/><rect x="9" y="3" width="5" height="10" fill="#9aa8cb"/></svg>',
  parachute: '<svg class="skill-icon" viewBox="0 0 16 16"><rect x="2" y="2" width="12" height="5" fill="#e63946"/><rect x="6" y="2" width="4" height="5" fill="#fff"/><rect x="6" y="10" width="4" height="4" fill="#2ec474"/></svg>',
  firework: '<svg class="skill-icon" viewBox="0 0 16 16"><rect x="5" y="6" width="6" height="8" fill="#3a4566"/><rect x="7" y="2" width="2" height="4" fill="#ffd166"/><rect x="9" y="1" width="3" height="2" fill="#e63946"/></svg>'
};

export function makeSkillSvg(id) {
  return ICONS[id] || '';
}

function drawHatch(ctx, x, y) {
  ctx.fillStyle = '#5c3317';
  ctx.fillRect(x - 10, y - 5, 20, 6);
  ctx.fillStyle = '#e63946';
  ctx.fillRect(x - 10, y - 6, 20, 2);
  ctx.fillStyle = '#2ec474';
  ctx.fillRect(x - 2, y - 4, 4, 4);
}

function drawCabin(ctx, x, y, tick) {
  const cx = x | 0, cy = y | 0;
  ctx.fillStyle = '#733e20';
  ctx.fillRect(cx - 11, cy - 14, 22, 14);
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(cx - 4, cy - 10, 8, 10);
  ctx.fillRect(cx - 9, cy - 10, 3, 3);
  ctx.fillRect(cx + 6, cy - 10, 3, 3);
  ctx.fillStyle = '#d62828';
  ctx.fillRect(cx - 13, cy - 20, 26, 6);
  ctx.fillStyle = '#f1faee';
  ctx.fillRect(cx - 13, cy - 21, 26, 2);
  ctx.fillStyle = (tick >> 3) % 2 ? '#ffd166' : '#52e585';
  ctx.fillRect(cx - 10, cy - 14, 2, 1);
  ctx.fillRect(cx + 8, cy - 14, 2, 1);
}

function drawProps(ctx, lvl, tick) {
  for (const cv of lvl.conveyors) {
    ctx.fillStyle = '#3d4f97';
    ctx.fillRect(cv.x, cv.y - 2, cv.w, 3);
    const shift = ((tick >> 1) * cv.dir) & 7;
    ctx.fillStyle = '#ffd166';
    for (let rx = 0; rx < cv.w; rx += 6) {
      ctx.fillRect(cv.x + ((rx + shift + 80) % cv.w), cv.y - 2, 2, 1);
    }
  }
  for (const tr of lvl.trampolines) {
    const bx = tr.x | 0, by = tr.y | 0;
    ctx.fillStyle = '#e63946';
    ctx.fillRect(bx - 5, by - 5, 10, 5);
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(bx - 5, by - 3, 10, 1);
    ctx.fillRect(bx - 1, by - 5, 2, 5);
  }
}

function drawWater(ctx, terrain, tick) {
  for (let y = 136; y < H; y += 2) {
    let start = -1;
    for (let x = 0; x <= W; x++) {
      const wet = x < W && terrain.mat[y * W + x] === MAT_WATER;
      if (wet && start < 0) start = x;
      else if (!wet && start >= 0) {
        ctx.fillStyle = y < 166 ? '#1f6fb2' : '#0e3c73';
        ctx.fillRect(start, y, x - start, 2);
        if (y === 162) {
          ctx.fillStyle = '#9ad4f5';
          const off = (tick >> 2) % 8;
          for (let wx = start + off; wx < x - 3; wx += 10) ctx.fillRect(wx, y, 3, 1);
        }
        start = -1;
      }
    }
  }
}

function drawElf(ctx, e) {
  const x = e.x | 0, y = e.y | 0;
  if (e.hasChute && e.action === 'fall' && e.fallDist > 9) {
    ctx.fillStyle = '#e63946';
    ctx.fillRect(x - 5, y - 17, 10, 3);
    ctx.fillStyle = '#fff';
    ctx.fillRect(x - 2, y - 17, 4, 3);
  }
  ctx.fillStyle = e.action === 'blocker' ? '#e63946' : '#2ec474';
  ctx.fillRect(x - 2, y - 6, 4, 6);
  ctx.fillStyle = '#ffe0bd';
  ctx.fillRect(x - 2, y - 8, 4, 2);
  ctx.fillStyle = '#e63946';
  ctx.fillRect(x - 2, y - 10, 4, 2);
  ctx.fillStyle = '#fff';
  ctx.fillRect(e.dir > 0 ? x - 3 : x + 2, y - 10, 1, 1);

  if (e.fireworkTimer > 0) {
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 7px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(String(Math.ceil(e.fireworkTimer / 25)), x, y - 13);
  }
}

export function renderMinimap(miniCtx, terrain, lvl, elves) {
  miniCtx.fillStyle = '#080e1c';
  miniCtx.fillRect(0, 0, 160, 90);
  miniCtx.drawImage(terrain.canvas, 0, 0, 160, 90);
  miniCtx.fillStyle = '#ffd166';
  miniCtx.fillRect((lvl.exit.x >> 1) - 2, (lvl.exit.y >> 1) - 4, 4, 4);
  miniCtx.fillStyle = '#ff4d57';
  miniCtx.fillRect((lvl.spawn.x >> 1) - 2, (lvl.spawn.y >> 1) - 1, 4, 2);
  miniCtx.fillStyle = '#52e585';
  for (const e of elves) {
    if (e.alive) miniCtx.fillRect(e.x >> 1, (e.y >> 1) - 1, 2, 2);
  }
}

export function renderScene(ctx, miniCtx, g) {
  const {
    terrain, bgCanvases, activeLevel: lvl, stars, elves, particles, snowBg,
    state, paused, shake, tickCount, hoveredElf, hoverPos, editor
  } = g;
  terrain.flush();

  ctx.save();
  if (shake > 0) {
    ctx.translate(((Math.random() - 0.5) * shake) | 0, ((Math.random() - 0.5) * shake) | 0);
  }

  ctx.drawImage(bgCanvases[lvl.pack || 0], 0, 0);
  ctx.fillStyle = '#fff8d6';
  for (const st of stars) ctx.fillRect(st.x, st.y, 1, 1);

  drawWater(ctx, terrain, tickCount);
  ctx.drawImage(terrain.canvas, 0, 0);
  drawProps(ctx, lvl, tickCount);
  drawHatch(ctx, lvl.spawn.x, lvl.spawn.y);
  drawCabin(ctx, lvl.exit.x, lvl.exit.y, tickCount);

  for (const e of elves) {
    if (e.alive) drawElf(ctx, e);
  }

  if (state === 'playing' && hoveredElf && hoveredElf.alive) {
    ctx.strokeStyle = '#ffd166';
    ctx.strokeRect((hoveredElf.x | 0) - 5.5, (hoveredElf.y | 0) - 12.5, 11, 13);
  }

  if (state === 'editor' && hoverPos) {
    const sz = editor.brushSizes[editor.brushIdx];
    const gx = ((hoverPos.x / 4) | 0) * 4;
    const gy = ((hoverPos.y / 4) | 0) * 4;
    ctx.strokeStyle = '#ffd166';
    ctx.strokeRect(gx - (sz >> 1) + 0.5, gy - (sz >> 1) + 0.5, sz, sz);
  }

  for (const p of particles) {
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x | 0, p.y | 0, p.sz, p.sz);
  }

  ctx.fillStyle = '#eef6ff';
  for (const s of snowBg) ctx.fillRect(s.x | 0, s.y | 0, s.sz, s.sz);

  if (state === 'playing' && paused) {
    ctx.fillStyle = '#141824';
    ctx.fillRect(W / 2 - 58, 8, 116, 12);
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 6px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED - ASSIGN SKILLS', W / 2, 16);
  }

  ctx.restore();
  if (state !== 'editor' && tickCount % 2 === 0) {
    renderMinimap(miniCtx, terrain, lvl, elves);
  }
}
