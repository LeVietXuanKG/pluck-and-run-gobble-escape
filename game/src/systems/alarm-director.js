// Dynamic 3-tier Farm Alarm Director: CALM -> ALERT -> LOCKDOWN.
// Sightings, sprints, and hits escalate alarm; hiding in cover and acorn decoys cool it down.

export class AlarmDirector {
  constructor() {
    this.reset();
  }

  reset() {
    this.level = 0; // 0..100
    this.tier = 'CALM'; // CALM | ALERT | LOCKDOWN
    this.peakTier = 'CALM';
    this.pulse = 0;
  }

  setDeterministic(level) {
    this.level = Math.max(0, Math.min(100, level));
    this.syncTier();
    this.pulse = this.tier === 'LOCKDOWN' ? 0.72 : 0.35;
  }

  spike(amount) {
    this.level = Math.min(100, this.level + amount);
    this.syncTier();
  }

  cool(amount) {
    this.level = Math.max(0, this.level - amount);
    this.syncTier();
  }

  syncTier() {
    if (this.level >= 70) {
      this.tier = 'LOCKDOWN';
      this.peakTier = 'LOCKDOWN';
    } else if (this.level >= 32) {
      this.tier = 'ALERT';
      if (this.peakTier === 'CALM') this.peakTier = 'ALERT';
    } else {
      this.tier = 'CALM';
    }
  }

  update(dt, turkey, farmers) {
    const anyChase = farmers.some((f) => f.state === 'CHASE');
    const anySearch = farmers.some((f) => f.state === 'SEARCH' || f.state === 'INVESTIGATE');
    if (anyChase) {
      this.level = Math.min(100, this.level + dt * 24);
    } else if (anySearch) {
      this.level = Math.min(68, this.level + dt * 7);
    } else if (turkey.hiddenIn) {
      this.level = Math.max(0, this.level - dt * 18);
    } else {
      this.level = Math.max(0, this.level - dt * 8);
    }
    this.syncTier();
    this.pulse = this.tier === 'LOCKDOWN'
      ? 0.55 + Math.sin(performance.now() * 0.012) * 0.35
      : this.tier === 'ALERT' ? 0.28 : 0;
  }

  getMultipliers() {
    if (this.tier === 'LOCKDOWN') {
      return { visionMult: 1.16, speedMult: 1.10, ovenTempo: 1.20, knifeTempo: 1.14 };
    }
    if (this.tier === 'ALERT') {
      return { visionMult: 1.07, speedMult: 1.04, ovenTempo: 1.08, knifeTempo: 1.06 };
    }
    return { visionMult: 1.0, speedMult: 1.0, ovenTempo: 1.0, knifeTempo: 1.0 };
  }
}
