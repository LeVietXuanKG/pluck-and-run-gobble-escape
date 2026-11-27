// Farmer Jed AI: patrols, spots Barnaby in a live vision cone, shouts and chases,
// investigates last known position when Barnaby hides, and corners careless runners.

import { WORLD_HEIGHT } from '../levels/stages.js';

export class FarmerAI {
  constructor(spec, speed, visionRange) {
    this.x = spec.x;
    this.y = spec.y;
    this.patrolA = [...spec.patrolA];
    this.patrolB = [...spec.patrolB];
    this.patrolToB = true;
    this.baseSpeed = speed;
    this.visionRange = visionRange;
    this.angle = Math.PI;
    this.state = 'PATROL'; // PATROL | ALERT | CHASE | SEARCH
    this.stateTimer = 0;
    this.lastSeen = { x: spec.x, y: spec.y };
    this.stepPhase = 0;
    this.shout = '';
    this.radius = 26;
  }

  canSeeTurkey(turkey) {
    if (turkey.hiddenIn) return false;
    const dx = turkey.x - this.x;
    const dy = turkey.y - this.y;
    const dist = Math.hypot(dx, dy);
    if (dist > this.visionRange) return false;
    if (dist < 85) return true; // Close-range hearing/awareness
    const toAng = Math.atan2(dy, dx);
    let diff = toAng - this.angle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    return Math.abs(diff) < 0.72;
  }

  update(dt, turkey, stage, sfx) {
    const sees = this.canSeeTurkey(turkey);
    let targetX = this.x;
    let targetY = this.y;
    let moveSpeed = this.baseSpeed * 0.56;

    if (sees) {
      this.lastSeen = { x: turkey.x, y: turkey.y };
      if (this.state !== 'CHASE') {
        this.state = 'CHASE';
        this.shout = 'CATCH THAT BIRD!';
        if (sfx) sfx.playAlert();
      }
      this.stateTimer = 2.6;
      // Predictive lead so Farmer tries to cut off Barnaby!
      targetX = turkey.x + turkey.vx * 0.24;
      targetY = turkey.y + turkey.vy * 0.24;
      moveSpeed = this.baseSpeed;
    } else if (this.state === 'CHASE') {
      this.state = 'SEARCH';
      this.stateTimer = 2.8;
      this.shout = 'WHERE DID HE GO?';
    } else if (this.state === 'SEARCH') {
      this.stateTimer -= dt;
      targetX = this.lastSeen.x;
      targetY = this.lastSeen.y;
      moveSpeed = this.baseSpeed * 0.72;
      if (Math.hypot(targetX - this.x, targetY - this.y) < 26) {
        this.angle += dt * 2.2;
        moveSpeed = 0;
      }
      if (this.stateTimer <= 0) {
        this.state = 'PATROL';
        this.shout = '';
      }
    } else {
      const dest = this.patrolToB ? this.patrolB : this.patrolA;
      targetX = dest[0];
      targetY = dest[1];
      if (Math.hypot(targetX - this.x, targetY - this.y) < 24) {
        this.patrolToB = !this.patrolToB;
      }
    }

    const dx = targetX - this.x;
    const dy = targetY - this.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 4 && moveSpeed > 0) {
      const desiredAng = Math.atan2(dy, dx);
      let diff = desiredAng - this.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.angle += diff * Math.min(1, dt * 8.5);

      let nx = this.x + (dx / dist) * moveSpeed * dt;
      let ny = this.y + (dy / dist) * moveSpeed * dt;
      ny = Math.max(150, Math.min(WORLD_HEIGHT - 95, ny));

      for (const ob of stage.obstacles) {
        const hw = ob.w * 0.5 + this.radius;
        const hh = ob.h * 0.5 + this.radius;
        const odx = nx - ob.x;
        const ody = ny - ob.y;
        if (Math.abs(odx) < hw && Math.abs(ody) < hh) {
          const ox = hw - Math.abs(odx);
          const oy = hh - Math.abs(ody);
          if (ox < oy) nx += odx >= 0 ? ox : -ox;
          else ny += ody >= 0 ? oy : -oy;
        }
      }
      this.x = nx;
      this.y = ny;
      this.stepPhase += dt * (moveSpeed * 0.048);
    }

    // Catch check
    const catchDist = Math.hypot(turkey.x - this.x, turkey.y - this.y);
    if (!turkey.hiddenIn && turkey.z < 36 && catchDist < this.radius + turkey.radius - 4) {
      return true;
    }
    return false;
  }
}
