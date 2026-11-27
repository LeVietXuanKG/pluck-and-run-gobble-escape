// Pluck & Run: The Great Gobble Escape — main loop, stage progression, input controls, and shot hooks.

import { STAGES, WORLD_HEIGHT } from './levels/stages.js';
import { TurkeyPlayer } from './entities/turkey.js';
import { FarmerAI } from './entities/farmer.js';
import { HazardManager } from './entities/hazards.js';
import { AutumnSceneRenderer } from './render/art-scene.js';
import { drawFarmerVisionCone, drawTurkey, drawFarmer, drawCarvingKnife, drawParticles } from './render/characters.js';
import { drawKitchenAtmosphere, drawFarmyardAtmosphere, drawBarnAtmosphere } from './render/lighting.js';
import { ScoreHud } from './hud/score-hud.js';
import { BarnyardSfx } from './audio/barnyard-sfx.js';

class GobbleEscapeGame {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.titleOverlay = document.getElementById('title-overlay');
    this.endOverlay = document.getElementById('end-overlay');
    this.stageSelectorEl = document.getElementById('stage-selector');
    this.bestScoreEl = document.getElementById('best-score-badge');
    this.btnMute = document.getElementById('btn-mute');

    this.scene = new AutumnSceneRenderer();
    this.hud = new ScoreHud();
    this.sfx = new BarnyardSfx();
    this.turkey = new TurkeyPlayer();
    this.hazards = new HazardManager();
    this.farmers = [];

    this.stageIdx = 0;
    this.stage = STAGES[0];
    this.score = 0;
    this.combo = 1;
    this.cornCollected = 0;
    this.nearMisses = 0;
    this.stageTime = 0;
    this.simTime = 0;
    this.camX = 0;
    this.shakeTimer = 0;
    this.toastText = '';
    this.toastKind = '';
    this.toastTimer = 0;
    this.mode = 'TITLE'; // TITLE | PLAY | END
    this.endOutcome = null;
    this.shotFrozen = false;
    this.keys = new Set();
    this.bestScore = Number(localStorage.getItem('pluck_run_best') || '0');

    this.renderStageButtons();
    this.bindInputs();
    this.handleResize();

    const params = new URLSearchParams(window.location.search);
    const shot = params.get('shot');
    if (shot) {
      this.applyDeterministicShot(shot);
    } else {
      this.loadStage(0, false);
      this.showTitle();
    }

