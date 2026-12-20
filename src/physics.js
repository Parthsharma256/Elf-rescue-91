import { W, H, MAT_WATER } from './constants.js';
const audio = null;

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
  const { terrain, elves, particles, tickCount, onSave, onLost, onBlast } = env;
  e.anim++;

  if (e.fireworkTimer > 0) {
    e.fireworkTimer--;
    if (e.fireworkTimer % 6 === 0) {
      spawnParticles(particles, e.x, e.y - 8, 2, ['#ffd166', '#ff4d6d', '#ffffff'], 0.6);
    }
    if (e.fireworkTimer === 0) {
      terrain.carveCircle(e.x | 0, (e.y - 3) | 0, 13);
      spawnParticles(particles, e.x, e.y - 4, 26, ['#e63946', '#ffd166', '#52e585', '#ffffff'], 1.9);
      audio && audio.sfxBlast();
      onBlast();
      e.alive = false;
      onLost();
      return;
    }
  }

  if (e.action !== 'blocker') {
    const dx = Math.abs(e.x - lvl.exit.x);
    const dy = Math.abs(e.y - lvl.exit.y);
    if (dx < 9 && dy < 10) {
      e.alive = false;
      e.rescued = true;
      onSave();
      audio && audio.sfxSave();
      spawnParticles(particles, lvl.exit.x, lvl.exit.y - 8, 12, ['#ffd166', '#52e585', '#ffffff'], 1.2);
      return;
    }
  }

  if (e.y >= H - 2 || e.x < 2 || e.x > W - 2 || terrain.get(e.x, e.y) === MAT_WATER) {
    e.alive = false;
    onLost();
    audio && audio.sfxSplat();
    spawnParticles(particles, e.x, Math.min(H - 4, e.y), 9, ['#a8dadc', '#ffffff', '#4cc9f0'], 1.0);
    return;
  }

  if (e.action === 'bounce') {
    e.x += e.dir * 1.1;
    e.y += e.vy;
    e.vy += 0.16;
    if (terrain.isSolid(e.x, e.y - 8) && e.vy < 0) e.vy = 0.2;
    if (e.vy > 0) {
      if (terrain.isSolid(e.x, e.y + 1)) {
        e.action = 'walk';
        e.fallDist = 0;
        e.vy = 0;
      } else if (e.vy > 1.8) {
        e.action = 'fall';
        e.fallDist = 0;
      }
    }
    return;
  }

  if (e.action === 'blocker') {
    if (!terrain.isSolid(e.x, e.y + 1)) { e.action = 'fall'; e.fallDist = 0; }
    return;
  }

  if (e.action === 'fall') {
    const useChute = e.hasChute && e.fallDist > 10;
    const fallStep = useChute ? 1 : 2;
    for (let s = 0; s < fallStep; s++) {
      for (let t = 0; t < lvl.trampolines.length; t++) {
        const tr = lvl.trampolines[t];
        if (Math.abs(e.x - tr.x) < 7 && Math.abs(e.y - tr.y) <= 3) {
          e.action = 'bounce';
          e.vy = -Math.sqrt(tr.power * 0.24);
          e.fallDist = 0;
          audio && audio.sfxBounce();
          spawnParticles(particles, tr.x, tr.y - 2, 8, ['#ffd166', '#e63946', '#ffffff'], 1.1);
          return;
        }
      }
      if (terrain.isSolid(e.x, e.y + 1)) {
        if (e.fallDist > 42 && !e.hasChute) {
          e.alive = false;
          onLost();
          audio && audio.sfxSplat();
          spawnParticles(particles, e.x, e.y - 2, 10, ['#e63946', '#ffffff'], 1.0);
          return;
        }
        e.action = 'walk';
        e.fallDist = 0;
        break;
      }
      e.y++;
      e.fallDist++;
    }
    return;
  }

  if (e.action === 'digger') {
    e.timer++;
    if (e.timer % 5 === 0) {
      const res = terrain.carveRect((e.x - 4) | 0, e.y | 0, 9, 2, 0);
      if (res.hitSteel) {
        audio && audio.sfxSteel();
        spawnParticles(particles, e.x, e.y, 5, ['#ffd166', '#ffffff'], 0.8);
        e.action = 'walk';
        return;
      }
      if (res.carved > 0) {
        audio && audio.sfxDig();
        spawnParticles(particles, e.x, e.y, 3, ['#f1faee', '#a8dadc', '#8a5a3f'], 0.7);
        e.y += 2;
      } else {
        e.action = 'fall';
        e.fallDist = 0;
      }
    }
    return;
  }

  if (e.action === 'basher') {
    e.timer++;
    if (e.timer % 4 === 0) {
      const bx = e.dir > 0 ? (e.x + 2) | 0 : (e.x - 6) | 0;
      const res = terrain.carveRect(bx, (e.y - 9) | 0, 5, 10, e.dir);
      if (res.hitSteel) {
        audio && audio.sfxSteel();
        spawnParticles(particles, e.x + e.dir * 3, e.y - 5, 6, ['#ffd166', '#ffffff'], 0.9);
        e.dir *= -1;
        e.action = 'walk';
        return;
      }
      if (res.carved > 0) {
        audio && audio.sfxDig();
        spawnParticles(particles, e.x + e.dir * 4, e.y - 4, 3, ['#f1faee', '#8a5a3f'], 0.7);
        e.x += e.dir * 2;
        if (!terrain.isSolid(e.x, e.y + 1)) { e.action = 'fall'; e.fallDist = 0; }
      } else {
        e.action = 'walk';
      }
    }
    return;
  }

  if (e.action === 'builder') {
    e.timer++;
    if (e.timer % 9 === 0) {
      if (e.buildCount >= 12) { e.action = 'walk'; return; }
      const bx = e.dir > 0 ? (e.x) | 0 : (e.x - 7) | 0;
      const by = (e.y - 1) | 0;
      if (terrain.isSolid(e.x + e.dir * 3, e.y - 9)) {
        e.dir *= -1;
        e.action = 'walk';
        return;
      }
      terrain.placeBrick(bx, by, 8, 2, e.buildCount);
      e.buildCount++;
      e.x += e.dir * 3;
      e.y -= 2;
      if (e.buildCount >= 10) audio && audio.sfxWarn();
      else audio && audio.sfxBuild();
      spawnParticles(particles, e.x, e.y, 2, ['#e63946', '#ffffff'], 0.5);
    }
    return;
  }

  if (e.action === 'walk') {
    for (let t = 0; t < lvl.trampolines.length; t++) {
      const tr = lvl.trampolines[t];
      if (Math.abs(e.x - tr.x) < 6 && Math.abs(e.y - tr.y) <= 4) {
        e.action = 'bounce';
        e.vy = -Math.sqrt(tr.power * 0.24);
        e.fallDist = 0;
        audio && audio.sfxBounce();
        spawnParticles(particles, tr.x, tr.y - 2, 8, ['#ffd166', '#e63946', '#ffffff'], 1.1);
        return;
      }
    }

    for (let i = 0; i < elves.length; i++) {
      const o = elves[i];
      if (o !== e && o.alive && o.action === 'blocker') {
        if (Math.abs(o.y - e.y) < 8 && Math.abs((e.x + e.dir * 4) - o.x) < 4) {
          e.dir *= -1;
          return;
        }
      }
    }

    let beltPush = 0;
    for (let c = 0; c < lvl.conveyors.length; c++) {
      const cv = lvl.conveyors[c];
      if (e.x >= cv.x && e.x <= cv.x + cv.w && Math.abs(e.y - cv.y) <= 3) {
        beltPush = cv.dir;
        break;
      }
    }
    let stepDx = e.dir;
    if (beltPush !== 0) {
      if (beltPush === e.dir && (tickCount & 1) === 0) stepDx = e.dir * 2;
      else if (beltPush !== e.dir && (tickCount % 3) !== 0) stepDx = 0;
    }

    const nx = e.x + stepDx;
    if (stepDx !== 0) {
      let climbed = false;
      for (let step = 0; step <= 5; step++) {
        if (!terrain.isSolid(nx, e.y - step) && !terrain.isSolid(nx, e.y - step - 5)) {
          e.x = nx;
          e.y -= step;
          climbed = true;
          break;
        }
      }
      if (!climbed) { e.dir *= -1; return; }
    }

    if (!terrain.isSolid(e.x, e.y + 1)) {
      let foundGround = false;
      for (let d = 1; d <= 3; d++) {
        if (terrain.isSolid(e.x, e.y + 1 + d)) { e.y += d; foundGround = true; break; }
      }
      if (!foundGround) { e.action = 'fall'; e.fallDist = 0; }
    }
  }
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
  audio && audio.sfxAssign();
  spawnParticles(particles, e.x, e.y - 5, 6, ['#ffd166', '#ffffff'], 0.8);
  return true;
}
