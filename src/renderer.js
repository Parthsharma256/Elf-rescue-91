import { W, H, MAT_WATER, MAT_SNOW, MAT_STEEL, MAT_BRIDGE, MAT_ONEWAY_R, MAT_ONEWAY_L } from './constants.js';

export function makeSkillSvg(id) {
  const svgs = {
    blocker:   '<svg class="skill-icon" viewBox="0 0 16 16"><rect x="2" y="2" width="12" height="12" fill="#141824"/><rect x="3" y="3" width="4" height="3" fill="#4f5d84"/><rect x="8" y="3" width="5" height="3" fill="#4f5d84"/><rect x="3" y="7" width="6" height="3" fill="#3a4566"/><rect x="10" y="7" width="3" height="3" fill="#3a4566"/><rect x="3" y="11" width="4" height="2" fill="#4f5d84"/><rect x="8" y="11" width="5" height="2" fill="#4f5d84"/></svg>',
    builder:   '<svg class="skill-icon" viewBox="0 0 16 16"><rect x="1" y="11" width="6" height="3" fill="#141824"/><rect x="2" y="12" width="4" height="1" fill="#e63946"/><rect x="4" y="8" width="6" height="3" fill="#141824"/><rect x="5" y="9" width="4" height="1" fill="#ffffff"/><rect x="7" y="5" width="6" height="3" fill="#141824"/><rect x="8" y="6" width="4" height="1" fill="#e63946"/><rect x="10" y="2" width="5" height="3" fill="#141824"/><rect x="11" y="3" width="3" height="1" fill="#ffffff"/></svg>',
    digger:    '<svg class="skill-icon" viewBox="0 0 16 16"><rect x="7" y="1" width="2" height="10" fill="#141824"/><rect x="7" y="2" width="2" height="8" fill="#6e3f19"/><rect x="3" y="9" width="10" height="4" fill="#141824"/><rect x="4" y="10" width="8" height="2" fill="#4b5980"/><rect x="6" y="12" width="4" height="3" fill="#141824"/><rect x="7" y="12" width="2" height="2" fill="#eef2ff"/></svg>',
    basher:    '<svg class="skill-icon" viewBox="0 0 16 16"><rect x="1" y="7" width="10" height="3" fill="#141824"/><rect x="2" y="8" width="8" height="1" fill="#6e3f19"/><rect x="9" y="3" width="6" height="10" fill="#141824"/><rect x="10" y="4" width="4" height="8" fill="#3b4d78"/><rect x="13" y="5" width="1" height="6" fill="#eef2ff"/></svg>',
    parachute: '<svg class="skill-icon" viewBox="0 0 16 16"><rect x="2" y="2" width="12" height="5" fill="#141824"/><rect x="3" y="3" width="10" height="3" fill="#e63946"/><rect x="6" y="3" width="4" height="3" fill="#ffffff"/><rect x="4" y="7" width="1" height="4" fill="#141824"/><rect x="11" y="7" width="1" height="4" fill="#141824"/><rect x="5" y="11" width="6" height="4" fill="#141824"/><rect x="6" y="12" width="4" height="2" fill="#2ec474"/></svg>',
    firework:  '<svg class="skill-icon" viewBox="0 0 16 16"><rect x="4" y="5" width="8" height="9" fill="#141824"/><rect x="5" y="6" width="6" height="7" fill="#2d3345"/><rect x="6" y="7" width="2" height="2" fill="#9aa8cb"/><rect x="7" y="2" width="2" height="3" fill="#141824"/><rect x="9" y="1" width="3" height="2" fill="#ff9f1c"/><rect x="11" y="3" width="2" height="2" fill="#e63946"/></svg>'
  };
  return svgs[id] || '';
}

function drawHatch(ctx, x, y) {
  ctx.fillStyle = '#141824'; ctx.fillRect(x - 11, y - 6, 22, 9);
  ctx.fillStyle = '#6c3b1e'; ctx.fillRect(x - 10, y - 5, 20, 7);
  ctx.fillStyle = '#9c5b2e'; ctx.fillRect(x - 9, y - 4, 18, 4);
  for (let i = -10; i < 10; i += 2) {
    ctx.fillStyle = ((i >> 1) & 1) === 0 ? '#e63946' : '#f1faee';
    ctx.fillRect(x + i, y - 6, 2, 2);
  }
  ctx.fillStyle = '#2da84e'; ctx.fillRect(x - 2, y - 4, 4, 4);
  ctx.fillStyle = '#e63946'; ctx.fillRect(x - 1, y - 3, 2, 2);
}

