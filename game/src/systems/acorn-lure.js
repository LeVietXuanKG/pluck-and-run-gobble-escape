// Acorn Decoy Lure system ([Q]): Barnaby tosses a rattling golden acorn that arcs onto the floor,
// emits comic acoustic ripples (*CLACK!*), and lures nearby farmers to investigate away from chokepoints.

import { WORLD_HEIGHT } from '../levels/stages.js';

export class AcornLureSystem {
  constructor() {
    this.maxAcorns = 3;
    this.acornsLeft = 3;
    this.lures = [];
  }

  reset(maxAcorns = 3) {
    this.maxAcorns = maxAcorns;
    this.acornsLeft = maxAcorns;
    this.lures = [];
  }

  toss(turkey, stage, sfx) {
    if (this.acornsLeft <= 0) return false;
    this.acornsLeft -= 1;

    const dirX = Math.abs(turkey.vx) > 25 ? Math.sign(turkey.vx) : turkey.facing;
    const dirY = Math.abs(turkey.vy) > 25 ? Math.sign(turkey.vy) * 0.55 : (turkey.y > 380 ? -0.45 : 0.45);
    const mag = Math.hypot(dirX, dirY) || 1;
    const throwDist = 175;
    const targetX = Math.max(70, Math.min(stage.length - 85, turkey.x + (dirX / mag) * throwDist));
    const targetY = Math.max(168, Math.min(WORLD_HEIGHT - 108, turkey.y + (dirY / mag) * throwDist));

    this.lures.push({
      startX: turkey.x,
      startY: turkey.y - turkey.z - 8,
      x: turkey.x,
      y: turkey.y,
      targetX,
      targetY,
      flightTime: 0,
      flightDur: 0.34,
      landed: false,
      ringAge: 0,
      maxRingAge: 4.8,
      noiseRadius: 270,
      alertedFarmers: new Set(),
    });

    if (sfx) sfx.playFlap();
    return true;
  }

  placeDeterministicLure(x, y, ringAge = 0.65) {
    this.lures = [{
      startX: x - 110,
      startY: y - 40,
      x,
      y,
      targetX: x,
      targetY: y,
      flightTime: 0.34,
      flightDur: 0.34,
      landed: true,
      ringAge,
      maxRingAge: 4.8,
      noiseRadius: 270,
      alertedFarmers: new Set(),
    }];
  }

  update(dt, farmers, sfx, onDistract) {
    for (const lure of this.lures) {
      if (!lure.landed) {
        lure.flightTime += dt;
        const t = Math.min(1, lure.flightTime / lure.flightDur);
        lure.x = lure.startX + (lure.targetX - lure.startX) * t;
        lure.y = lure.startY + (lure.targetY - lure.startY) * t;
        lure.z = Math.sin(t * Math.PI) * 56;
        if (t >= 1) {
          lure.landed = true;
          lure.z = 0;
          if (sfx) sfx.playAcornClack();
        }
      } else {
        lure.ringAge += dt;
        // Attract any patrolling or searching farmer within acoustic radius
        if (lure.ringAge < 2.2) {
          for (const farmer of farmers) {
            if (lure.alertedFarmers.has(farmer) || farmer.state === 'CHASE' || farmer.defeated) continue;
            const dist = Math.hypot(farmer.x - lure.x, farmer.y - lure.y);
            if (dist <= lure.noiseRadius) {
              lure.alertedFarmers.add(farmer);
              farmer.investigateNoise(lure.x, lure.y);
              onDistract?.(lure.x, lure.y);
            }
          }
        }
      }
    }

    this.lures = this.lures.filter((l) => !l.landed || l.ringAge < l.maxRingAge);
  }
}
