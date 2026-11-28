// Player entity: Barnaby the Turkey with responsive run, input-buffered coyote/double flutter-jump,
// feather-dash, haystack/crate stealth, wind/perk hooks, and crisp comic feedback.

import { WORLD_HEIGHT } from '../levels/stages.js';

export class TurkeyPlayer {
  constructor() { this.reset(140, 400); }

  reset(x, y, mods = null) {
    this.x = x; this.y = y; this.vx = 0; this.vy = 0; this.z = 0; this.vz = 0;
    this.radius = 22; this.facing = 1;
    this.maxLives = 3 + (mods?.bonusLives || 0); this.lives = this.maxLives;
    this.dashStamina = 1.0; this.dashTimer = 0; this.speedBoostTimer = 0; this.invulnTimer = 0;
    this.jumpBufferTimer = 0; this.coyoteTimer = 0;
    this.airFlapsLeft = mods?.doubleJump ? 1 : 0;
    this.hiddenIn = null; this.nearHideSpot = null; this.inGravy = false;
    this.runCycle = 0; this.wingFlap = 0; this.emote = ''; this.emoteTimer = 0; this.lastHitReason = '';
  }

  triggerJump(sfx, mods = null, spawnFeathers = null) {
    if (this.hiddenIn) this.hiddenIn = null;
    if (this.z <= 4 || this.coyoteTimer > 0) {
      this.vz = 485; this.wingFlap = 1.0; this.coyoteTimer = 0; this.jumpBufferTimer = 0;
      this.airFlapsLeft = mods?.doubleJump ? 1 : 0;
      if (sfx) sfx.playFlap();
      return true;
    }
    if (this.airFlapsLeft > 0) {
      this.airFlapsLeft -= 1; this.vz = 420; this.wingFlap = 1.0; this.jumpBufferTimer = 0;
      if (sfx) sfx.playFlap();
      if (spawnFeathers) spawnFeathers(this.x, this.y - this.z, 4);
      return true;
    }
    this.jumpBufferTimer = 0.12;
    return false;
  }

  triggerDash(sfx, spawnFeathers) {
    if (this.dashStamina < 0.30 || this.dashTimer > 0) return false;
    this.hiddenIn = null;
    this.dashStamina = Math.max(0, this.dashStamina - 0.34);
    this.dashTimer = 0.25; this.invulnTimer = Math.max(this.invulnTimer, 0.25);
    this.emote = 'GOBBLE!!'; this.emoteTimer = 0.78;
    if (sfx) sfx.playGobble();
    if (spawnFeathers) spawnFeathers(this.x, this.y - this.z, 10);
    return true;
  }

  toggleHide(hidingSpots, sfx) {
    if (this.hiddenIn) { this.hiddenIn = null; this.emote = 'GO!'; this.emoteTimer = 0.5; return false; }
    for (const spot of hidingSpots) {
      if (Math.hypot(this.x - spot.x, this.y - spot.y) <= spot.r + 38) {
        this.hiddenIn = spot; this.x = spot.x; this.y = spot.y + 4; this.vx = 0; this.vy = 0; this.z = 0;
        this.emote = 'SHHH...'; this.emoteTimer = 1.2;
        if (sfx) sfx.playRustle();
        return true;
      }
    }
    return false;
  }

  takeHit(reason, sfx, spawnFeathers) {
    if (this.invulnTimer > 0) return false;
    this.hiddenIn = null; this.lives = Math.max(0, this.lives - 1);
    this.invulnTimer = 1.65; this.vz = 325; this.vx = -this.facing * 185;
    this.emote = 'SQUAWK!'; this.emoteTimer = 1.1;
    if (sfx) sfx.playHit();
    if (spawnFeathers) spawnFeathers(this.x, this.y - this.z, 16);
    this.lastHitReason = reason;
    return true;
  }

