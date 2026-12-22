import { W, H, SKILLS, PACKS, STORAGE_KEY, rateToTicks, formatTime } from './constants.js';
import { audio } from './audio.js';
import { Terrain, createPackBackdrops } from './terrain.js';
import { LEVELS, PRESET_CODES } from './levels.js';
import { createElf, stepElf, findElfAt, assignSkillToElf, spawnParticles } from './physics.js';
import { renderScene, makeSkillSvg } from './renderer.js';
import { createEditorState, buildCustomLevelObject, applyEditorTool, encodeEditorLevel, decodeEditorLevel } from './editor.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

const miniCanvas = document.getElementById('minimap');
const miniCtx = miniCanvas.getContext('2d');
miniCtx.imageSmoothingEnabled = false;

const terrain = new Terrain();
const bgCanvases = createPackBackdrops();
const editor = createEditorState();

let activePackTab = 0;
let currentLvlIdx = 0;
let activeLevel = LEVELS[0];
let isCustomTest = false;
let state = 'title';
let paused = false;
let speed = 1;
let releaseRate = 50;
let selectedSkill = 'digger';
let skillCounts = {};
let elves = [];
let particles = [];
let snowBg = [];
let stars = [];
let spawned = 0;
let saved = 0;
let lost = 0;
let spawnTimer = 0;
let timeLeft = 120;
let tickCount = 0;
let hitstop = 0;
let shake = 0;
let hoverPos = null;
let hoveredElf = null;
let progress = loadProgress();
let rafId = null;
let lastTs = 0;
let acc = 0;
let toastTimer = null;

for (let i = 0; i < 34; i++) {
  stars.push({ x: (Math.random() * W) | 0, y: (Math.random() * 88) | 0, phase: Math.random() * 6.28 });
}
for (let i = 0; i < 64; i++) {
  snowBg.push({
    x: Math.random() * W, y: Math.random() * H,
    vx: -0.14 - Math.random() * 0.2, vy: 0.22 + Math.random() * 0.36,
    sz: Math.random() > 0.78 ? 2 : 1
  });
}

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  return { stars: {} };
}
function saveProgress() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); } catch (_) {}
}

function showToast(msg, ms = 2400) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), ms);
}

function setRailMode(mode) {
  document.getElementById('playRail').classList.toggle('hidden', mode === 'editor');
  document.getElementById('editorRail').classList.toggle('hidden', mode !== 'editor');
  document.getElementById('btnBackEdit').classList.toggle('hidden', !(mode === 'play' && isCustomTest));
}

function refreshEditorCanvas() {
  activeLevel = buildCustomLevelObject(editor);
  terrain.clear();
  activeLevel.buildTerrain(terrain);
  terrain.flush();
}

function updateEditorButtons() {
  document.querySelectorAll('#edTools .ed-btn').forEach(b => {
    b.classList.toggle('selected', b.dataset.tool === editor.tool);
  });
  const labels = ['S', 'M', 'L'];
  document.getElementById('btnBrushSz').textContent = 'SZ:' + labels[editor.brushIdx];
  document.getElementById('btnEdGoal').textContent = 'GOAL:' + editor.need + '/' + editor.total;
  document.getElementById('btnEdPack').textContent = 'SKY:' + PACKS[editor.pack].name;
}

function startLevel(idx, customObj = null) {
  isCustomTest = !!customObj;
  if (!customObj) {
    currentLvlIdx = idx;
    activeLevel = LEVELS[idx];
  } else {
    activeLevel = customObj;
  }
  const lvl = activeLevel;

  terrain.clear();
  lvl.buildTerrain(terrain);
  terrain.flush();

  elves = [];
  particles = [];
  spawned = 0;
  saved = 0;
  lost = 0;
  releaseRate = lvl.rate || 50;
  spawnTimer = 18;
  timeLeft = lvl.time;
  tickCount = 0;
  hitstop = 0;
  shake = 0;
  paused = false;
  speed = 1;
  skillCounts = { ...lvl.skills };
  selectedSkill = lvl.tutorial ? 'digger' : (SKILLS.find(s => skillCounts[s.id] > 0)?.id || 'digger');

  state = 'playing';
  setRailMode('play');
  document.getElementById('titleOverlay').classList.add('hidden');
  document.getElementById('levelOverlay').classList.add('hidden');
  document.getElementById('resultOverlay').classList.add('hidden');
  document.getElementById('codeOverlay').classList.add('hidden');
  updateControlButtons();
  renderToolbar();
  updateHud();
  showToast(lvl.code + ': ' + lvl.hint, 3600);
}

