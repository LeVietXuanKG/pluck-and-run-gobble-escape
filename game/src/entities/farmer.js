// Farmer Jed AI: patrols, checks raycast-occluded line of sight, chases with predictive lead,
// investigates Acorn Decoys & upwind scent plumes, searches hiding zones, and scales with Farm Alarm.

import { WORLD_HEIGHT } from '../levels/stages.js';
import { hasClearLineOfSight } from '../systems/stealth-raycast.js';

export class FarmerAI {
  constructor(spec, speed, visionRange) {
    this.x = spec.x; this.y = spec.y;
    this.patrolA = [...spec.patrolA]; this.patrolB = [...spec.patrolB]; this.patrolToB = true;
    this.baseSpeed = speed; this.visionRange = visionRange;
    this.angle = Math.PI; this.state = 'PATROL'; this.stateTimer = 0; this.alertLevel = 0;
    this.lastSeen = { x: spec.x, y: spec.y }; this.stepPhase = 0; this.shout = ''; this.radius = 26; this.defeated = false;
  }

  investigateNoise(x, y) {
    if (this.state === 'CHASE' || this.defeated) return;
    this.state = 'INVESTIGATE'; this.lastSeen = { x, y }; this.stateTimer = 3.4; this.alertLevel = 0.65; this.shout = 'WHAT WAS THAT?';
  }

  canSeeTurkey(turkey, stage, mods = null) {
    if (turkey.hiddenIn) return false;
    const dx = turkey.x - this.x, dy = turkey.y - this.y, dist = Math.hypot(dx, dy);
    if (dist > this.visionRange * (mods?.visionMult || 1)) return false;
    if (!hasClearLineOfSight(this.x, this.y, turkey.x, turkey.y, stage.obstacles)) return false;
    if (dist < 82 * (mods?.hearingMult || 1)) return true;
    let diff = Math.atan2(dy, dx) - this.angle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    return Math.abs(diff) < 0.70;
  }

  update(dt, turkey, stage, sfx, mods = null) {
    if (this.defeated) return false;
    const sees = this.canSeeTurkey(turkey, stage, mods);
    const alarmSpd = mods?.farmerSpeedMult || 1;
    let targetX = this.x, targetY = this.y, moveSpeed = this.baseSpeed * 0.56 * alarmSpd;

    if (sees) {
      this.lastSeen = { x: turkey.x, y: turkey.y }; this.alertLevel = 1.0;
      if (this.state !== 'CHASE') { this.state = 'CHASE'; this.shout = stage.theme === 'kitchen' ? 'INTO THE OVEN!' : 'CATCH THAT BIRD!'; if (sfx) sfx.playAlert(); }
      this.stateTimer = 2.6; targetX = turkey.x + turkey.vx * 0.25; targetY = turkey.y + turkey.vy * 0.25; moveSpeed = this.baseSpeed * alarmSpd;
    } else if (this.state === 'CHASE') {
      this.state = 'SEARCH'; this.stateTimer = 2.9; this.alertLevel = 0.7; this.shout = 'WHERE DID HE GO?';
    } else if (this.state === 'SEARCH' || this.state === 'INVESTIGATE') {
      this.stateTimer -= dt; this.alertLevel = Math.max(0.25, this.stateTimer / 3.2);
      targetX = this.lastSeen.x; targetY = this.lastSeen.y;
      moveSpeed = this.baseSpeed * (this.state === 'INVESTIGATE' ? 0.68 : 0.74);
      if (Math.hypot(targetX - this.x, targetY - this.y) < 28) { this.angle += dt * 2.4; moveSpeed = 0; }
      if (this.stateTimer <= 0) { this.state = 'PATROL'; this.alertLevel = 0; this.shout = ''; }
    } else {
      this.alertLevel = Math.max(0, this.alertLevel - dt * 0.8);
      const dest = this.patrolToB ? this.patrolB : this.patrolA;
      targetX = dest[0]; targetY = dest[1];
      if (Math.hypot(targetX - this.x, targetY - this.y) < 24) this.patrolToB = !this.patrolToB;
    }

    const dx = targetX - this.x, dy = targetY - this.y, dist = Math.hypot(dx, dy);
    if (dist > 4 && moveSpeed > 0) {
      let diff = Math.atan2(dy, dx) - this.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.angle += diff * Math.min(1, dt * 8.5);
      let nx = this.x + (dx / dist) * moveSpeed * dt;
      let ny = Math.max(176, Math.min(WORLD_HEIGHT - 102, this.y + (dy / dist) * moveSpeed * dt));
      for (const ob of stage.obstacles) {
        const hw = ob.w * 0.5 + this.radius, hh = ob.h * 0.5 + this.radius;
        const odx = nx - ob.x, ody = ny - ob.y;
        if (Math.abs(odx) < hw && Math.abs(ody) < hh) {
          if (hw - Math.abs(odx) < hh - Math.abs(ody)) nx += odx >= 0 ? hw - Math.abs(odx) : -(hw - Math.abs(odx));
          else ny += ody >= 0 ? hh - Math.abs(ody) : -(hh - Math.abs(ody));
        }
      }
      this.x = nx; this.y = ny; this.stepPhase += dt * (moveSpeed * 0.048);
    }
    return !turkey.hiddenIn && turkey.z < 36 && Math.hypot(turkey.x - this.x, turkey.y - this.y) < this.radius + turkey.radius - 4;
  }
}
