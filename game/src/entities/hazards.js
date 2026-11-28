// Roaring Thanksgiving Ovens (cyclic heat-blast zones), sweeping/spinning/thrown Carving Knives,
// Corn & Cranberry pickups, fluttering feather/ember/confetti particles, and comic floating score popups.

export class HazardManager {
  constructor() {
    this.ovens = [];
    this.knives = [];
    this.pickups = [];
    this.particles = [];
    this.floatingTexts = [];
    this.nearMissCooldown = 0;
  }

  loadStage(stage) {
    this.ovens = stage.ovens.map((o) => ({
      ...o,
      blastState: 'idle', // idle | warn | fire
      blastIntensity: 0,
    }));
    this.knives = stage.knives.map((k) => ({
      ...k,
      cx: k.x,
      cy: k.y,
      rot: 0,
    }));
    this.pickups = stage.pickups.map((p) => ({
      ...p,
      collected: false,
    }));
    this.particles = [];
    this.floatingTexts = [];
    this.nearMissCooldown = 0;
  }

  spawnPopup(x, y, text, color = '#ffe56b') {
    this.floatingTexts.push({
      x,
      y,
      text,
      color,
      age: 0,
      maxAge: 1.25,
    });
  }

  spawnFeathers(x, y, count = 8) {
    const palette = ['#d45722', '#ffbe3d', '#8c3b19', '#f7e6c4', '#c92a2a'];
    for (let i = 0; i < count; i++) {
      const ang = (i / Math.max(1, count)) * Math.PI * 2 + Math.random() * 0.6;
      const spd = 65 + Math.random() * 185;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 65,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 9,
        size: 6 + Math.random() * 7,
        color: palette[i % palette.length],
        kind: 'feather',
        age: 0,
        maxAge: 0.78 + Math.random() * 0.45,
      });
    }
  }

  spawnDeterministicFeathers(x, y, count = 14) {
    const palette = ['#d45722', '#ffbe3d', '#8c3b19', '#f7e6c4', '#c92a2a'];
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + 0.35;
      const dist = 16 + (i % 5) * 14;
      this.particles.push({
        x: x + Math.cos(ang) * dist,
        y: y + Math.sin(ang) * dist * 0.7,
        vx: 0,
        vy: 0,
        rot: i * 0.85,
        vrot: 0,
        size: 7 + (i % 4) * 2,
        color: palette[i % palette.length],
        kind: 'feather',
        age: 0.12,
        maxAge: 1.2,
      });
    }
  }

  spawnEmber(x, y, dirY) {
    this.particles.push({
      x: x + (Math.random() - 0.5) * 62,
      y,
      vx: (Math.random() - 0.5) * 45,
      vy: dirY * (145 + Math.random() * 140),
      rot: 0,
      vrot: 0,
      size: 3.2 + Math.random() * 4,
      color: Math.random() > 0.4 ? '#ffbe3d' : '#ff4d24',
      kind: 'ember',
      age: 0,
      maxAge: 0.58 + Math.random() * 0.3,
    });
  }

  spawnDeterministicEmbers(x, y, dirY, count = 14) {
    for (let i = 0; i < count; i++) {
      const spreadX = ((i * 37) % 72) - 36;
      this.particles.push({
        x: x + spreadX,
        y: y + dirY * (18 + i * 13),
        vx: 0,
        vy: 0,
        rot: 0,
        vrot: 0,
        size: 3.5 + (i % 3) * 1.4,
        color: i % 2 === 0 ? '#ffbe3d' : '#ff4d24',
        kind: 'ember',
        age: 0.1,
        maxAge: 0.9,
      });
    }
  }

  spawnCelebration(x, y, count = 26) {
    const palette = ['#52e087', '#ffbe3d', '#ff6b4a', '#fff6dc', '#72d4ff'];
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + 0.2;
      const dist = 28 + (i % 5) * 20;
      this.particles.push({
        x: x + Math.cos(ang) * dist,
        y: y + Math.sin(ang) * dist * 0.74,
        vx: Math.cos(ang) * 95,
        vy: Math.sin(ang) * 75 - 50,
        rot: i * 0.65,
        vrot: 4.5,
        size: 6.5 + (i % 3) * 2.5,
        color: palette[i % palette.length],
        kind: 'confetti',
        age: 0.08,
        maxAge: 1.4,
      });
    }
  }

  update(dt, time, turkey, sfx, callbacks) {
    if (this.nearMissCooldown > 0) this.nearMissCooldown = Math.max(0, this.nearMissCooldown - dt);

    // 1. Update Roaring Ovens (cyclic idle -> preheat warning -> 425F/450F flame jet)
    for (const oven of this.ovens) {
      const t = ((time + oven.phase) % oven.cycle) / oven.cycle;
      if (t < 0.44) {
        oven.blastState = 'idle';
        oven.blastIntensity = 0;
      } else if (t < 0.64) {
        oven.blastState = 'warn';
        oven.blastIntensity = (t - 0.44) / 0.2;
      } else {
        oven.blastState = 'fire';
        oven.blastIntensity = 1.0;
        if (Math.random() < 0.44) {
          this.spawnEmber(oven.x, oven.y + (oven.dir === 'down' ? 32 : -32), oven.dir === 'down' ? 1 : -1);
        }
      }

      if (oven.blastState === 'fire' && !turkey.hiddenIn) {
        const inX = Math.abs(turkey.x - oven.x) < 48;
        const inY = oven.dir === 'down'
          ? (turkey.y > oven.y + 18 && turkey.y < oven.y + 245)
          : (turkey.y < oven.y - 18 && turkey.y > oven.y - 245);
        if (inX && inY) {
          if (turkey.takeHit('SCORCHED BY THE 450°F ROASTING OVEN', sfx, (x, y, c) => this.spawnFeathers(x, y, c))) {
            callbacks.onHit?.('ROASTING OVEN');
          }
        }
      }
    }

    // 2. Update Sweeping, Spinning & Thrown Carving Knives
    for (const k of this.knives) {
      if (k.mode === 'sweep') {
        k.cx = k.x;
        k.cy = k.y + Math.sin(time * k.speed + k.phase) * k.ampY;
        const velY = Math.cos(time * k.speed + k.phase);
        k.rot = velY * 0.45 + (velY >= 0 ? Math.PI * 0.5 : -Math.PI * 0.5);
      } else if (k.mode === 'spin') {
        const ang = time * k.speed + k.phase;
        k.cx = k.x + Math.cos(ang) * k.radius;
        k.cy = k.y + Math.sin(ang) * k.radius;
        k.rot = ang + Math.PI * 0.5;
      } else if (k.mode === 'throw') {
        const prog = ((time * k.speed * 0.45 + k.phase) % 1);
        k.cx = k.x + (1 - prog) * k.spanX - k.spanX * 0.5;
        k.cy = k.y + Math.sin(prog * Math.PI * 2) * 88;
        k.rot = time * 11;
      }

      const dist = Math.hypot(turkey.x - k.cx, turkey.y - k.cy);
      // Jumping > 28px or feather-dashing clears the carving knife cleanly and awards a CLOSE SHAVE bonus
      if (!turkey.hiddenIn && dist < 38) {
        if (turkey.z < 28 && turkey.dashTimer <= 0) {
          if (turkey.takeHit('CLIPPED BY A FLYING CARVING KNIFE', sfx, (x, y, c) => this.spawnFeathers(x, y, c))) {
            callbacks.onHit?.('CARVING KNIFE');
          }
        } else if (this.nearMissCooldown <= 0) {
          this.nearMissCooldown = 0.65;
          if (sfx) sfx.playNearMiss();
          callbacks.onNearMiss?.(k.cx, k.cy);
        }
      }
    }

    // 3. Collect Corn Cobs (+150 pts) & Golden Cranberries (+300 pts + Speed Boost)
    for (const p of this.pickups) {
      if (p.collected) continue;
      if (Math.hypot(turkey.x - p.x, turkey.y - p.y) < 40) {
        p.collected = true;
        if (p.kind === 'cranberry') {
          turkey.speedBoostTimer = 3.2;
          turkey.dashStamina = 1.0;
          turkey.emote = 'CRANBERRY ZOOM!';
          turkey.emoteTimer = 1.0;
        }
        if (sfx) sfx.playPickup(p.kind === 'cranberry');
        callbacks.onPickup?.(p);
      }
    }

    // 4. Particles & Floating Comic Popups
    for (const pt of this.particles) {
      pt.age += dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      if (pt.kind === 'feather') {
        pt.vy += 120 * dt;
        pt.vx *= Math.exp(-dt * 2.5);
        pt.rot += pt.vrot * dt;
      }
    }
    this.particles = this.particles.filter((p) => p.age < p.maxAge);

    for (const ft of this.floatingTexts) {
      ft.age += dt;
      ft.y -= 44 * dt;
    }
    this.floatingTexts = this.floatingTexts.filter((f) => f.age < f.maxAge);
  }
}
