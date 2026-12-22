import { W, H, formatTime, SKILLS, STORAGE_KEY, rateToTicks, PACKS } from './constants.js';
import { Terrain, createPackBackdrops } from './terrain.js';
import { LEVELS, PRESET_CODES } from './levels.js';
import { renderScene, makeSkillSvg } from './renderer.js';
import { createElf, stepElf, findElfAt, spawnParticles, assignSkillToElf } from './physics.js';
import { audio } from './audio.js';
import { createEditorState, buildCustomLevelObject, applyEditorTool, encodeEditorLevel, decodeEditorLevel } from './editor.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const stageWrap = document.getElementById('stageWrap');
ctx.imageSmoothingEnabled = false;
const miniCanvas = document.getElementById('minimap');
const miniCtx = miniCanvas.getContext('2d');
miniCtx.imageSmoothingEnabled = false;

const terrain = new Terrain();
const packBackdrops = createPackBackdrops();
const stars = Array.from({ length: 44 }, (_, i) => ({
  x: (i * 53 + 17) % W, y: (i * 29 + 7) % 86,
  bright: i % 4 === 0, phase: i * 0.7
}));
const snowflakes = Array.from({ length: 48 }, (_, i) => ({
  x: (i * 37) % W, y: (i * 23) % H,
  vy: 0.14 + (i % 3) * 0.08, size: i % 5 === 0 ? 2 : 1
}));

let state = 'title';
let currentLevelIdx = 0;
let currentLevel = null;
let elves = [];
let particles = [];
let skillCounts = {};
let selectedSkill = 'digger';
let hoveredElf = null;
let spawnedCount = 0;
let savedCount = 0;
let lostCount = 0;
let spawnTimer = 0;
let timeRemaining = 120;
let tickCount = 0;
let speedMul = 1;
let paused = false;
let releaseRate = 50;
let progress = {};
let activePackTab = 0;
const editor = createEditorState();
let isTestingCustom = false;

function loadProgress() {
  try { progress = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch { progress = {}; }
}
function saveProgress() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); } catch {}
}
let toastTimer = null;
function showToast(msg, ms = 2400) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), ms);
}
loadProgress();

function updateHud() {
  if (!currentLevel) return;
  document.getElementById('hudOut').textContent = spawnedCount + '/' + currentLevel.total;
  document.getElementById('hudSaved').textContent = savedCount + '/' + currentLevel.required;
  document.getElementById('hudTime').textContent = formatTime(timeRemaining);
  document.getElementById('hudRate').textContent = releaseRate;
}

function renderToolbar() {
  const row = document.getElementById('skillsRow');
  row.innerHTML = '';
  SKILLS.forEach(sk => {
    const cnt = skillCounts[sk.id] || 0;
    const btn = document.createElement('button');
    btn.className = 'skill-btn' + (selectedSkill === sk.id ? ' selected' : '') + (cnt <= 0 ? ' empty' : '');
    btn.innerHTML = `<span class="skill-key">${sk.key}</span><span class="skill-cnt">${String(cnt).padStart(2, '0')}</span><span class="skill-icon">${makeSkillSvg(sk.id)}</span><span class="skill-name">${sk.name}</span>`;
    btn.addEventListener('click', () => {
      if (cnt <= 0) return;
      selectedSkill = sk.id;
      renderToolbar();
    });
    row.appendChild(btn);
  });
}

function updateControlButtons() {
  document.getElementById('btnPause').classList.toggle('active', paused);
  document.getElementById('pauseIco').textContent = paused ? '>' : '||';
  document.getElementById('pauseTxt').textContent = paused ? 'PLAY' : 'PAUSE';
  document.getElementById('btnSpeed').classList.toggle('active', speedMul > 1);
  document.getElementById('speedTxt').textContent = speedMul + 'X';
}

function renderLevelGrid() {
  const grid = document.getElementById('levelGrid');
  grid.innerHTML = '';
  const list = LEVELS.filter(l => l.pack === activePackTab);
  list.forEach(lvl => {
    const starsGot = progress[lvl.id] || 0;
    const card = document.createElement('div');
    card.className = 'lvl-card' + (lvl.id === currentLevelIdx ? ' current' : '');
    card.innerHTML = `<div class="lvl-code">${lvl.code}</div><div class="lvl-title">${lvl.name}</div><div class="lvl-stars">${'★'.repeat(starsGot)}${'☆'.repeat(3 - starsGot)}</div>`;
    card.addEventListener('click', () => {
      document.getElementById('levelOverlay').classList.add('hidden');
      startLevel(lvl.id);
    });
    grid.appendChild(card);
  });
}

