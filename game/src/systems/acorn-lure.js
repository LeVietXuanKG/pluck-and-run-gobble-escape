// Acorn Decoy Lure ([Q]): tosses a rattling acorn (*CLACK!*) that lures farmers away.
import { WORLD_HEIGHT } from '../levels/stages.js';

export class AcornLureSystem {
  constructor() { this.reset(); }
  reset(maxAcorns = 3) { this.maxAcorns = maxAcorns; this.acornsLeft = maxAcorns; this.lures = []; }
  toss(t, stage, sfx) {
    if (this.acornsLeft <= 0) return false;
    this.acornsLeft--;
    const dx = Math.abs(t.vx) > 25 ? Math.sign(t.vx) : t.facing, dy = Math.abs(t.vy) > 25 ? Math.sign(t.vy) * 0.55 : (t.y > 380 ? -0.45 : 0.45), m = Math.hypot(dx, dy) || 1;
    this.lures.push({ startX: t.x, startY: t.y - t.z - 8, x: t.x, y: t.y, targetX: Math.max(70, Math.min(stage.length - 85, t.x + (dx / m) * 175)), targetY: Math.max(168, Math.min(WORLD_HEIGHT - 108, t.y + (dy / m) * 175)), flightTime: 0, flightDur: 0.34, landed: false, ringAge: 0, maxRingAge: 4.8, noiseRadius: 270, alerted: new Set() });
    sfx?.playFlap(); return true;
  }
  placeDeterministicLure(x, y, ringAge = 0.65) {
    this.lures = [{ startX: x - 110, startY: y - 40, x, y, targetX: x, targetY: y, flightTime: 0.34, flightDur: 0.34, landed: true, ringAge, maxRingAge: 4.8, noiseRadius: 270, alerted: new Set() }];
  }
  update(dt, farmers, sfx, onDistract) {
    for (const l of this.lures) {
      if (!l.landed) {
        l.flightTime += dt; const u = Math.min(1, l.flightTime / l.flightDur);
        l.x = l.startX + (l.targetX - l.startX) * u; l.y = l.startY + (l.targetY - l.startY) * u; l.z = Math.sin(u * Math.PI) * 56;
        if (u >= 1) { l.landed = true; l.z = 0; sfx?.playAcornClack(); }
      } else {
        l.ringAge += dt;
        if (l.ringAge < 2.2) for (const f of farmers) {
          if (l.alerted.has(f) || f.state === 'CHASE' || f.defeated) continue;
          if (Math.hypot(f.x - l.x, f.y - l.y) <= l.noiseRadius) { l.alerted.add(f); f.investigateNoise(l.x, l.y); onDistract?.(l.x, l.y); }
        }
      }
    }
    this.lures = this.lures.filter((l) => !l.landed || l.ringAge < l.maxRingAge);
  }
}