    this.lastTs = performance.now();
    requestAnimationFrame((ts) => this.loop(ts));
  }

  renderStageButtons() {
    this.bestScoreEl.textContent = `BEST SCORE: ${this.bestScore.toLocaleString('en-US')}`;
    this.stageSelectorEl.innerHTML = '';
    STAGES.forEach((s, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `stage-btn${idx === this.stageIdx ? ' selected' : ''}`;
      btn.innerHTML = `
        <div class="s-num">${s.code} · ${s.distanceMeters}m</div>
        <h3>${s.name}</h3>
        <p>${s.description}</p>
      `;
      btn.addEventListener('click', () => {
        this.stageIdx = idx;
        this.renderStageButtons();
        this.loadStage(idx, false);
      });
      this.stageSelectorEl.appendChild(btn);
    });
  }

  bindInputs() {
    window.addEventListener('resize', () => this.handleResize());

    window.addEventListener('keydown', (e) => {
      this.sfx.unlock();
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      this.keys.add(e.code);
      if (e.repeat) return;

      if (e.code === 'Escape') {
        if (this.mode === 'PLAY') this.showTitle();
        else if (this.mode === 'TITLE') this.startStage(this.stageIdx);
        return;
      }
      if (e.code === 'KeyR' && this.mode !== 'TITLE') {
        this.startStage(this.stageIdx);
        return;
      }
      if (this.mode !== 'PLAY') return;

      if (e.code === 'Space') {
        this.turkey.triggerJump(this.sfx);
      } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        this.turkey.triggerDash(this.sfx, (x, y, c) => this.hazards.spawnFeathers(x, y, c));
      } else if (e.code === 'KeyE' || e.code === 'KeyC') {
        this.turkey.toggleHide(this.stage.hidingSpots, this.sfx);
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    this.canvas.addEventListener('mousedown', (e) => {
      if (this.mode !== 'PLAY') return;
      this.sfx.unlock();
      if (e.button === 0) {
        this.turkey.triggerDash(this.sfx, (x, y, c) => this.hazards.spawnFeathers(x, y, c));
      } else if (e.button === 2) {
        this.turkey.triggerJump(this.sfx);
      }
    });
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

    document.getElementById('btn-play').addEventListener('click', () => {
      this.sfx.unlock();
      this.startStage(this.stageIdx);
    });
    document.getElementById('btn-menu').addEventListener('click', () => this.showTitle());
    document.getElementById('btn-restart').addEventListener('click', () => this.startStage(this.stageIdx));
    document.getElementById('btn-next-stage').addEventListener('click', () => {
      const next = this.endOutcome === 'escaped' ? (this.stageIdx + 1) % STAGES.length : this.stageIdx;
      this.stageIdx = next;
      this.renderStageButtons();
      this.startStage(next);
    });
    this.btnMute.addEventListener('click', () => {
      this.sfx.unlock();
      const on = this.sfx.toggle();
      this.btnMute.textContent = on ? 'SFX' : 'MUTE';
    });
  }

  handleResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.max(1, Math.floor(w * dpr));
    this.canvas.height = Math.max(1, Math.floor(h * dpr));
    this.viewW = w;
    this.viewH = h;
    this.dpr = dpr;
  }

  loadStage(index, resetScore = false) {
    this.stageIdx = index;
    this.stage = STAGES[index];
    this.turkey.reset(this.stage.spawn.x, this.stage.spawn.y);
    this.hazards.loadStage(this.stage);
    this.farmers = this.stage.farmers.map(
      (spec) => new FarmerAI(spec, this.stage.farmerSpeed, this.stage.farmerVision),
    );
    if (resetScore) {
      this.score = 0;
      this.combo = 1;
      this.cornCollected = 0;
      this.nearMisses = 0;
    }
    this.stageTime = 0;
    this.camX = 0;
    this.shakeTimer = 0;
  }

  showTitle() {
    this.mode = 'TITLE';
    this.shotFrozen = false;
    this.titleOverlay.classList.remove('hidden');
    this.endOverlay.classList.add('hidden');
    this.renderStageButtons();
  }

  startStage(index) {
    this.loadStage(index, index === 0 || this.endOutcome === 'caught');
    this.mode = 'PLAY';
    this.shotFrozen = false;
    this.endOutcome = null;
    this.titleOverlay.classList.add('hidden');
    this.endOverlay.classList.add('hidden');
  }

  showToast(text, kind = 'warn', duration = 1.6) {
    this.toastText = text;
    this.toastKind = kind;
    this.toastTimer = duration;
  }

  finishRun(outcome, reason = '') {
    this.mode = 'END';
    this.endOutcome = outcome;
    if (outcome === 'escaped') {
      this.score += 1000 + this.turkey.lives * 300;
      for (const f of this.farmers) f.defeated = true;
      this.hazards.spawnCelebration(this.turkey.x, this.turkey.y - this.turkey.z, 26);
      this.sfx.playVictory();
    }
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      try {
        localStorage.setItem('pluck_run_best', String(this.bestScore));
      } catch {}
    }

    const escaped = outcome === 'escaped';
    const rank = !escaped ? 'F' : this.turkey.lives === 3 && this.score >= 3000 ? 'S' : this.turkey.lives >= 2 ? 'A' : 'B';

    document.getElementById('end-kicker').textContent = escaped
      ? `${this.stage.code} CLEARED · FREEDOM ACHIEVED`
      : `${this.stage.code} · THANKSGIVING DINNER ALERT`;
    document.getElementById('end-title').textContent = escaped
      ? (this.stageIdx === STAGES.length - 1 ? 'ESCAPED TO THE PINE WOODS!' : `ESCAPED ${this.stage.name.toUpperCase()}!`)
      : 'CAUGHT FOR DINNER!';

    const seal = document.getElementById('end-rank');
    seal.textContent = rank;
    seal.classList.toggle('caught', !escaped);

    const flavor = document.getElementById('end-flavor');
    flavor.classList.toggle('caught', !escaped);
    flavor.textContent = escaped
      ? `Barnaby vaulted clear past Farmer Jed, roaring 425°F ovens, and spinning carving knives to reach the ${this.stage.exitLabel}!`
      : `${reason || 'Farmer Jed cornered Barnaby before the exit!'}. Use [E] to hide in haystacks or crates, [SPACE] to leap over knives, and [SHIFT] to feather-dash past danger.`;

    const distFrac = escaped
      ? 1
      : Math.min(1, (this.turkey.x - this.stage.spawn.x) / (this.stage.length - this.stage.spawn.x - 50));
    const meters = Math.round(distFrac * this.stage.distanceMeters);
    const stats = [
      { k: 'FINAL SCORE', v: this.score.toLocaleString('en-US'), cls: 'gold' },
      { k: 'DISTANCE', v: `${meters} / ${this.stage.distanceMeters}m`, cls: escaped ? 'good' : 'bad' },
      { k: 'LIVES LEFT', v: `${this.turkey.lives} / ${this.turkey.maxLives}`, cls: this.turkey.lives > 0 ? 'good' : 'bad' },
      { k: 'CORN & BERRIES', v: String(this.cornCollected), cls: 'gold' },
      { k: 'KNIFE DODGES', v: String(this.nearMisses), cls: 'good' },
      { k: 'ESCAPE TIME', v: `${this.stageTime.toFixed(1)}s`, cls: '' },
    ];
    document.getElementById('end-stats').innerHTML = stats
      .map((s) => `<div class="stat-tile"><div class="k">${s.k}</div><div class="v ${s.cls}">${s.v}</div></div>`)
      .join('');

    const nextBtn = document.getElementById('btn-next-stage');
    nextBtn.textContent = escaped
      ? (this.stageIdx < STAGES.length - 1 ? 'NEXT STAGE >>' : 'PLAY FROM STAGE 1')
      : 'TRY AGAIN';

    this.endOverlay.classList.remove('hidden');
  }

  // Deterministic live-rendered scenes for real Chrome screenshot capture
  applyDeterministicShot(shot) {
    this.shotFrozen = true;
    this.titleOverlay.classList.add('hidden');
    this.endOverlay.classList.add('hidden');

    if (shot === 'kitchen') {
      // Peak Stage 3 Thanksgiving Kitchen action: Barnaby mid-jump/dash over flying carving knife,
      // roaring 425F oven blasting flames, angry Farmer Jed chasing with red vision cone, Freedom Window visible!
      this.loadStage(2, false);
      this.mode = 'PLAY';
      this.score = 4820;
      this.combo = 4;
      this.cornCollected = 18;
      this.nearMisses = 7;
      this.simTime = 1.95; // Triggers oven fire blast!
      this.turkey.x = 2965;
      this.turkey.y = 355;
      this.turkey.z = 42;
      this.turkey.facing = 1;
      this.turkey.dashTimer = 0.16;
      this.turkey.dashStamina = 0.72;
      this.turkey.emote = 'GOBBLE!!';
      this.turkey.emoteTimer = 1.0;

      const f = this.farmers[2];
      f.x = 2665;
      f.y = 368;
      f.angle = -0.05;
      f.state = 'CHASE';
      f.shout = 'CATCH THAT BIRD!';

      // Position nearby carving knives & roaring oven clearly in frame
      this.hazards.ovens[3].blastState = 'fire';
      this.hazards.ovens[4].blastState = 'fire';
      this.hazards.knives[4].cx = 2815;
      this.hazards.knives[4].cy = 340;
      this.hazards.knives[4].rot = 0.4;
      this.hazards.knives[5].cx = 3130;
      this.hazards.knives[5].cy = 395;
      this.hazards.knives[5].rot = -0.5;
      this.hazards.spawnFeathers(2895, 345, 14);
      for (let i = 0; i < 14; i++) this.hazards.spawnEmber(2860, 560 - i * 11, -1);
      this.camX = Math.max(0, this.stage.length - 1280);
    } else if (shot === 'title') {
      this.loadStage(0, false);
      this.bestScore = 6450;
      this.simTime = 3.2;
      this.turkey.x = 120;
      this.turkey.y = 370;
      this.turkey.z = 24;
      this.turkey.emote = 'GOBBLE!';
      this.turkey.emoteTimer = 1.0;
      this.farmers[0].x = 1140;
      this.farmers[0].y = 370;
      this.farmers[0].angle = Math.PI;
      this.farmers[0].state = 'CHASE';
      this.farmers[0].shout = 'COME BACK!';
      this.showTitle();
      this.shotFrozen = true;
    } else if (shot === 'farmyard') {
      this.loadStage(0, false);
      this.mode = 'PLAY';
      this.score = 1650;
      this.combo = 2;
      this.simTime = 2.4;
      this.turkey.x = 1140;
      this.turkey.y = 249;
      this.turkey.hiddenIn = this.stage.hidingSpots[2]; // Peeking out of haystack!
      this.turkey.dashStamina = 0.92;
      const f = this.farmers[0];
      f.x = 1020;
      f.y = 345;
      f.angle = -0.35;
      f.state = 'SEARCH';
      f.shout = 'WHERE DID HE GO?';
      this.farmers[1].x = 1865;
      this.farmers[1].y = 430;
      this.hazards.knives[1].cx = 1280;
      this.hazards.knives[1].cy = 365;
      this.hazards.knives[1].rot = 0.65;
      this.hazards.ovens[0].blastState = 'fire';
      this.camX = 600;
    } else if (shot === 'escaped') {
      this.loadStage(2, false);
      this.score = 5240;
      this.combo = 5;
      this.cornCollected = 24;
      this.nearMisses = 9;
      this.stageTime = 41.8;
      this.simTime = 41.8;
      this.turkey.x = 3305;
      this.turkey.y = 415;
      this.turkey.z = 44;
      this.turkey.facing = 1;
      this.turkey.emote = 'FREE AT LAST!';
      this.turkey.emoteTimer = 2.0;
      this.farmers[2].x = 3075;
      this.farmers[2].y = 408;
      this.farmers[2].state = 'CHASE';
      this.farmers[2].defeated = true;
      this.farmers[2].shout = 'NOOO! MY DINNER!';
      this.farmers[2].angle = -0.04;
      this.hazards.ovens[4].blastState = 'fire';
      this.hazards.knives[5].cx = 3212;
      this.hazards.knives[5].cy = 486;
      this.hazards.knives[5].rot = -0.45;
      this.hazards.spawnFeathers(3245, 392, 16);
      this.camX = Math.max(0, this.stage.length - 1280);
      this.finishRun('escaped');
      this.shotFrozen = true;
    }
  }

  sampleMoveInput() {
    let mx = 0;
    let my = 0;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) mx -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) mx += 1;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) my -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) my += 1;
    return {
      mx,
      my,
      jumpHeld: this.keys.has('Space'),
      escapeHide: this.keys.has('ShiftLeft') || this.keys.has('ShiftRight'),
    };
  }

  loop(ts) {
    const dt = Math.min(0.05, Math.max(0.001, (ts - this.lastTs) * 0.001));
    this.lastTs = ts;

    if (!this.shotFrozen) {
      this.simTime += dt;
      this.scene.updateLeaves(dt);
    }

    if (this.mode === 'PLAY' && !this.shotFrozen) {
      this.stageTime += dt;
      if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      if (this.toastTimer > 0) {
        this.toastTimer = Math.max(0, this.toastTimer - dt);
        if (this.toastTimer === 0) this.toastText = '';
      }

      const input = this.sampleMoveInput();
      this.turkey.update(dt, input, this.stage, (x, y, c) => this.hazards.spawnFeathers(x, y, c));

      for (const farmer of this.farmers) {
        const caught = farmer.update(dt, this.turkey, this.stage, this.sfx);
        if (caught) {
          const tookHit = this.turkey.takeHit('CAUGHT BY FARMER JED', this.sfx, (x, y, c) => this.hazards.spawnFeathers(x, y, c));
          if (tookHit) {
            this.combo = 1;
            this.shakeTimer = 0.32;
            this.showToast('FARMER JED GRABBED A FEATHER! RUN!', 'danger', 1.4);
          }
        }
      }

      this.hazards.update(dt, this.simTime, this.turkey, this.sfx, {
        onHit: (src) => {
          this.combo = 1;
          this.shakeTimer = 0.35;
          this.showToast(`OUCH! HIT BY ${src}!`, 'danger', 1.4);
        },
        onNearMiss: () => {
          this.nearMisses++;
          this.combo = Math.min(8, this.combo + 1);
          this.score += 120 * this.combo;
          this.showToast(`CLOSE DODGE! +${120 * this.combo}`, 'stealth', 1.1);
        },
        onPickup: (p) => {
          this.cornCollected++;
          this.combo = Math.min(8, this.combo + 1);
          const pts = (p.kind === 'cranberry' ? 300 : 150) * this.combo;
          this.score += pts;
        },
      });

      // Check win / loss
      if (this.turkey.lives <= 0) {
        this.finishRun('caught', this.turkey.lastHitReason);
      } else if (this.turkey.x >= this.stage.length - 68) {
        this.finishRun('escaped');
      }

      // Smooth forward-biased camera
      const targetCam = Math.max(0, Math.min(this.stage.length - this.viewW + 40, this.turkey.x - this.viewW * 0.34));
      this.camX += (targetCam - this.camX) * Math.min(1, dt * 7.5);
    }

    this.renderFrame();
    this.hud.update({
      stage: this.stage,
      turkey: this.turkey,
      farmers: this.farmers,
      score: this.score,
      combo: this.combo,
      bannerText: this.toastText,
      bannerKind: this.toastKind,
      mode: this.mode,
      endOutcome: this.endOutcome,
    });

    requestAnimationFrame((nextTs) => this.loop(nextTs));
  }

  renderFrame() {
    const ctx = this.ctx;
    const scaleY = this.viewH / WORLD_HEIGHT;
    const worldViewW = this.viewW / scaleY;

    ctx.save();
    ctx.setTransform(this.dpr * scaleY, 0, 0, this.dpr * scaleY, 0, 0);

    const shakeX = this.shakeTimer > 0 ? (Math.random() - 0.5) * 14 : 0;
    const shakeY = this.shakeTimer > 0 ? (Math.random() - 0.5) * 14 : 0;
    ctx.translate(shakeX, shakeY);

    // 1. Stage Background
    this.scene.drawBackground(ctx, this.stage, this.camX, worldViewW, WORLD_HEIGHT, this.simTime);

    // 2. World-space Entities
    ctx.save();
    ctx.translate(-this.camX, 0);

    for (const farmer of this.farmers) {
      drawFarmerVisionCone(ctx, farmer);
    }
    this.scene.drawWorldProps(ctx, this.stage, this.hazards, this.turkey, this.simTime);

    // Depth-sort Barnaby and Farmers by Y for crisp 2.5D layering
    const actors = [
      { y: this.turkey.y, draw: () => drawTurkey(ctx, this.turkey, this.simTime) },
      ...this.farmers.map((f) => ({ y: f.y, draw: () => drawFarmer(ctx, f, this.simTime) })),
    ];
    actors.sort((a, b) => a.y - b.y);
    for (const a of actors) a.draw();

    for (const k of this.hazards.knives) {
      drawCarvingKnife(ctx, k, this.simTime);
    }
    drawParticles(ctx, this.hazards.particles);
    ctx.restore();

    // 3. Drifting autumn maple leaves in foreground (barnyard & title)
    if (this.stage.theme === 'farmyard' || this.mode === 'TITLE') {
      this.scene.drawFallingLeaves(ctx);
    }

    // 4. Atmospheric hearth firelight, golden-hour sunbeams, moonlit spill & vignette
    if (this.stage.theme === 'kitchen') {
      drawKitchenAtmosphere(ctx, this.stage, this.hazards.ovens, this.camX, worldViewW, WORLD_HEIGHT, this.simTime);
    } else if (this.stage.theme === 'barn') {
      drawBarnAtmosphere(ctx, this.stage, this.hazards.ovens, this.camX, worldViewW, WORLD_HEIGHT, this.simTime);
    } else {
      drawFarmyardAtmosphere(ctx, this.camX, worldViewW, WORLD_HEIGHT, this.simTime);
    }

    ctx.restore();
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.__gobbleEscape = new GobbleEscapeGame();
});