function finishLevel() {
  state = 'result';
  const won = savedCount >= currentLevel.required;
  let starsGot = 0;
  if (won) {
    starsGot = savedCount >= currentLevel.total ? 3 : (savedCount >= currentLevel.required + 2 ? 2 : 1);
    if ((progress[currentLevel.id] || 0) < starsGot) {
      progress[currentLevel.id] = starsGot;
      saveProgress();
    }
  }
  document.getElementById('resTitle').textContent = won ? 'SLEIGH SAVED!' : 'TRY AGAIN!';
  document.getElementById('resStars').textContent = '★'.repeat(starsGot) + '☆'.repeat(3 - starsGot);
  document.getElementById('resSaved').textContent = savedCount + '/' + currentLevel.total;
  document.getElementById('resReq').textContent = currentLevel.required;
  document.getElementById('resTime').textContent = formatTime(timeRemaining);
  document.getElementById('resMsg').textContent = won ? 'GREAT JOB! ONWARD TO THE NEXT STAGE.' : 'NEED MORE ELVES AT THE SLEIGH CABIN.';
  document.getElementById('resultOverlay').classList.remove('hidden');
}

function setRailMode(mode) {
  document.getElementById('playRail').classList.toggle('hidden', mode !== 'play');
  document.getElementById('editorRail').classList.toggle('hidden', mode !== 'editor');
}
function updateEditorButtons() {
  document.getElementById('btnBrushSz').textContent = 'SZ:' + ['S', 'M', 'L'][editor.brushIdx];
  document.getElementById('btnEdGoal').textContent = 'GOAL: ' + editor.required + '/' + editor.total;
  document.getElementById('btnEdPack').textContent = 'SKY: ' + PACKS[editor.pack].name;
}
function refreshEditorCanvas() {
  currentLevel = buildCustomLevelObject(editor);
  terrain.clear();
  currentLevel.build(terrain);
  document.getElementById('hudLevelNum').textContent = 'WORKSHOP';
  document.getElementById('hudLevelName').textContent = 'CUSTOM STAGE';
}
function openEditor() {
  state = 'editor';
  isTestingCustom = false;
  elves = [];
  particles = [];
  document.getElementById('titleOverlay').classList.add('hidden');
  document.getElementById('levelOverlay').classList.add('hidden');
  document.getElementById('resultOverlay').classList.add('hidden');
  setRailMode('editor');
  updateEditorButtons();
  refreshEditorCanvas();
}

function startLevel(idx, customObj = null) {
  currentLevelIdx = idx;
  currentLevel = customObj || LEVELS[idx] || LEVELS[0];
  terrain.clear();
  currentLevel.build(terrain);
  elves = [];
  particles = [];
  skillCounts = { ...currentLevel.skills };
  spawnedCount = 0;
  savedCount = 0;
  lostCount = 0;
  spawnTimer = 25;
  timeRemaining = currentLevel.timeLimit;
  releaseRate = currentLevel.releaseRate || 50;
  paused = false;
  speedMul = 1;
  state = 'playing';
  document.getElementById('hudLevelNum').textContent = currentLevel.code;
  document.getElementById('hudLevelName').textContent = currentLevel.name;
  const firstAvail = SKILLS.find(s => (skillCounts[s.id] || 0) > 0);
  if (firstAvail) selectedSkill = firstAvail.id;
  renderToolbar();
  updateHud();
  updateControlButtons();
  document.getElementById('resultOverlay').classList.add('hidden');
  if (currentLevel.hint) showToast(currentLevel.hint, 3600);
  document.getElementById('btnBackEdit').classList.toggle('hidden', !customObj);
}

function simStep() {
  tickCount++;
  const packCfg = PACKS[currentLevel ? (currentLevel.pack || 0) : 0];
  for (const f of snowflakes) {
    f.y += f.vy * packCfg.snowSpeed;
    f.x += packCfg.wind;
    if (f.y > H) { f.y = -2; f.x = Math.random() * W; }
    if (f.x < 0) f.x += W;
  }
  if (state === 'playing' || state === 'title') {
    if (currentLevel && spawnedCount < currentLevel.total) {
      spawnTimer--;
      if (spawnTimer <= 0) {
        elves.push(createElf(currentLevel.hatch.x, currentLevel.hatch.y + 5));
        spawnedCount++;
        spawnTimer = rateToTicks(releaseRate);
      }
    }
    const env = {
      terrain, elves, particles, audio: audio,
      onSaved: () => { savedCount++; },
      onLost: () => { lostCount++; }
    };
    for (const e of elves) stepElf(e, currentLevel, env);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx; p.y += p.vy; p.vy += p.g; p.life--;
      if (p.life <= 0) particles.splice(i, 1);
    }
    if (state === 'playing') {
      timeRemaining = Math.max(0, timeRemaining - 1 / 60);
      updateHud();
      if (timeRemaining <= 0 || (spawnedCount >= currentLevel.total && elves.every(e => e.state === 'dead' || e.state === 'saved'))) finishLevel();
    }
  }
}

