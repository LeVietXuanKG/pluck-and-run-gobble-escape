// Player entity: Barnaby the Turkey with responsive run, flutter-jump, feather-dash, and haystack stealth.

import { WORLD_HEIGHT } from '../levels/stages.js';

export class TurkeyPlayer {
  constructor() {
    this.reset(140, 375);
  }

  reset(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.z = 0;       // Jump height above ground
    this.vz = 0;
    this.radius = 22;
    this.facing = 1;  // +1 right, -1 left
    this.lives = 3;
    this.maxLives = 3;
    this.dashStamina = 1.0;
    this.dashTimer = 0;
    this.speedBoostTimer = 0;
    this.invulnTimer = 0;
    this.hiddenIn = null;
    this.nearHideSpot = null;
    this.inGravy = false;
    this.runCycle = 0;
    this.wingFlap = 0;
    this.emote = '';
    this.emoteTimer = 0;
  }

  triggerJump(sfx) {
    if (this.hiddenIn) {
      this.hiddenIn = null;
    }
    if (this.z <= 1) {
      this.vz = 470;
      this.wingFlap = 1.0;
      if (sfx) sfx.playFlap();
      return true;
    }
    return false;
  }

  triggerDash(sfx, spawnFeathers) {
    if (this.dashStamina < 0.32 || this.dashTimer > 0) return false;
    this.hiddenIn = null;
    this.dashStamina = Math.max(0, this.dashStamina - 0.36);
    this.dashTimer = 0.24;
    this.invulnTimer = Math.max(this.invulnTimer, 0.22);
    this.emote = 'GOBBLE!!';
    this.emoteTimer = 0.75;
    if (sfx) sfx.playGobble();
    if (spawnFeathers) spawnFeathers(this.x, this.y - this.z, 10);
    return true;
  }

  toggleHide(hidingSpots, sfx) {
    if (this.hiddenIn) {
      this.hiddenIn = null;
      this.emote = 'GO!';
      this.emoteTimer = 0.5;
      return false;
    }
    for (const spot of hidingSpots) {
      if (Math.hypot(this.x - spot.x, this.y - spot.y) <= spot.r + 34) {
        this.hiddenIn = spot;
        this.x = spot.x;
        this.y = spot.y + 4;
        this.vx = 0;
        this.vy = 0;
        this.z = 0;
        this.emote = 'SHHH...';
        this.emoteTimer = 1.2;
        if (sfx) sfx.playRustle();
        return true;
      }
    }
    return false;
  }

  takeHit(reason, sfx, spawnFeathers) {
    if (this.invulnTimer > 0) return false;
    this.hiddenIn = null;
    this.lives = Math.max(0, this.lives - 1);
    this.invulnTimer = 1.55;
    this.vz = 320;
    this.vx = -this.facing * 180;
    this.emote = 'SQUAWK!';
    this.emoteTimer = 1.1;
    if (sfx) sfx.playHit();
    if (spawnFeathers) spawnFeathers(this.x, this.y - this.z, 16);
    this.lastHitReason = reason;
    return true;
  }

  update(dt, input, stage, spawnFeathers) {
    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    if (this.speedBoostTimer > 0) this.speedBoostTimer = Math.max(0, this.speedBoostTimer - dt);
    if (this.emoteTimer > 0) {
      this.emoteTimer = Math.max(0, this.emoteTimer - dt);
      if (this.emoteTimer === 0) this.emote = '';
    }

    // Track nearest hiding spot for [E] prompt
    this.nearHideSpot = null;
    for (const spot of stage.hidingSpots) {
      if (Math.hypot(this.x - spot.x, this.y - spot.y) <= spot.r + 36) {
        this.nearHideSpot = spot;
        break;
      }
    }

    if (this.hiddenIn) {
      this.dashStamina = Math.min(1, this.dashStamina + dt * 0.42);
      // Pressing strong movement breaks out of hiding smoothly
      if (Math.hypot(input.mx, input.my) > 0.7 && input.escapeHide) {
        this.hiddenIn = null;
      } else {
        return;
      }
    }

    // Check sticky gravy slowdowns (jump over them to stay fast!)
    this.inGravy = false;
    if (this.z < 10) {
      for (const g of stage.gravySpills) {
        const dx = (this.x - g.x) / g.rx;
        const dy = (this.y - g.y) / g.ry;
        if (dx * dx + dy * dy <= 1) {
          this.inGravy = true;
          break;
        }
      }
    }

    let maxSpeed = 285;
    if (this.speedBoostTimer > 0) maxSpeed = 365;
    if (this.inGravy) maxSpeed *= 0.56;
    if (this.dashTimer > 0) {
      this.dashTimer = Math.max(0, this.dashTimer - dt);
      maxSpeed = 530;
      if (Math.random() < 0.55 && spawnFeathers) {
        spawnFeathers(this.x - this.facing * 12, this.y - this.z, 1);
      }
    } else {
      this.dashStamina = Math.min(1, this.dashStamina + dt * 0.28);
    }

    const mag = Math.hypot(input.mx, input.my);
    let tx = mag > 0.01 ? (input.mx / mag) * maxSpeed : 0;
    let ty = mag > 0.01 ? (input.my / mag) * maxSpeed : 0;
    if (this.dashTimer > 0 && mag < 0.01) {
      tx = this.facing * maxSpeed;
    }

    const accel = 1 - Math.exp(-dt * 15);
    this.vx += (tx - this.vx) * accel;
    this.vy += (ty - this.vy) * accel;
    if (Math.abs(this.vx) > 12) this.facing = this.vx >= 0 ? 1 : -1;

    // Vertical flutter-jump physics (hold Space slightly slows descent like real turkey flutter!)
    if (this.z > 0 || this.vz > 0) {
      const gravity = input.jumpHeld && this.vz < 0 ? 780 : 1280;
      this.vz -= gravity * dt;
      this.z += this.vz * dt;
      if (this.z <= 0) {
        this.z = 0;
        this.vz = 0;
      }
    }

    // Integrate & resolve solid obstacle collisions (jumping > 36px clears low fences!)
    const nextX = Math.max(54, Math.min(stage.length - 40, this.x + this.vx * dt));
    const nextY = Math.max(150, Math.min(WORLD_HEIGHT - 95, this.y + this.vy * dt));

    let finalX = nextX;
    let finalY = nextY;
    for (const ob of stage.obstacles) {
      if (this.z > 34 && (ob.kind === 'fence' || ob.kind === 'pumpkin-cart')) continue;
      const hw = ob.w * 0.5 + this.radius;
      const hh = ob.h * 0.5 + this.radius;
      const dx = finalX - ob.x;
      const dy = finalY - ob.y;
      if (Math.abs(dx) < hw && Math.abs(dy) < hh) {
        const ox = hw - Math.abs(dx);
        const oy = hh - Math.abs(dy);
        if (ox < oy) finalX += dx >= 0 ? ox : -ox;
        else finalY += dy >= 0 ? oy : -oy;
      }
    }

    this.x = finalX;
    this.y = finalY;

    const speed = Math.hypot(this.vx, this.vy);
    this.runCycle += dt * (speed * 0.055);
    this.wingFlap = this.z > 2 ? 1.0 : Math.max(0, this.wingFlap - dt * 4);
  }
}