function drawExitCabin(ctx, x, y, tickCount) {
  const cx = x | 0, cy = y | 0;
  ctx.fillStyle = '#141824'; ctx.fillRect(cx + 6, cy - 23, 6, 10);
  ctx.fillStyle = '#8b2e2e'; ctx.fillRect(cx + 7, cy - 22, 4, 8);
  const sm = (tickCount >> 2) % 10;
  ctx.fillStyle = '#d4e2f4';
  ctx.fillRect(cx + 7, cy - 25 - sm, 3, 2);
  ctx.fillRect(cx + 9, cy - 30 - ((sm + 5) % 10), 2, 2);

  ctx.fillStyle = '#141824'; ctx.fillRect(cx - 12, cy - 15, 24, 15);
  ctx.fillStyle = '#733e20'; ctx.fillRect(cx - 11, cy - 14, 22, 14);
  ctx.fillStyle = '#572d15';
  for (let ly = cy - 12; ly < cy; ly += 3) ctx.fillRect(cx - 11, ly, 22, 1);

  ctx.fillStyle = '#ffd166'; ctx.fillRect(cx - 4, cy - 10, 8, 10);
  ctx.fillStyle = '#ff9f1c'; ctx.fillRect(cx - 2, cy - 8, 4, 8);
  ctx.fillStyle = '#fff1a8';
  ctx.fillRect(cx + 6, cy - 10, 3, 3);
  ctx.fillRect(cx - 9, cy - 10, 3, 3);

  for (let row = 0; row < 10; row++) {
    const half = 2 + ((row * 13) / 9 | 0);
    const ry = cy - 24 + row;
    ctx.fillStyle = '#141824'; ctx.fillRect(cx - half - 1, ry, (half + 1) * 2, 1);
    ctx.fillStyle = row < 3 ? '#f1faee' : (row === 3 ? '#c6e2f8' : '#d62828');
    ctx.fillRect(cx - half, ry, half * 2, 1);
  }
  ctx.fillStyle = '#f1faee'; ctx.fillRect(cx - 13, cy - 15, 26, 2);
  const lights = ['#ffd166', '#52e585', '#4cc9f0', '#ff4d6d'];
  for (let i = -11; i <= 11; i += 5) {
    ctx.fillStyle = lights[(((i + 11) / 5) + (tickCount >> 3)) % lights.length | 0];
    ctx.fillRect(cx + i, cy - 13, 2, 1);
  }
}

function drawConveyors(ctx, lvl, tickCount) {
  for (let i = 0; i < lvl.conveyors.length; i++) {
    const cv = lvl.conveyors[i];
    ctx.fillStyle = '#141824'; ctx.fillRect(cv.x - 1, cv.y - 3, cv.w + 2, 5);
    ctx.fillStyle = '#3d4f97'; ctx.fillRect(cv.x, cv.y - 2, cv.w, 3);
    const phase = ((tickCount >> 1) * cv.dir) & 7;
    ctx.fillStyle = '#ffd166';
    for (let rx = 0; rx < cv.w; rx += 6) {
      const px = cv.x + ((rx + phase + 80) % cv.w);
      ctx.fillRect(px, cv.y - 2, 2, 1);
    }
    ctx.fillStyle = '#eef2ff';
    ctx.fillRect(cv.x, cv.y - 2, 2, 3);
    ctx.fillRect(cv.x + cv.w - 2, cv.y - 2, 2, 3);
  }
}

function drawWater(ctx, terrain, tickCount) {
  for (let y = 136; y < H; y += 2) {
    let runStart = -1;
    for (let x = 0; x <= W; x++) {
      const isW = x < W && terrain.mat[y * W + x] === MAT_WATER;
      if (isW && runStart < 0) runStart = x;
      else if (!isW && runStart >= 0) {
        ctx.fillStyle = (y < 166) ? '#1f6fb2' : '#0e3c73';
        ctx.fillRect(runStart, y, x - runStart, 2);
        if (y === 162 || y === 164) {
          ctx.fillStyle = '#9ad4f5';
          for (let wx = runStart; wx < x - 4; wx += 10) {
            const off = ((tickCount >> 2) + wx) % 10;
            ctx.fillRect(wx + (off >> 1), y, 4, 1);
          }
        }
        runStart = -1;
      }
    }
  }
}

