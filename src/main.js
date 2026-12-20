import { W, H } from './constants.js';
import { Terrain, createPackBackdrops } from './terrain.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

const terrain = new Terrain();
const packBackdrops = createPackBackdrops();
terrain.fillSnowRect(30, 128, 260, 26, true);
terrain.fillSteelRect(30, 154, 260, 16);

function loop() {
  ctx.drawImage(packBackdrops[0], 0, 0);
  terrain.flush();
  ctx.drawImage(terrain.canvas, 0, 0);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
