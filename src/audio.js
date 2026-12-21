export class RetroAudio {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.trackIdx = 0;
    this.musicTimer = null;
    this.noteIdx = 0;
    this.tracks = [
      {
        name: 'JINGLE BELLS',
        tempo: 205,
        melody: [
          76,76,76,0, 76,76,76,0, 76,79,72,74, 76,0,0,0,
          77,77,77,77, 77,76,76,76, 76,74,74,76, 74,0,79,0,
          76,76,76,0, 76,76,76,0, 76,79,72,74, 76,0,0,0,
          77,77,77,77, 77,76,76,76, 79,79,77,74, 72,0,0,0
        ],
        bass: [
          48,0,55,0, 48,0,55,0, 48,0,55,0, 48,0,55,0,
          53,0,48,0, 48,0,55,0, 50,0,55,0, 55,0,50,0,
          48,0,55,0, 48,0,55,0, 48,0,55,0, 48,0,55,0,
          53,0,48,0, 48,0,55,0, 55,0,55,0, 48,0,0,0
        ]
      },
      {
        name: 'DECK THE HALLS',
        tempo: 195,
        melody: [
          79,0,77,76, 74,0,72,0, 74,0,76,0, 72,0,0,0,
          74,76,77,74, 76,0,74,72, 71,0,72,0, 0,0,0,0,
          74,0,76,77, 74,0,76,0, 77,79,76,0, 77,79,81,0,
          79,77,76,74, 72,0,76,0, 74,0,72,0, 0,0,0,0
        ],
        bass: [
          48,0,55,0, 50,0,55,0, 48,0,55,0, 48,0,55,0,
          53,0,50,0, 48,0,55,0, 55,0,48,0, 55,0,48,0,
          50,0,55,0, 48,0,55,0, 53,0,48,0, 53,0,48,0,
          55,0,50,0, 48,0,55,0, 55,0,48,0, 48,0,0,0
        ]
      },
      {
        name: 'MERRY XMAS',
        tempo: 225,
        melody: [
          67,0,72,0, 72,74,72,71, 69,0,69,0, 69,0,74,0,
          74,76,74,72, 71,0,67,0, 67,0,76,0, 76,77,76,74,
          72,0,69,0, 67,67,69,0, 74,0,71,0, 72,0,0,0
        ],
        bass: [
          48,0,55,0, 48,0,55,0, 45,0,52,0, 50,0,57,0,
          50,0,57,0, 47,0,55,0, 48,0,55,0, 48,0,55,0,
          45,0,53,0, 48,0,53,0, 55,0,55,0, 48,0,0,0
        ]
      }
    ];
  }
  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    if (this.enabled && !this.musicTimer) this.startMusic();
  }
  setEnabled(on) {
    this.enabled = on;
    if (!on) this.stopMusic();
    else { this.unlock(); this.startMusic(); }
  }
  nextTrack() {
    this.trackIdx = (this.trackIdx + 1) % this.tracks.length;
    this.noteIdx = 0;
    if (this.musicTimer) { this.stopMusic(); this.startMusic(); }
    return this.tracks[this.trackIdx].name;
  }
  midiToFreq(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  tone(freq, dur, type = 'square', vol = 0.06, slideTo = null) {
    if (!this.enabled || !this.ctx || freq <= 0) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + dur);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.01);
  }
  noise(dur, vol = 0.08) {
    if (!this.enabled || !this.ctx) return;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
    src.connect(gain);
    gain.connect(this.ctx.destination);
    src.start();
  }
  startMusic() {
    if (this.musicTimer || !this.enabled) return;
    const tr = this.tracks[this.trackIdx];
    this.musicTimer = setInterval(() => {
      if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return;
      const m = tr.melody[this.noteIdx % tr.melody.length];
      const b = tr.bass[this.noteIdx % tr.bass.length];
      if (m) this.tone(this.midiToFreq(m), 0.13, 'square', 0.018);
      if (b) this.tone(this.midiToFreq(b), 0.15, 'triangle', 0.026);
      if (this.noteIdx % 4 === 2) this.noise(0.025, 0.012);
      this.noteIdx++;
    }, tr.tempo);
  }
  stopMusic() {
    if (this.musicTimer) { clearInterval(this.musicTimer); this.musicTimer = null; }
  }
  sfxAssign() { this.tone(587, 0.06, 'square', 0.07, 880); }
  sfxDig()    { this.tone(180, 0.05, 'sawtooth', 0.04, 110); }
  sfxSteel()  { this.tone(920, 0.08, 'triangle', 0.07, 620); }
  sfxBuild()  { this.tone(520, 0.05, 'triangle', 0.06, 660); }
  sfxWarn()   { this.tone(740, 0.06, 'square', 0.05, 740); }
  sfxBounce() { this.tone(280, 0.14, 'triangle', 0.09, 760); }
  sfxBlast()  { this.noise(0.32, 0.16); this.tone(140, 0.28, 'sawtooth', 0.12, 35); }
  sfxSplat()  { this.tone(300, 0.14, 'sawtooth', 0.07, 70); }
  sfxSave()   {
    this.tone(523, 0.07, 'square', 0.06);
    setTimeout(() => this.tone(659, 0.07, 'square', 0.06), 65);
    setTimeout(() => this.tone(784, 0.12, 'square', 0.07), 130);
  }
  sfxWin() {
    [523, 659, 784, 1046].forEach((f, i) => {
      setTimeout(() => this.tone(f, 0.16, 'square', 0.07), i * 95);
    });
  }
}

export const audio = new RetroAudio();