  update(dt, input, stage, spawnFeathers, mods = null, sfx = null) {
    const speedMult = mods?.speedMult || 1;
    const dashRegen = (mods?.dashRegenMult || 1) * 0.30;
    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    if (this.speedBoostTimer > 0) this.speedBoostTimer = Math.max(0, this.speedBoostTimer - dt);
    if (this.jumpBufferTimer > 0) this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    if (this.z <= 2) this.coyoteTimer = 0.09; else if (this.coyoteTimer > 0) this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    if (this.emoteTimer > 0) { this.emoteTimer = Math.max(0, this.emoteTimer - dt); if (this.emoteTimer === 0) this.emote = ''; }

    this.nearHideSpot = null;
    for (const spot of stage.hidingSpots) {
      if (Math.hypot(this.x - spot.x, this.y - spot.y) <= spot.r + 38) { this.nearHideSpot = spot; break; }
    }
    if (this.hiddenIn) {
      this.dashStamina = Math.min(1, this.dashStamina + dt * dashRegen * 1.6);
      if (Math.hypot(input.mx, input.my) > 0.7 && input.escapeHide) this.hiddenIn = null;
      else return;
    }

    this.inGravy = false;
    if (this.z < 10 && !mods?.ignoreGravy) {
      for (const g of stage.gravySpills) {
        const dx = (this.x - g.x) / g.rx, dy = (this.y - g.y) / g.ry;
        if (dx * dx + dy * dy <= 1) { this.inGravy = true; break; }
      }
    }

    let maxSpeed = 294 * speedMult * (mods?.windBoost || 1);
    if (this.speedBoostTimer > 0) maxSpeed = 376 * speedMult * (mods?.windBoost || 1);
    if (this.inGravy) maxSpeed *= 0.56;
    if (this.dashTimer > 0) {
      this.dashTimer = Math.max(0, this.dashTimer - dt); maxSpeed = 545 * speedMult;
      if (Math.random() < 0.55 && spawnFeathers) spawnFeathers(this.x - this.facing * 12, this.y - this.z, 1);
    } else {
      this.dashStamina = Math.min(1, this.dashStamina + dt * dashRegen);
    }

    const mag = Math.hypot(input.mx, input.my);
    let tx = mag > 0.01 ? (input.mx / mag) * maxSpeed : 0;
    let ty = mag > 0.01 ? (input.my / mag) * maxSpeed : 0;
    if (this.dashTimer > 0 && mag < 0.01) tx = this.facing * maxSpeed;

    const accel = 1 - Math.exp(-dt * 17);
    this.vx += (tx - this.vx) * accel; this.vy += (ty - this.vy) * accel;
    if (Math.abs(this.vx) > 12) this.facing = this.vx >= 0 ? 1 : -1;

    if (this.z > 0 || this.vz > 0) {
      this.vz -= (input.jumpHeld && this.vz < 0 ? 740 : 1280) * dt;
      this.z += this.vz * dt;
      if (this.z <= 0) {
        this.z = 0; this.vz = 0; this.airFlapsLeft = mods?.doubleJump ? 1 : 0;
        if (this.jumpBufferTimer > 0) this.triggerJump(sfx, mods, spawnFeathers);
      }
    }

    let finalX = Math.max(54, Math.min(stage.length - 40, this.x + this.vx * dt));
    let finalY = Math.max(176, Math.min(WORLD_HEIGHT - 102, this.y + this.vy * dt));
    for (const ob of stage.obstacles) {
      if (this.z > 32 && (ob.kind === 'fence' || ob.kind === 'pumpkin-cart')) continue;
      const hw = ob.w * 0.5 + this.radius, hh = ob.h * 0.5 + this.radius;
      const dx = finalX - ob.x, dy = finalY - ob.y;
      if (Math.abs(dx) < hw && Math.abs(dy) < hh) {
        if (hw - Math.abs(dx) < hh - Math.abs(dy)) finalX += dx >= 0 ? hw - Math.abs(dx) : -(hw - Math.abs(dx));
        else finalY += dy >= 0 ? hh - Math.abs(dy) : -(hh - Math.abs(dy));
      }
    }
    this.x = finalX; this.y = finalY;
    this.runCycle += dt * (Math.hypot(this.vx, this.vy) * 0.055);
    this.wingFlap = this.z > 2 ? 1.0 : Math.max(0, this.wingFlap - dt * 4);
  }
}