function drawElf(ctx, e) {
  const x = e.x | 0, y = e.y | 0;
  const leg = (e.anim >> 2) % 2;

  if (e.hasChute && e.action === 'fall' && e.fallDist > 9) {
    ctx.fillStyle = '#141824'; ctx.fillRect(x - 6, y - 18, 12, 4);
    ctx.fillStyle = '#e63946'; ctx.fillRect(x - 5, y - 17, 10, 3);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 2, y - 17, 4, 3);
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(x - 4, y - 14, 1, 4); ctx.fillRect(x + 3, y - 14, 1, 4);
  }

  ctx.fillStyle = '#141824'; ctx.fillRect(x - 3, y - 9, 6, 9);
  ctx.fillStyle = '#3b2416';
  if (e.action === 'blocker') {
    ctx.fillRect(x - 3, y - 2, 2, 2); ctx.fillRect(x + 1, y - 2, 2, 2);
  } else {
    ctx.fillRect(x - 2 + (leg ? 1 : 0), y - 2, 2, 2);
    ctx.fillRect(x + (leg ? 0 : 1), y - 2, 2, 2);
  }

  ctx.fillStyle = e.action === 'blocker' ? '#e63946' : '#2ec474';
  ctx.fillRect(x - 2, y - 6, 4, 4);
  ctx.fillStyle = '#ffd166'; ctx.fillRect(x - 2, y - 4, 4, 1);

  if (e.action === 'blocker') {
    ctx.fillStyle = '#ffe0bd';
    ctx.fillRect(x - 4, y - 6, 2, 2); ctx.fillRect(x + 2, y - 6, 2, 2);
    ctx.fillStyle = '#e63946'; ctx.fillRect(x - 5, y - 9, 3, 3);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 4, y - 8, 1, 1);
  } else if (e.action === 'digger' || e.action === 'basher') {
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(x + e.dir * 2, y - 5 + (leg ? 2 : -1), 3, 2);
  } else if (e.action === 'builder') {
    ctx.fillStyle = '#ff4d6d'; ctx.fillRect(x + e.dir * 2, y - 5, 3, 2);
  }

  ctx.fillStyle = '#ffe0bd'; ctx.fillRect(x - 2, y - 8, 4, 2);
  ctx.fillStyle = '#141824'; ctx.fillRect(e.dir > 0 ? x + 1 : x - 2, y - 8, 1, 1);

  ctx.fillStyle = '#f1faee'; ctx.fillRect(x - 2, y - 9, 4, 1);
  ctx.fillStyle = '#e63946'; ctx.fillRect(x - 2, y - 11, 4, 2);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(e.dir > 0 ? x - 3 : x + 2, y - 11, 1, 2);

  if (e.fireworkTimer > 0) {
    const secs = Math.ceil(e.fireworkTimer / 25);
    ctx.fillStyle = '#141824'; ctx.fillRect(x - 4, y - 20, 8, 8);
    ctx.fillStyle = '#ffd166'; ctx.font = 'bold 7px monospace'; ctx.textAlign = 'center';
    ctx.fillText(String(secs), x, y - 14);
  }
}

function drawHoverPreview(ctx, e, selectedSkill) {
  const hx = e.x | 0, hy = e.y | 0;
  ctx.fillStyle = 'rgba(255, 209, 102, 0.75)';
  if (selectedSkill === 'builder') {
    for (let i = 0; i < 6; i++) ctx.fillRect(hx + e.dir * (i * 4), hy - 2 - i * 2, 4, 1);
  } else if (selectedSkill === 'digger') {
    for (let dy = 2; dy <= 16; dy += 3) ctx.fillRect(hx - 4, hy + dy, 9, 1);
  } else if (selectedSkill === 'basher') {
    for (let dx = 3; dx <= 16; dx += 3) ctx.fillRect(hx + e.dir * dx, hy - 8, 1, 8);
  } else if (selectedSkill === 'firework') {
    ctx.fillRect(hx - 12, hy - 3, 2, 1); ctx.fillRect(hx + 10, hy - 3, 2, 1);
    ctx.fillRect(hx, hy - 15, 1, 2); ctx.fillRect(hx, hy + 8, 1, 2);
  }
}