function openEditor() {
  state = 'editor';
  isCustomTest = false;
  refreshEditorCanvas();
  elves = [];
  particles = [];
  setRailMode('editor');
  document.getElementById('titleOverlay').classList.add('hidden');
  document.getElementById('levelOverlay').classList.add('hidden');
  document.getElementById('resultOverlay').classList.add('hidden');
  document.getElementById('hudLevelNum').textContent = 'EDITOR';
  document.getElementById('hudLevelName').textContent = 'PAINT ON CANVAS';
  updateEditorButtons();
  showToast('PAINT SNOW, STEEL, BELTS OR SPRINGS — THEN HIT TEST!', 2800);
}

function finishLevel() {
  state = 'result';
  const lvl = activeLevel;
  const won = saved >= lvl.need;
  let starsEarned = 0;
  if (won) {
    starsEarned = 1;
    if (saved >= lvl.total - 1) starsEarned = 2;
    if (saved === lvl.total || (saved >= lvl.need + 2 && timeLeft >= 35)) starsEarned = 3;
    if (!isCustomTest) {
      const prev = progress.stars[lvl.id] || 0;
      if (starsEarned > prev) { progress.stars[lvl.id] = starsEarned; saveProgress(); }
    }
    audio.sfxWin();
    spawnParticles(particles, lvl.exit.x, lvl.exit.y - 16, 28, ['#ffd166', '#52e585', '#ff4d57', '#ffffff'], 2.0);
  } else {
    audio.sfxSplat();
  }

  document.getElementById('resTitle').textContent = won ? 'SLEIGH SAVED!' : 'NORTH POLE MISHAP';
  document.getElementById('resStars').textContent = won
    ? '★'.repeat(starsEarned) + '☆'.repeat(3 - starsEarned)
    : '☆☆☆';
  document.getElementById('resSaved').textContent = saved + '/' + lvl.total;
  document.getElementById('resReq').textContent = lvl.need;
  document.getElementById('resTime').textContent = formatTime(timeLeft);
  document.getElementById('resMsg').textContent = won
    ? (isCustomTest ? 'CUSTOM STAGE VERIFIED!' : (currentLvlIdx < LEVELS.length - 1 ? 'STAGE CLEAR' : 'ALL 12 HOLIDAY STAGES CLEARED!'))
    : 'NEEDED ' + lvl.need + ' ELVES • PAUSE (SPACE) TO ASSIGN';

  const nextBtn = document.getElementById('btnNextLvl');
  if (won && !isCustomTest && currentLvlIdx < LEVELS.length - 1) {
    nextBtn.style.display = '';
    nextBtn.textContent = 'NEXT: ' + LEVELS[currentLvlIdx + 1].code;
  } else if (isCustomTest) {
    nextBtn.style.display = '';
    nextBtn.textContent = 'BACK TO EDITOR';
  } else {
    nextBtn.style.display = 'none';
  }
  document.getElementById('resultOverlay').classList.remove('hidden');
}

function updateHud() {
  const lvl = activeLevel;
  const aliveCount = elves.filter(e => e.alive).length;
  document.getElementById('hudLevelNum').textContent = lvl.code;
  document.getElementById('hudLevelName').textContent = lvl.name;
  document.getElementById('hudOut').textContent = aliveCount + '/' + lvl.total;
  document.getElementById('hudSaved').textContent = saved + '/' + lvl.need;
  document.getElementById('hudTime').textContent = formatTime(timeLeft);
  document.getElementById('hudRate').textContent = releaseRate;
}