function resizeCanvas() {
  const r = stageWrap.getBoundingClientRect();
  const s = Math.min(r.width / W, r.height / H);
  canvas.style.width = Math.max(160, Math.floor(W * s)) + 'px';
  canvas.style.height = Math.max(90, Math.floor(H * s)) + 'px';
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function getCanvasCoords(ev) {
  const r = canvas.getBoundingClientRect();
  const cx = ev.touches ? ev.touches[0].clientX : ev.clientX;
  const cy = ev.touches ? ev.touches[0].clientY : ev.clientY;
  return { x: ((cx - r.left) / r.width) * W, y: ((cy - r.top) / r.height) * H };
}

canvas.addEventListener('pointerdown', ev => {
  const pt = getCanvasCoords(ev);
  if (state === 'editor') {
    applyEditorTool(editor, pt.x, pt.y);
    refreshEditorCanvas();
    return;
  }
  if (state !== 'playing') return;
  const target = findElfAt(elves, pt.x, pt.y);
  if (target && assignSkillToElf(target, selectedSkill, skillCounts, particles, showToast)) {
    audio.click();
    renderToolbar();
  }
});

canvas.addEventListener('pointermove', ev => {
  if (state !== 'playing') { hoveredElf = null; return; }
  const pt = getCanvasCoords(ev);
  hoveredElf = findElfAt(elves, pt.x, pt.y);
});

document.getElementById('btnPause').addEventListener('click', () => { paused = !paused; updateControlButtons(); });
document.getElementById('btnSpeed').addEventListener('click', () => { speedMul = speedMul === 1 ? 2 : 1; updateControlButtons(); });
document.getElementById('btnRestart').addEventListener('click', () => startLevel(currentLevelIdx));
document.getElementById('btnNuke').addEventListener('click', () => {
  for (const e of elves) { if (e.state !== 'dead' && e.state !== 'saved' && !e.bomberTimer) e.bomberTimer = 30; }
});

document.getElementById('btnStartPlay').addEventListener('click', () => {
  document.getElementById('titleOverlay').classList.add('hidden');
  audio.unlock(); audio.startBgm();
  startLevel(0);
});

document.getElementById('btnNextLvl').addEventListener('click', () => startLevel((currentLevelIdx + 1) % LEVELS.length));
document.getElementById('btnRetryLvl').addEventListener('click', () => startLevel(currentLevelIdx));

document.getElementById('btnLevels').addEventListener('click', () => { renderLevelGrid(); document.getElementById('levelOverlay').classList.remove('hidden'); });
document.getElementById('btnTitleLevels').addEventListener('click', () => { document.getElementById('titleOverlay').classList.add('hidden'); renderLevelGrid(); document.getElementById('levelOverlay').classList.remove('hidden'); });
document.getElementById('btnResLevels').addEventListener('click', () => { document.getElementById('resultOverlay').classList.add('hidden'); renderLevelGrid(); document.getElementById('levelOverlay').classList.remove('hidden'); });
document.getElementById('btnCloseLevels').addEventListener('click', () => document.getElementById('levelOverlay').classList.add('hidden'));
document.getElementById('btnCrt').addEventListener('click', ev => {
  const on = stageWrap.classList.toggle('crt-on');
  ev.currentTarget.classList.toggle('active', on);
});

document.getElementById('btnAudio').addEventListener('click', ev => {
  const enabled = audio.toggle();
  ev.currentTarget.textContent = enabled ? 'SFX:ON' : 'SFX:OFF';
  ev.currentTarget.classList.toggle('active', enabled);
});

document.getElementById('btnRateDown').addEventListener('click', () => { releaseRate = Math.max(10, releaseRate - 5); updateHud(); });
document.getElementById('btnRateUp').addEventListener('click', () => { releaseRate = Math.min(99, releaseRate + 5); updateHud(); });

document.querySelectorAll('.pack-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    activePackTab = Number(tab.dataset.pack);
    document.querySelectorAll('.pack-tab').forEach(t => t.classList.toggle('active', Number(t.dataset.pack) === activePackTab));
    renderLevelGrid();
  });
});

