import { W, H } from './constants.js';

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
}
