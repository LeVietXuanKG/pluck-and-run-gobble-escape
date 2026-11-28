// Dynamic autumn wind gusts & feather scent trail: tailwinds boost flutter-jumps and dashes,
// while upwind scent plumes drift toward Farmer Jed unless broken by cover or an Acorn Lure.

export class WindScentSystem {
  constructor() {
    this.reset();
  }

  reset() {
    this.windX = 1; // +1 right tailwind, -1 left headwind
    this.strength = 0.65; // 0.3..1.0
    this.knots = 12;
    this.phase = 0;
    this.scentPuffs = [];
    this.emitTimer = 0;
  }

  setDeterministic(windX = 1, knots = 14, turkeyX = 1120, turkeyY = 265) {
    this.windX = windX;
    this.knots = knots;
    this.strength = Math.min(1, knots / 18);
    this.scentPuffs = [];
    for (let i = 0; i < 6; i++) {
      this.scentPuffs.push({
        x: turkeyX + windX * (26 + i * 24),
        y: turkeyY + Math.sin(i * 1.1) * 14,
        r: 7 + i * 2.2,
        age: i * 0.14,
        maxAge: 1.2,
      });
    }
  }

  getLabel() {
    return `WIND ${this.windX >= 0 ? '→' : '←'} ${this.knots}kt`;
  }

  getTailwindBoost(facing, inAir) {
    if (!inAir) return 1;
    return facing * this.windX > 0 ? 1 + this.strength * 0.18 : 1 - this.strength * 0.06;
  }

  update(dt, time, turkey, farmers) {
    this.phase = time * 0.38;
    const raw = Math.sin(this.phase);
    this.windX = raw >= -0.25 ? 1 : -1;
    this.strength = 0.35 + Math.abs(Math.cos(this.phase * 1.4)) * 0.65;
    this.knots = Math.round(6 + this.strength * 12);

    this.emitTimer -= dt;
    if (this.emitTimer <= 0 && !turkey.hiddenIn) {
      this.emitTimer = 0.24;
      this.scentPuffs.push({
        x: turkey.x,
        y: turkey.y - turkey.z * 0.3,
        r: 6,
        age: 0,
        maxAge: 1.35,
      });
    }

    for (const p of this.scentPuffs) {
      p.age += dt;
      p.x += this.windX * (68 * this.strength) * dt;
      p.y += Math.sin(time * 4 + p.x * 0.03) * 14 * dt;
      p.r += dt * 7;
      for (const f of farmers) {
        if (f.state === 'PATROL' && Math.hypot(f.x - p.x, f.y - p.y) < 42) {
          f.investigateNoise(turkey.x, turkey.y);
          f.shout = 'SMELL FEATHERS!';
        }
      }
    }
    this.scentPuffs = this.scentPuffs.filter((p) => p.age < p.maxAge);
  }
}