function updateControlButtons() {
  const bp = document.getElementById('btnPause');
  bp.classList.toggle('active', paused);
  document.getElementById('pauseIco').textContent = paused ? '>' : '||';
  document.getElementById('pauseTxt').textContent = paused ? 'GO' : 'PAUSE';

  const bs = document.getElementById('btnSpeed');
  bs.classList.toggle('active', speed > 1);
  document.getElementById('speedTxt').textContent = speed + 'X';
}

function renderToolbar() {
  const row = document.getElementById('skillsRow');
  const lvl = activeLevel;
  row.innerHTML = '';
  SKILLS.forEach(sk => {
    const cnt = skillCounts[sk.id] || 0;
    const btn = document.createElement('button');
    btn.className = 'skill-btn'
      + (selectedSkill === sk.id ? ' selected' : '')
      + (lvl.tutorial && sk.id === 'digger' && cnt === lvl.skills.digger ? ' tut-pulse' : '');
    btn.disabled = cnt <= 0;
    btn.innerHTML =
      '<span class="skill-key">' + sk.key + '</span>' +
      '<span class="skill-count">' + (cnt < 10 ? '0' + cnt : cnt) + '</span>' +
      makeSkillSvg(sk.id) +
      '<span class="skill-name">' + sk.name + '</span>';
    btn.addEventListener('click', () => {
      audio.unlock();
      selectedSkill = sk.id;
      renderToolbar();
    });
    row.appendChild(btn);
  });
}

function renderLevelGrid() {
  document.querySelectorAll('#packTabs .pack-tab').forEach(t => {
    t.classList.toggle('active', Number(t.dataset.pack) === activePackTab);
  });
  const grid = document.getElementById('levelGrid');
  grid.innerHTML = '';
  LEVELS.forEach((lvl, i) => {
    if (lvl.pack !== activePackTab) return;
    const st = progress.stars[lvl.id] || 0;
    const card = document.createElement('button');
    card.className = 'lvl-card';
    card.innerHTML =
      '<div class="lc-top"><span>' + lvl.code + '</span><span>' + '★'.repeat(st) + '☆'.repeat(3 - st) + '</span></div>' +
      '<div class="lc-title">' + lvl.name + '</div>' +
      '<div class="lc-meta">GOAL ' + lvl.need + '/' + lvl.total + ' • ' + formatTime(lvl.time) + '</div>';
    card.addEventListener('click', () => { audio.unlock(); startLevel(i); });
    grid.appendChild(card);
  });
}

function simStep() {
  const lvl = activeLevel;
  const pack = PACKS[lvl.pack || 0];
  tickCount++;
  if (hitstop > 0) { hitstop--; return; }
  if (shake > 0) shake *= 0.8;
  if (shake < 0.25) shake = 0;

  for (let i = 0; i < snowBg.length; i++) {
    const s = snowBg[i];
    s.x += s.vx + pack.wind;
    s.y += s.vy * pack.snowSpeed;
    if (s.y > H) { s.y = -2; s.x = Math.random() * W; }
    if (s.x < 0) s.x = W;
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.07;
    p.life--;
    if (p.life <= 0) particles.splice(i, 1);
  }

  if (state === 'title') {
    for (let i = 0; i < elves.length; i++) {
      const e = elves[i];
      e.anim++;
      if (tickCount % 2 === 0) {
        e.x += e.dir;
        if (e.y < 100 && (e.x < 60 || e.x > 246)) e.dir *= -1;
        if (e.y >= 100 && (e.x < 40 || e.x > 280)) e.dir *= -1;
      }
    }
    return;
  }

  if (state !== 'playing' || paused) return;

  timeLeft -= 1 / 30;
  if (timeLeft <= 0) { timeLeft = 0; updateHud(); finishLevel(); return; }

  if (spawned < lvl.total) {
    spawnTimer--;
    if (spawnTimer <= 0) {
      elves.push(createElf(lvl.spawn.x, lvl.spawn.y + 6));
      spawned++;
      spawnTimer = rateToTicks(releaseRate);
    }
  }

  let anyAlive = false;
  const env = {
    terrain, elves, particles, tickCount,
    onSave: () => { saved++; },
    onLost: () => { lost++; },
    onBlast: () => { shake = 6; hitstop = 2; }
  };
  for (let i = 0; i < elves.length; i++) {
    const e = elves[i];
    if (!e.alive) continue;
    stepElf(e, lvl, env);
    if (e.alive) anyAlive = true;
  }

  if (tickCount % 4 === 0) updateHud();
  if (spawned >= lvl.total && !anyAlive) { updateHud(); finishLevel(); }
}

