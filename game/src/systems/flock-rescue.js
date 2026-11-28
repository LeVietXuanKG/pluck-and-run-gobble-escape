// Caged turkey pals side-objective: free 2 captive chicks per stage [E] for +500 bonus & Feathered Shield.

const STAGE_CAGES = {
  barnyard: [{ x: 1475, y: 508, name: 'Pip' }, { x: 2340, y: 265, name: 'Clover' }],
  cornfield: [{ x: 1295, y: 265, name: 'Pip' }, { x: 2390, y: 515, name: 'Clover' }],
  barn: [{ x: 1380, y: 268, name: 'Pip' }, { x: 2595, y: 525, name: 'Clover' }],
  kitchen: [{ x: 1580, y: 530, name: 'Pip' }, { x: 2770, y: 262, name: 'Clover' }],
};

export class FlockRescueSystem {
  constructor() { this.cages = []; this.rescuedCount = 0; this.shieldCharges = 0; this.trail = []; }
  loadStage(stage) {
    this.cages = (STAGE_CAGES[stage.id] || STAGE_CAGES.barnyard).map((c, i) => ({ ...c, id: i, freed: false, px: c.x, py: c.y, hopPhase: i * 1.4 }));
    this.rescuedCount = 0; this.shieldCharges = 0; this.trail = [];
  }
  setDeterministicRescued(n, tx, ty, tz = 0, offs = null) {
    this.rescuedCount = 0; const list = offs || [[-68, -82], [-116, -40]];
    this.cages.forEach((c, i) => {
      c.freed = i < n;
      if (c.freed) { const [ox, oy] = list[i] || [-60, 0]; c.px = tx + ox; c.py = ty + oy - tz * 0.15; this.rescuedCount++; }
    });
    this.shieldCharges = n > 0 ? 1 : 0;
  }
  tryRescue(t, sfx) {
    for (const c of this.cages) {
      if (c.freed || Math.hypot(t.x - c.x, t.y - c.y) > 78) continue;
      c.freed = true; c.px = c.x; c.py = c.y; this.rescuedCount++; this.shieldCharges = Math.min(2, this.shieldCharges + 1);
      sfx?.playPickup(true); return c;
    }
    return null;
  }
  consumeShield() { if (this.shieldCharges <= 0) return false; this.shieldCharges--; return true; }
  update(dt, t) {
    this.trail.unshift({ x: t.x, y: t.y, z: t.z }); if (this.trail.length > 48) this.trail.length = 48;
    let slot = 0;
    for (const c of this.cages) {
      if (!c.freed) continue;
      const s = this.trail[Math.min(this.trail.length - 1, 10 + slot * 10)] || { x: t.x - 42, y: t.y };
      c.px += (s.x - t.facing * (34 + slot * 26) - c.px) * Math.min(1, dt * 8);
      c.py += (s.y + (slot % 2 === 0 ? -18 : 18) - c.py) * Math.min(1, dt * 8); c.hopPhase += dt * 11; slot++;
    }
  }
}
