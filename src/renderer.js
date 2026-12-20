import { W, H } from './constants.js';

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
  if (currentLevel) {
    drawHatch(ctx, currentLevel.hatch.x, currentLevel.hatch.y);
    drawExitCabin(ctx, currentLevel.exit.x, currentLevel.exit.y, tickCount);
  }
}