function resizeCanvas() {
  const wrap = document.getElementById('stageWrap');
  const rw = wrap.clientWidth - 4;
  const rh = wrap.clientHeight - 4;
  const aspect = W / H;
  let cw = rw, ch = rw / aspect;
  if (ch > rh) { ch = rh; cw = rh * aspect; }
  canvas.style.width = Math.max(200, Math.floor(cw)) + 'px';
  canvas.style.height = Math.max(112, Math.floor(ch)) + 'px';
}

function loop(ts) {
  if (!lastTs) lastTs = ts;
  const dt = Math.min(0.1, (ts - lastTs) / 1000);
  lastTs = ts;
  acc += dt * speed;
  const step = 1 / 30;
  while (acc >= step) { simStep(); acc -= step; }
  renderScene(ctx, miniCtx, {
    terrain, bgCanvases, activeLevel, stars, elves, particles, snowBg,
    state, paused, shake, tickCount, hoveredElf, selectedSkill, skillCounts, hoverPos, editor
  });
  rafId = requestAnimationFrame(loop);
}

function getCanvasCoords(ev) {
  const rect = canvas.getBoundingClientRect();
  const clientX = ev.touches ? ev.touches[0].clientX : ev.clientX;
  const clientY = ev.touches ? ev.touches[0].clientY : ev.clientY;
  return {
    x: ((clientX - rect.left) / rect.width) * W,
    y: ((clientY - rect.top) / rect.height) * H
  };
}

canvas.addEventListener('pointermove', (ev) => {
  hoverPos = getCanvasCoords(ev);
  if (state === 'playing') hoveredElf = findElfAt(elves, hoverPos.x, hoverPos.y);
  else if (state === 'editor' && editor.painting) {
    applyEditorTool(editor, hoverPos.x, hoverPos.y);
    refreshEditorCanvas();
  }
});
canvas.addEventListener('pointerup', () => { editor.painting = false; });
canvas.addEventListener('pointerleave', () => { hoverPos = null; hoveredElf = null; editor.painting = false; });
canvas.addEventListener('pointerdown', (ev) => {
  audio.unlock();
  const pos = getCanvasCoords(ev);
  hoverPos = pos;
  if (state === 'playing') {
    const target = findElfAt(elves, pos.x, pos.y);
    if (target) {
      hoveredElf = target;
      if (assignSkillToElf(target, selectedSkill, skillCounts, particles, showToast)) renderToolbar();
    }
  } else if (state === 'editor') {
    editor.painting = true;
    applyEditorTool(editor, pos.x, pos.y);
    refreshEditorCanvas();
  }
});

window.addEventListener('keydown', (ev) => {
  if (state !== 'playing') return;
  if (ev.key >= '1' && ev.key <= '6') {
    const sk = SKILLS[Number(ev.key) - 1];
    if (sk && (skillCounts[sk.id] || 0) > 0) { selectedSkill = sk.id; renderToolbar(); }
  } else if (ev.code === 'Space' || ev.key === 'p' || ev.key === 'P') {
    ev.preventDefault(); paused = !paused; updateControlButtons();
  } else if (ev.key === 'f' || ev.key === 'F') {
    speed = speed === 1 ? 2 : 1; updateControlButtons();
  } else if (ev.key === 'r' || ev.key === 'R') {
    startLevel(currentLvlIdx, isCustomTest ? buildCustomLevelObject(editor) : null);
  } else if (ev.key === '+' || ev.key === '=') {
    releaseRate = Math.min(99, releaseRate + 5); updateHud();
  } else if (ev.key === '-' || ev.key === '_') {
    releaseRate = Math.max(10, releaseRate - 5); updateHud();
  }
});

