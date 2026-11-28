// Caged turkey pals side-objective: free 2 captive chicks per stage with [E] for +500 bonus,
// a V-formation trailing flock, and a 1-hit Feathered Shield against knives or Farmer Jed.

const STAGE_CAGES = {
  barnyard: [
    { x: 1475, y: 508, name: 'Pip' },
    { x: 2340, y: 265, name: 'Clover' },
  ],
  cornfield: [
    { x: 1295, y: 265, name: 'Pip' },
    { x: 2390, y: 515, name: 'Clover' },
  ],
  barn: [
    { x: 1380, y: 268, name: 'Pip' },
    { x: 2595, y: 525, name: 'Clover' },
  ],
  kitchen: [
    { x: 1580, y: 530, name: 'Pip' },
    { x: 2770, y: 262, name: 'Clover' },
  ],
};

export class FlockRescueSystem {
  constructor() {
    this.cages = [];
    this.rescuedCount = 0;
    this.shieldCharges = 0;
    this.trail = [];
  }

  loadStage(stage) {
    const specs = STAGE_CAGES[stage.id] || STAGE_CAGES.barnyard;
    this.cages = specs.map((c, idx) => ({
      ...c,
      id: idx,
      freed: false,
      px: c.x,
      py: c.y,
      hopPhase: idx * 1.4,
    }));
    this.rescuedCount = 0;
    this.shieldCharges = 0;
    this.trail = [];
  }

  setDeterministicRescued(count, turkeyX, turkeyY, turkeyZ = 0) {
    this.rescuedCount = 0;
    const offsets = [[-68, -82], [-116, -40]];
    for (let i = 0; i < this.cages.length; i++) {
      if (i < count) {
        const [ox, oy] = offsets[i] || [-60, 0];
        this.cages[i].freed = true;
        this.cages[i].px = turkeyX + ox;
        this.cages[i].py = turkeyY + oy - turkeyZ * 0.15;
        this.rescuedCount++;
      } else {
        this.cages[i].freed = false;
      }
    }
    this.shieldCharges = count > 0 ? 1 : 0;
  }

  tryRescue(turkey, sfx) {
    for (const c of this.cages) {
      if (c.freed) continue;
      if (Math.hypot(turkey.x - c.x, turkey.y - c.y) <= 78) {
        c.freed = true;
        c.px = c.x;
        c.py = c.y;
        this.rescuedCount++;
        this.shieldCharges = Math.min(2, this.shieldCharges + 1);
        if (sfx) sfx.playPickup(true);
        return c;
      }
    }
    return null;
  }

  consumeShield() {
    if (this.shieldCharges <= 0) return false;
    this.shieldCharges -= 1;
    return true;
  }

  update(dt, turkey) {
    this.trail.unshift({ x: turkey.x, y: turkey.y, z: turkey.z });
    if (this.trail.length > 48) this.trail.length = 48;

    let slot = 0;
    for (const c of this.cages) {
      if (!c.freed) continue;
      const sample = this.trail[Math.min(this.trail.length - 1, 10 + slot * 10)] || { x: turkey.x - 42, y: turkey.y };
      const targetX = sample.x - turkey.facing * (34 + slot * 26);
      const targetY = sample.y + (slot % 2 === 0 ? -18 : 18);
      c.px += (targetX - c.px) * Math.min(1, dt * 8);
      c.py += (targetY - c.py) * Math.min(1, dt * 8);
      c.hopPhase += dt * 11;
      slot++;
    }
  }
}
