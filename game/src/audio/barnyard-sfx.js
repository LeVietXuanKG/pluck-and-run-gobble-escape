// Procedural Web Audio API sound effects + dynamic autumn folk music bridge:
// gobbles, wing flaps, hay rustle, acorn clack, close-shave chime, alert whistle, hit squawk, and victory fanfare.

import { AutumnMusicEngine } from './autumn-music.js';

export class BarnyardSfx {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.music = new AutumnMusicEngine();
  }

  unlock() {
    if (this.ctx || !this.enabled) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.25;
    this.master.connect(this.ctx.destination);
    this.music.attach(this.ctx, this.master);
  }

  toggle() {
    this.enabled = !this.enabled;
    this.music.setEnabled(this.enabled);
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.enabled ? 0.25 : 0, this.ctx.currentTime, 0.04);
    }
    return this.enabled;
  }

  setChaseIntensity(isChasing) {
    this.music.setIntensity(isChasing ? 'chase' : 'calm');
  }

  tone(freq, endFreq, dur, type = 'triangle', vol = 0.25, delay = 0) {
    if (!this.ctx || !this.enabled) return;
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t0 + dur);
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  playGobble() {
    this.tone(420, 620, 0.07, 'sawtooth', 0.16, 0);
    this.tone(580, 390, 0.07, 'sawtooth', 0.16, 0.07);
    this.tone(460, 680, 0.08, 'sawtooth', 0.14, 0.14);
  }

  playFlap() { this.tone(185, 340, 0.11, 'sine', 0.2, 0); }
  playRustle() { this.tone(240, 140, 0.09, 'triangle', 0.18, 0); }
  playAcornClack() { this.tone(860, 320, 0.06, 'square', 0.14, 0); this.tone(620, 260, 0.06, 'triangle', 0.12, 0.06); }
  playNearMiss() { this.tone(680, 1080, 0.12, 'triangle', 0.2, 0); }
  playPerkSelect() { this.tone(520, 780, 0.1, 'triangle', 0.2, 0); this.tone(780, 1046, 0.14, 'triangle', 0.22, 0.08); }

  playPickup(isCranberry) {
    this.tone(540, 810, 0.1, 'triangle', 0.22, 0);
    if (isCranberry) this.tone(810, 1180, 0.16, 'triangle', 0.24, 0.08);
  }

  playAlert() { this.tone(360, 740, 0.16, 'square', 0.15, 0); }
  playHit() { this.tone(520, 140, 0.22, 'sawtooth', 0.28, 0); }

  playVictory() {
    [523, 659, 784, 1046].forEach((f, idx) => {
      this.tone(f, f * 1.02, 0.16, 'triangle', 0.24, idx * 0.09);
    });
  }
}