document.getElementById('btnDismissRotate').addEventListener('click', () => {
  document.getElementById('rotatePrompt').classList.add('dismissed'); resizeCanvas();
});
document.getElementById('btnStartPlay').addEventListener('click', () => { audio.unlock(); startLevel(0); });
document.getElementById('btnTitleLevels').addEventListener('click', () => {
  audio.unlock(); renderLevelGrid(); document.getElementById('levelOverlay').classList.remove('hidden');
});
document.getElementById('btnTitleEditor').addEventListener('click', () => { audio.unlock(); openEditor(); });
document.getElementById('btnOpenEditorFromLevels').addEventListener('click', () => { audio.unlock(); openEditor(); });
document.getElementById('btnBackEdit').addEventListener('click', () => openEditor());

document.querySelectorAll('#packTabs .pack-tab').forEach(tab => {
  tab.addEventListener('click', () => { activePackTab = Number(tab.dataset.pack); renderLevelGrid(); });
});

document.getElementById('btnLevels').addEventListener('click', () => {
  audio.unlock(); activePackTab = activeLevel.pack || 0; renderLevelGrid();
  document.getElementById('levelOverlay').classList.remove('hidden');
});
document.getElementById('btnCloseLevels').addEventListener('click', () => {
  document.getElementById('levelOverlay').classList.add('hidden');
});
document.getElementById('btnCrt').addEventListener('click', (ev) => {
  const on = document.getElementById('stageWrap').classList.toggle('crt-on');
  ev.currentTarget.classList.toggle('active', on);
});
document.getElementById('btnTrack').addEventListener('click', (ev) => {
  audio.unlock();
  const name = audio.nextTrack();
  ev.currentTarget.textContent = 'BGM:' + (audio.trackIdx + 1);
  showToast('TRACK ' + (audio.trackIdx + 1) + ': ' + name, 1600);
});
document.getElementById('btnAudio').addEventListener('click', (ev) => {
  const next = !audio.enabled;
  audio.setEnabled(next);
  ev.currentTarget.classList.toggle('active', next);
  ev.currentTarget.textContent = next ? 'SFX:ON' : 'SFX:OFF';
});
document.getElementById('btnRateDown').addEventListener('click', () => {
  releaseRate = Math.max(10, releaseRate - 5); updateHud();
});
document.getElementById('btnRateUp').addEventListener('click', () => {
  releaseRate = Math.min(99, releaseRate + 5); updateHud();
});
document.getElementById('btnPause').addEventListener('click', () => {
  if (state !== 'playing') return;
  paused = !paused; updateControlButtons();
});
document.getElementById('btnSpeed').addEventListener('click', () => {
  if (state !== 'playing') return;
  speed = speed === 1 ? 2 : 1; updateControlButtons();
});
document.getElementById('btnRestart').addEventListener('click', () => {
  if (state === 'playing' || state === 'result') {
    startLevel(currentLvlIdx, isCustomTest ? buildCustomLevelObject(editor) : null);
  }
});
document.getElementById('btnNuke').addEventListener('click', () => {
  if (state !== 'playing') return;
  audio.unlock();
  spawned = activeLevel.total;
  elves.forEach((e, i) => { if (e.alive && e.fireworkTimer < 0) e.fireworkTimer = 18 + (i * 4); });
  showToast('HOLIDAY FIREWORKS!');
});
document.getElementById('btnNextLvl').addEventListener('click', () => {
  if (isCustomTest) openEditor();
  else if (currentLvlIdx < LEVELS.length - 1) startLevel(currentLvlIdx + 1);
});
document.getElementById('btnRetryLvl').addEventListener('click', () => {
  startLevel(currentLvlIdx, isCustomTest ? buildCustomLevelObject(editor) : null);
});
document.getElementById('btnResLevels').addEventListener('click', () => {
  activePackTab = activeLevel.pack || 0; renderLevelGrid();
  document.getElementById('resultOverlay').classList.add('hidden');
  document.getElementById('levelOverlay').classList.remove('hidden');
});

