// Replayability & run-mode director: 4-Stage Campaign, deterministic Daily Seed, and Endless Gauntlet.

export const RUN_MODES = [
  { id: 'campaign', label: 'CAMPAIGN', desc: '4-stage Barnyard to Kitchen gauntlet' },
  { id: 'daily', label: 'DAILY SEED', desc: 'Shared daily hazard remix' },
  { id: 'endless', label: 'ENDLESS', desc: 'Infinite escalating loops' },
];

export function getTodaySeedCode() { return new Date().toISOString().slice(0, 10); }

export function createSeededRng(seedStr) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seedStr.length; i++) h = Math.imul(h ^ seedStr.charCodeAt(i), 16777619);
  return () => { h = (h + 0x6D2B79F5) >>> 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export class RunModeDirector {
  constructor() { this.modeId = 'campaign'; this.endlessLoop = 1; this.dailySeed = getTodaySeedCode(); }
  setMode(id) { this.modeId = RUN_MODES.some((m) => m.id === id) ? id : 'campaign'; this.endlessLoop = 1; }
  getStorageKey() { return this.modeId === 'daily' ? `pluck_run_daily_${this.dailySeed}` : this.modeId === 'endless' ? 'pluck_run_endless_best' : 'pluck_run_best'; }
  getBestScore() { try { return Number(localStorage.getItem(this.getStorageKey()) || '0'); } catch { return 0; } }
  saveBestScore(score) { const prev = this.getBestScore(); if (score > prev) { try { localStorage.setItem(this.getStorageKey(), String(score)); } catch {} return score; } return prev; }
  prepareStage(base) {
    if (this.modeId === 'campaign') return base;
    const rng = createSeededRng(`${this.modeId}:${this.dailySeed}:${base.id}:${this.endlessLoop}`), boost = this.modeId === 'endless' ? 1 + (this.endlessLoop - 1) * 0.14 : 1.08;
    return {
      ...base, farmerSpeed: Math.round(base.farmerSpeed * boost),
      ovens: base.ovens.map((o) => ({ ...o, phase: +(o.phase + rng() * 1.4).toFixed(2), cycle: +(o.cycle / boost).toFixed(2) })),
      knives: base.knives.map((k) => ({ ...k, phase: +(k.phase + rng() * 2.4).toFixed(2), speed: +(k.speed * boost).toFixed(2) })),
      pickups: base.pickups.map((p) => ({ ...p, y: Math.max(210, Math.min(590, Math.round(p.y + (rng() - 0.5) * 44))) })),
    };
  }
  getBadgeLabel() { return this.modeId === 'daily' ? `DAILY ${this.dailySeed.slice(5)}` : this.modeId === 'endless' ? `ENDLESS LOOP ${this.endlessLoop}` : 'CAMPAIGN'; }
}
