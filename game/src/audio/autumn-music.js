// Procedural Web Audio autumn folk-banjo & stealth pizzicato soundtrack.
// Shifts seamlessly from playful barnyard stealth rhythm to frantic chase bluegrass when Farmer Jed spots Barnaby!

export class AutumnMusicEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.timer = null;
    this.step = 0;
    this.intensity = 'calm'; // calm | chase
  }

  attach(audioCtx, masterNode) {
    if (this.ctx) return;
    this.ctx = audioCtx;
    this.gain = audioCtx.createGain();
    this.gain.gain.value = 0.22;
    this.gain.connect(masterNode);
    this.startLoop();
  }

  setEnabled(on) {
    this.enabled = on;
    if (this.gain && this.ctx) {
      this.gain.gain.setTargetAtTime(on ? 0.22 : 0, this.ctx.currentTime, 0.05);
    }
  }

  setIntensity(level) {
    this.intensity = level;
  }

  startLoop() {
    if (this.timer) return;
    // Playful D-major / pentatonic autumn harvest pluck pattern
    const calmNotes = [293.66, 0, 369.99, 440, 0, 329.63, 293.66, 220, 293.66, 0, 440, 587.33, 493.88, 440, 369.99, 0];
    const chaseNotes = [293.66, 440, 587.33, 440, 329.63, 493.88, 659.25, 493.88, 349.23, 523.25, 698.46, 523.25, 440, 587.33, 523.25, 440];
    const bassNotes = [146.83, 0, 0, 0, 164.81, 0, 0, 0, 174.61, 0, 0, 0, 220, 0, 164.81, 0];

    const tick = () => {
      if (this.ctx && this.enabled && this.ctx.state === 'running') {
        const idx = this.step % 16;
        const melody = this.intensity === 'chase' ? chaseNotes[idx] : calmNotes[idx];
        const bass = bassNotes[idx];
        if (melody > 0) this.pluck(melody, this.intensity === 'chase' ? 0.09 : 0.13, 'triangle', 0.18);
        if (bass > 0) this.pluck(bass, 0.18, 'sine', 0.24);
        this.step += 1;
      }
      const ms = this.intensity === 'chase' ? 128 : 210;
      this.timer = setTimeout(tick, ms);
    };
    tick();
  }

  pluck(freq, dur, type, vol) {
    const t0 = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g).connect(this.gain);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }
}