document.querySelectorAll('#edTools .ed-btn').forEach(btn => {
  btn.addEventListener('click', () => { editor.tool = btn.dataset.tool; updateEditorButtons(); });
});
document.getElementById('btnBrushSz').addEventListener('click', () => {
  editor.brushIdx = (editor.brushIdx + 1) % editor.brushSizes.length; updateEditorButtons();
});
document.getElementById('btnEdClear').addEventListener('click', () => {
  editor.rects = []; editor.conveyors = []; editor.trampolines = [];
  refreshEditorCanvas();
  showToast('CANVAS CLEARED');
});
document.getElementById('btnEdGoal').addEventListener('click', () => {
  const presets = [[6, 10], [8, 12], [10, 14], [12, 16]];
  const idx = (presets.findIndex(p => p[0] === editor.need) + 1) % presets.length;
  editor.need = presets[idx][0]; editor.total = presets[idx][1];
  updateEditorButtons();
});
document.getElementById('btnEdPack').addEventListener('click', () => {
  editor.pack = (editor.pack + 1) % PACKS.length;
  refreshEditorCanvas();
  updateEditorButtons();
});
document.getElementById('btnEdTest').addEventListener('click', () => {
  audio.unlock(); startLevel(0, buildCustomLevelObject(editor));
});
document.getElementById('btnEdExit').addEventListener('click', () => {
  state = 'title'; isCustomTest = false; activeLevel = LEVELS[0];
  setRailMode('play');
  terrain.clear(); activeLevel.buildTerrain(terrain); terrain.flush();
  elves = [
    { ...createElf(72, 141), action: 'walk', dir: 1 },
    { ...createElf(112, 141), action: 'walk', dir: 1 },
    { ...createElf(228, 141), action: 'walk', dir: -1 },
    { ...createElf(140, 69), action: 'walk', dir: 1 }
  ];
  document.getElementById('titleOverlay').classList.remove('hidden');
  updateHud();
});
document.getElementById('btnEdCode').addEventListener('click', () => {
  document.getElementById('codeInput').value = encodeEditorLevel(editor);
  document.getElementById('codeOverlay').classList.remove('hidden');
});
document.getElementById('btnCloseCode').addEventListener('click', () => {
  document.getElementById('codeOverlay').classList.add('hidden');
});
document.getElementById('btnCopyCode').addEventListener('click', () => {
  const ta = document.getElementById('codeInput');
  ta.select();
  try { navigator.clipboard.writeText(ta.value); } catch (_) { document.execCommand('copy'); }
  showToast('LEVEL CODE COPIED!');
});
document.getElementById('btnImportCode').addEventListener('click', () => {
  if (decodeEditorLevel(editor, document.getElementById('codeInput').value)) {
    refreshEditorCanvas(); updateEditorButtons();
    document.getElementById('codeOverlay').classList.add('hidden');
    showToast('CUSTOM STAGE LOADED!');
  } else {
    showToast('INVALID LEVEL CODE!');
  }
});
document.getElementById('btnPresetA').addEventListener('click', () => {
  document.getElementById('codeInput').value = PRESET_CODES.A;
  decodeEditorLevel(editor, PRESET_CODES.A);
  refreshEditorCanvas(); updateEditorButtons();
  document.getElementById('codeOverlay').classList.add('hidden');
  showToast('LOADED STARTER: ICE BRIDGE');
});
document.getElementById('btnPresetB').addEventListener('click', () => {
  document.getElementById('codeInput').value = PRESET_CODES.B;
  decodeEditorLevel(editor, PRESET_CODES.B);
  refreshEditorCanvas(); updateEditorButtons();
  document.getElementById('codeOverlay').classList.add('hidden');
  showToast('LOADED STARTER: SPRING VAULT');
});

window.addEventListener('resize', resizeCanvas);
window.onload = () => {
  activeLevel = LEVELS[0];
  activeLevel.buildTerrain(terrain);
  terrain.flush();
  elves = [
    { ...createElf(72, 141), action: 'walk', dir: 1 },
    { ...createElf(112, 141), action: 'walk', dir: 1 },
    { ...createElf(228, 141), action: 'walk', dir: -1 },
    { ...createElf(140, 69), action: 'walk', dir: 1 }
  ];
  skillCounts = { ...LEVELS[0].skills };
  renderToolbar();
  updateHud();
  resizeCanvas();
  if (rafId) cancelAnimationFrame(rafId);
  rafId = requestAnimationFrame(loop);
};