function drawTutorialOverlay(ctx, lvl, state, skillCounts, elves, tickCount) {
  if (!lvl.tutorial || state !== 'playing') return;
  if (skillCounts.digger < lvl.skills.digger) return;
  const target = elves.find(e => e.alive && e.action === 'walk' && e.y < 95);
  if (!target) return;
  const bob = ((Math.sin(tickCount * 0.2) * 2) | 0);
  const tx = target.x | 0;
  const ty = (target.y - 16 + bob) | 0;
  ctx.fillStyle = '#141824'; ctx.fillRect(tx - 2, ty - 6, 5, 6);
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(tx - 1, ty - 5, 3, 4);
  ctx.fillRect(tx - 3, ty - 1, 7, 1);
  ctx.fillRect(tx - 2, ty, 5, 1);
  ctx.fillRect(tx - 1, ty + 1, 3, 1);
  const lx = Math.max(58, Math.min(W - 58, tx));
  const ly = 96;
  ctx.fillStyle = '#141824'; ctx.fillRect(lx - 34, ly, 68, 11);
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(lx - 34, ly, 68, 1); ctx.fillRect(lx - 34, ly + 10, 68, 1);
  ctx.font = 'bold 6px monospace'; ctx.textAlign = 'center';
  ctx.fillText('TAP ELF TO DIG', lx, ly + 8);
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
  for (let i = 0; i < elves.length; i++) {
    const e = elves[i];
    if (e.alive) miniCtx.fillRect(e.x >> 1, (e.y >> 1) - 1, 2, 2);
  }
}

export function renderScene(ctx, miniCtx, g) {
  const { packBackdrops, terrain, stars, snowflakes, tickCount, currentLevel, elves, particles, hoveredElf, selectedSkill, state, skillCounts } = g;
  const packId = currentLevel ? (currentLevel.pack || 0) : 0;
  ctx.drawImage(packBackdrops[packId] || packBackdrops[0], 0, 0);
  for (const s of stars) {
    if (Math.sin(tickCount * 0.08 + s.phase) > -0.3) {
      ctx.fillStyle = s.bright ? '#ffffff' : '#9eb8f0';
      ctx.fillRect(s.x, s.y, 1, 1);
    }
  }
  for (const f of snowflakes) {
    ctx.fillStyle = f.size > 1 ? '#eaf4ff' : '#9ec2ea';
    ctx.fillRect(f.x | 0, f.y | 0, f.size, f.size);
  }
  terrain.flush();
  ctx.drawImage(terrain.canvas, 0, 0);
  drawWater(ctx, terrain, tickCount);
  if (currentLevel) {
    drawConveyors(ctx, currentLevel, tickCount);
    drawHatch(ctx, currentLevel.hatch.x, currentLevel.hatch.y);
    drawExitCabin(ctx, currentLevel.exit.x, currentLevel.exit.y, tickCount);
  }
  for (const e of elves) drawElf(ctx, e);
  if (hoveredElf && hoveredElf.state !== 'dead' && hoveredElf.state !== 'saved') {
    const hx = (hoveredElf.x | 0) - 6, hy = (hoveredElf.y | 0) - 11;
    ctx.fillStyle = '#ffd166';
    ctx.fillRect(hx, hy, 3, 1); ctx.fillRect(hx, hy, 1, 3);
    ctx.fillRect(hx + 9, hy, 3, 1); ctx.fillRect(hx + 11, hy, 1, 3);
    ctx.fillRect(hx, hy + 11, 3, 1); ctx.fillRect(hx, hy + 9, 1, 3);
    ctx.fillRect(hx + 9, hy + 11, 3, 1); ctx.fillRect(hx + 11, hy + 9, 1, 3);
  }
  if (hoveredElf) drawHoverPreview(ctx, hoveredElf, selectedSkill);
  for (const p of particles) {
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x | 0, p.y | 0, p.size, p.size);
  }
  if (currentLevel) drawTutorialOverlay(ctx, currentLevel, state, skillCounts, elves, tickCount);
  if (miniCtx) renderMinimap(miniCtx, terrain, currentLevel, elves);
}
