import { W, H, MAT_WATER } from './constants.js';

export function spawnParticles(particles, x, y, count, colors, speedScale = 1.2) {
  for (let i = 0; i < count; i++) {
    const ang = Math.random() * Math.PI * 2;
    const spd = (0.35 + Math.random() * 1.1) * speedScale;
    particles.push({
      x, y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 0.6,
      life: 16 + ((Math.random() * 18) | 0),
      color: colors[(Math.random() * colors.length) | 0],
      sz: Math.random() > 0.65 ? 2 : 1
    });
  }
}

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
  if (e.state === 'digging') {
    e.workTick++;
    if (e.workTick % 5 === 0) {
      const res = terrain.carveRect((e.x | 0) - 4, (e.y | 0) + 1, 9, 2, 0);
      if (res.hitSteel) {
        e.state = 'walking';
        if (audio) audio.bonk();
        spawnParticles(particles, e.x, e.y + 1, 5, ['#9eb4d8', '#ffffff'], 0.9);
      } else if (res.carved > 0) {
        e.y += 1.5;
        if (audio) audio.dig();
        spawnParticles(particles, e.x, e.y + 1, 3, ['#ffffff', '#c8e4ff', '#744b3c'], 0.8);
      } else {
        e.state = 'walking';
      }
    }
    return;
  }
  if (e.state === 'building') {
    e.workTick++;
    if (e.workTick % 12 === 0) {
      const bx = e.dir > 0 ? (e.x | 0) + 1 : (e.x | 0) - 6;
      const by = (e.y | 0);
      terrain.placeBrick(bx, by, 6, 2, e.bricksLeft);
      if (audio) audio.build();
      spawnParticles(particles, bx + 3, by, 3, ['#ff4757', '#ffffff'], 0.6);
      e.x += e.dir * 3;
      e.y -= 1.2;
      e.bricksLeft--;
      if (terrain.isSolid(e.x + e.dir * 2, e.y - 6) || e.bricksLeft <= 0) {
        if (terrain.isSolid(e.x + e.dir * 2, e.y - 6)) e.dir *= -1;
        e.state = 'walking';
      }
    }
    return;
  }
  if (e.state === 'bashing') {
    e.workTick++;
    if (e.workTick % 4 === 0) {
      const bx = e.dir > 0 ? (e.x | 0) + 1 : (e.x | 0) - 5;
      const res = terrain.carveRect(bx, (e.y | 0) - 9, 4, 10, e.dir);
      if (res.hitSteel) {
        e.state = 'walking';
        e.dir *= -1;
        if (audio) audio.bonk();
        spawnParticles(particles, bx + 2, e.y - 4, 5, ['#9eb4d8', '#ffd166'], 1.0);
      } else if (res.carved > 0) {
        e.x += e.dir * 1.4;
        if (audio) audio.bash();
        spawnParticles(particles, bx + 2, e.y - 4, 3, ['#e8f4ff', '#805344'], 0.9);
      } else {
        e.x += e.dir * 1.4;
        if (e.workTick > 12) e.state = 'walking';
      }
    }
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

export function assignSkillToElf(e, selectedSkill, skillCounts, particles, showToast) {
  if (!e || !e.alive) return false;
  const sk = selectedSkill;
  if ((skillCounts[sk] || 0) <= 0) { showToast('NO ' + sk.toUpperCase() + ' LEFT!'); return false; }
  if (sk === 'parachute') {
    if (e.hasChute) return false;
    e.hasChute = true;
  } else if (sk === 'firework') {
    if (e.fireworkTimer > 0) return false;
    e.fireworkTimer = 75;
  } else if (sk === 'blocker') {
    if (e.action !== 'walk') return false;
    e.action = 'blocker';
  } else if (sk === 'builder') {
    if (e.action === 'fall' || e.action === 'bounce' || e.action === 'blocker' || e.action === 'builder') return false;
    e.action = 'builder'; e.buildCount = 0; e.timer = 0;
  } else if (sk === 'digger') {
    if (e.action === 'fall' || e.action === 'bounce' || e.action === 'blocker' || e.action === 'digger') return false;
    e.action = 'digger'; e.timer = 0;
  } else if (sk === 'basher') {
    if (e.action === 'fall' || e.action === 'bounce' || e.action === 'blocker' || e.action === 'basher') return false;
    e.action = 'basher'; e.timer = 0;
  }
  skillCounts[sk]--;
  audio.sfxAssign();
  spawnParticles(particles, e.x, e.y - 5, 6, ['#ffd166', '#ffffff'], 0.8);
  return true;
}
