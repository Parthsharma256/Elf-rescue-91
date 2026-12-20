import { W, H } from './constants.js';
import { Terrain, createPackBackdrops } from './terrain.js';
import { renderScene } from './renderer.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const stageWrap = document.getElementById('stageWrap');
ctx.imageSmoothingEnabled = false;

const terrain = new Terrain();
const packBackdrops = createPackBackdrops();
terrain.fillSnowRect(30, 128, 260, 26, true);
terrain.fillSteelRect(30, 154, 260, 16);

const stars = Array.from({ length: 40 }, (_, i) => ({
  x: (i * 53 + 17) % W, y: (i * 29 + 7) % 86,
  bright: i % 4 === 0, phase: i * 0.7
}));
const snowflakes = Array.from({ length: 42 }, (_, i) => ({
  x: (i * 37) % W, y: (i * 23) % H,
  vy: 0.14 + (i % 3) * 0.08, size: i % 5 === 0 ? 2 : 1
}));

let tickCount = 0;
function resizeCanvas() {
  const r = stageWrap.getBoundingClientRect();
  const s = Math.min(r.width / W, r.height / H);
  canvas.style.width = Math.max(160, Math.floor(W * s)) + 'px';
  canvas.style.height = Math.max(90, Math.floor(H * s)) + 'px';
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function loop() {
  tickCount++;
  for (const f of snowflakes) {
    f.y += f.vy;
    f.x -= 0.14;
    if (f.y > H) { f.y = -2; f.x = Math.random() * W; }
    if (f.x < 0) f.x += W;
  }
  renderScene(ctx, null, { packBackdrops, terrain, stars, snowflakes, tickCount, currentLevel: null, elves: [], particles: [] });
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
