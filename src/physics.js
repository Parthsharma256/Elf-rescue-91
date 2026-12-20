import { W, H, MAT_WATER } from './constants.js';

export function createElf(x, y) {
  return {
    x, y, dir: 1, action: 'fall',
    hasChute: false, fallDist: 0, vy: 0,
    timer: 0, buildCount: 0, fireworkTimer: -1,
    anim: 0, alive: true, rescued: false
  };
}

export function stepElf(e, lvl, env) {
  if (e.state === 'dead' || e.state === 'saved') return;
  const { terrain, particles, audio, onSaved, onLost } = env;
  e.anim++;
  if (e.y > H + 8 || e.x < -8 || e.x > W + 8) {
    e.state = 'dead';
    onLost();
    return;
  }
  if (terrain.get(e.x, e.y) === MAT_WATER) {
    e.state = 'dead';
    if (audio) audio.splash();
    onLost();
    return;
  }
  const dxEx = Math.abs(e.x - lvl.exit.x);
  const dyEx = Math.abs(e.y - lvl.exit.y);
  if (dxEx < 8 && dyEx < 10 && e.state !== 'falling') {
    e.state = 'saved';
    if (audio) audio.saved();
    onSaved();
    return;
  }
  const groundBelow = terrain.isSolid(e.x, e.y + 1);
  if (!groundBelow) {
    e.state = 'falling';
    e.vy = Math.min(2.4, e.vy + 0.14);
    const steps = Math.max(1, Math.ceil(Math.abs(e.vy)));
    for (let s = 0; s < steps; s++) {
      if (terrain.isSolid(e.x, e.y + 1)) {
        if (e.fallDist > 42) {
          e.state = 'dead';
          onLost();
          return;
        }
        e.fallDist = 0;
        e.vy = 0;
        e.state = 'walking';
        break;
      }
      e.y += e.vy / steps;
      e.fallDist += Math.abs(e.vy / steps);
    }
    return;
  }
  e.fallDist = 0;
  e.vy = 0;
  e.state = 'walking';
  const nx = e.x + e.dir * 0.45;
  let climbed = false;
  for (let up = 0; up <= 5; up++) {
    if (!terrain.isSolid(nx, e.y - up) && !terrain.isSolid(nx, e.y - up - 5)) {
      e.x = nx;
      e.y = e.y - up;
      climbed = true;
      break;
    }
  }
  if (!climbed) e.dir *= -1;
}
export function findElfAt(elves, px, py) {
  let best = null, bestD = 14;
  for (let i = 0; i < elves.length; i++) {
    const e = elves[i];
    if (!e.alive) continue;
    const d = Math.hypot(e.x - px, (e.y - 4) - py);
    if (d < bestD) { bestD = d; best = e; }
  }
  return best;
}