document.getElementById('btnTrack').addEventListener('click', ev => {
  const num = audio.nextTrack();
  ev.currentTarget.textContent = 'BGM:' + num;
});

document.getElementById('btnTitleEditor').addEventListener('click', openEditor);
document.getElementById('btnOpenEditorFromLevels').addEventListener('click', openEditor);
document.getElementById('btnEdExit').addEventListener('click', () => { setRailMode('play'); startLevel(currentLevelIdx); });
document.querySelectorAll('#edTools .ed-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    editor.tool = btn.dataset.tool;
    document.querySelectorAll('#edTools .ed-btn').forEach(b => b.classList.toggle('selected', b === btn));
  });
});
document.getElementById('btnBrushSz').addEventListener('click', () => { editor.brushIdx = (editor.brushIdx + 1) % 3; updateEditorButtons(); });
document.getElementById('btnEdClear').addEventListener('click', () => { editor.strokes = []; editor.conveyors = []; editor.trampolines = []; refreshEditorCanvas(); });
document.getElementById('btnEdGoal').addEventListener('click', () => { editor.required = editor.required >= editor.total ? 4 : editor.required + 2; updateEditorButtons(); });
document.getElementById('btnEdPack').addEventListener('click', () => { editor.pack = (editor.pack + 1) % PACKS.length; updateEditorButtons(); refreshEditorCanvas(); });

document.getElementById('btnEdTest').addEventListener('click', () => {
  isTestingCustom = true;
  setRailMode('play');
  startLevel(0, buildCustomLevelObject(editor));
});
document.getElementById('btnBackEdit').addEventListener('click', () => openEditor());

document.getElementById('btnEdCode').addEventListener('click', () => {
  document.getElementById('codeInput').value = encodeEditorLevel(editor);
  document.getElementById('codeOverlay').classList.remove('hidden');
});
document.getElementById('btnCloseCode').addEventListener('click', () => document.getElementById('codeOverlay').classList.add('hidden'));
document.getElementById('btnCopyCode').addEventListener('click', () => {
  const inp = document.getElementById('codeInput');
  inp.select();
  try { navigator.clipboard.writeText(inp.value); } catch {}
  showToast('CODE COPIED!');
});
document.getElementById('btnImportCode').addEventListener('click', () => {
  if (decodeEditorLevel(editor, document.getElementById('codeInput').value)) {
    updateEditorButtons();
    refreshEditorCanvas();
    document.getElementById('codeOverlay').classList.add('hidden');
    showToast('STAGE LOADED!');
  }
});
document.getElementById('btnPresetA').addEventListener('click', () => {
  document.getElementById('codeInput').value = PRESET_CODES.iceBridge;
  decodeEditorLevel(editor, PRESET_CODES.iceBridge);
  updateEditorButtons();
  refreshEditorCanvas();
});
document.getElementById('btnPresetB').addEventListener('click', () => {
  document.getElementById('codeInput').value = PRESET_CODES.springVault;
  decodeEditorLevel(editor, PRESET_CODES.springVault);
  updateEditorButtons();
  refreshEditorCanvas();
});

window.addEventListener('keydown', ev => {
  const n = Number(ev.key);
  if (n >= 1 && n <= 6) {
    selectedSkill = SKILLS[n - 1].id;
    renderToolbar();
  }
  if (ev.code === 'Space') { ev.preventDefault(); paused = !paused; updateControlButtons(); }
  if (ev.key === 'f' || ev.key === 'F') { speedMul = speedMul === 1 ? 2 : 1; updateControlButtons(); }
  if (ev.key === 'r' || ev.key === 'R') startLevel(currentLevelIdx);
  if (ev.key === '-' || ev.key === '_') { releaseRate = Math.max(10, releaseRate - 5); updateHud(); }
  if (ev.key === '=' || ev.key === '+') { releaseRate = Math.min(99, releaseRate + 5); updateHud(); }
});

startLevel(0);
state = 'title';

function loop() {
  if (!paused) {
    for (let i = 0; i < speedMul; i++) simStep();
  }
  renderScene(ctx, miniCtx, { packBackdrops, terrain, stars, snowflakes, tickCount, currentLevel, elves, particles, hoveredElf, selectedSkill, state, skillCounts });
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
