// Farmer / Chef Jed AI: patrols, raycast-occluded line of sight, corner-flanking chase steering,
// Acorn Decoy & upwind scent investigation, search sweep, and Farm Alarm tempo scaling.

import { WORLD_HEIGHT } from '../levels/stages.js';
import { hasClearLineOfSight } from '../systems/stealth-raycast.js';

export const FARMER_STATES = ['PATROL', 'INVESTIGATE', 'SEARCH', 'CHASE'];

export class FarmerAI {
  constructor(spec, speed, visionRange) {
    Object.assign(this, {
      x: spec.x, y: spec.y, patrolA: [...spec.patrolA], patrolB: [...spec.patrolB], patrolToB: true,
      baseSpeed: speed, visionRange, angle: Math.PI, state: 'PATROL', stateTimer: 0, alertLevel: 0,
      lastSeen: { x: spec.x, y: spec.y }, stepPhase: 0, shout: '', radius: 26, defeated: false,
    });
  }

  investigateNoise(x, y) {
    if (this.state === 'CHASE' || this.defeated) return;
    this.state = 'INVESTIGATE'; this.lastSeen = { x, y }; this.stateTimer = 3.4; this.alertLevel = 0.65; this.shout = 'WHAT WAS THAT?';
  }

  canSeeTurkey(turkey, stage, mods = null) {
    if (turkey.hiddenIn) return false;
    const dx = turkey.x - this.x, dy = turkey.y - this.y, dist = Math.hypot(dx, dy);
    if (dist > this.visionRange * (mods?.visionMult || 1) || !hasClearLineOfSight(this.x, this.y, turkey.x, turkey.y, stage.obstacles)) return false;
    if (dist < 82 * (mods?.hearingMult || 1)) return true;
    let diff = Math.atan2(dy, dx) - this.angle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    return Math.abs(diff) < 0.70;
  }

  update(dt, turkey, stage, sfx, mods = null) {
    if (this.defeated) return false;
    const sees = this.canSeeTurkey(turkey, stage, mods), alarmSpd = mods?.farmerSpeedMult || 1;
    let tx = this.x, ty = this.y, spd = this.baseSpeed * 0.56 * alarmSpd;

    if (sees) {
      this.lastSeen = { x: turkey.x, y: turkey.y }; this.alertLevel = 1;
      if (this.state !== 'CHASE') { this.state = 'CHASE'; this.shout = stage.theme === 'kitchen' ? 'INTO THE OVEN!' : 'CATCH THAT BIRD!'; sfx?.playAlert(); }
      this.stateTimer = 2.6; tx = turkey.x + turkey.vx * 0.25; ty = turkey.y + turkey.vy * 0.25; spd = this.baseSpeed * alarmSpd;
    } else if (this.state === 'CHASE') {
      this.state = 'SEARCH'; this.stateTimer = 2.9; this.alertLevel = 0.7; this.shout = 'WHERE DID HE GO?';
    } else if (this.state === 'SEARCH' || this.state === 'INVESTIGATE') {
      this.stateTimer -= dt; this.alertLevel = Math.max(0.25, this.stateTimer / 3.2);
      tx = this.lastSeen.x; ty = this.lastSeen.y; spd = this.baseSpeed * (this.state === 'INVESTIGATE' ? 0.68 : 0.74);
      if (Math.hypot(tx - this.x, ty - this.y) < 28) { this.angle += dt * 2.4; spd = 0; }
      if (this.stateTimer <= 0) { this.state = 'PATROL'; this.alertLevel = 0; this.shout = ''; }
    } else {
      this.alertLevel = Math.max(0, this.alertLevel - dt * 0.8);
      const dest = this.patrolToB ? this.patrolB : this.patrolA;
      tx = dest[0]; ty = dest[1];
      if (Math.hypot(tx - this.x, ty - this.y) < 24) this.patrolToB = !this.patrolToB;
    }

    const dx = tx - this.x, dy = ty - this.y, dist = Math.hypot(dx, dy);
    if (dist > 4 && spd > 0) {
      let diff = Math.atan2(dy, dx) - this.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.angle += diff * Math.min(1, dt * 8.5);
      let nx = this.x + (dx / dist) * spd * dt, ny = Math.max(176, Math.min(WORLD_HEIGHT - 102, this.y + (dy / dist) * spd * dt));
      for (const ob of stage.obstacles) {
        const hw = ob.w * 0.5 + this.radius, hh = ob.h * 0.5 + this.radius, odx = nx - ob.x, ody = ny - ob.y;
        if (Math.abs(odx) < hw && Math.abs(ody) < hh) {
          if (hw - Math.abs(odx) < hh - Math.abs(ody)) { nx += odx >= 0 ? hw - Math.abs(odx) : -(hw - Math.abs(odx)); ny += (ty >= ob.y ? 1 : -1) * spd * 0.45 * dt; }
          else { ny += ody >= 0 ? hh - Math.abs(ody) : -(hh - Math.abs(ody)); nx += (tx >= ob.x ? 1 : -1) * spd * 0.45 * dt; }
        }
      }
      this.x = nx; this.y = ny; this.stepPhase += dt * (spd * 0.048);
    }
    return !turkey.hiddenIn && turkey.z < 36 && Math.hypot(turkey.x - this.x, turkey.y - this.y) < this.radius + turkey.radius - 4;
  }
}
