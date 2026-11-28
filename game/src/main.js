// Pluck & Run: The Great Gobble Escape — main loop, 4-stage campaign, raycast stealth,
// Acorn Decoy Lures ([Q]), between-stage Escape Perks, procedural folk audio, and deterministic shot hooks.

import { STAGES, WORLD_HEIGHT } from './levels/stages.js';
import { TurkeyPlayer } from './entities/turkey.js';
import { FarmerAI } from './entities/farmer.js';
import { HazardManager } from './entities/hazards.js';
import { AcornLureSystem } from './systems/acorn-lure.js';
import { PerkRegistry, evaluateStageFeats, computeStarRating } from './systems/escape-perks.js';
import { AutumnSceneRenderer } from './render/art-scene.js';
import {
  drawFarmerVisionCone,
  drawTurkey,
  drawFarmer,
  drawCarvingKnife,
  drawParticles,
  drawFloatingPopups,
} from './render/characters.js';
import {
  drawKitchenAtmosphere,
  drawFarmyardAtmosphere,
  drawCornfieldAtmosphere,
  drawBarnAtmosphere,
} from './render/lighting.js';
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
    this.lures = new AcornLureSystem();
    this.perks = new PerkRegistry();
    this.farmers = [];

    this.stageIdx = 0;
    this.stage = STAGES[0];
    this.score = 0;
    this.combo = 1;
    this.cornCollected = 0;
    this.nearMisses = 0;
    this.luresUsed = 0;
    this.pendingPerkId = null;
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
    this.bestScoreEl.textContent = `BEST: ${this.bestScore.toLocaleString('en-US')}`;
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

      const mods = this.perks.computeModifiers();
      if (e.code === 'Space') {
        this.turkey.triggerJump(this.sfx, mods, (x, y, c) => this.hazards.spawnFeathers(x, y, c));
      } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        this.turkey.triggerDash(this.sfx, (x, y, c) => this.hazards.spawnFeathers(x, y, c));
      } else if (e.code === 'KeyE' || e.code === 'KeyC') {
        this.turkey.toggleHide(this.stage.hidingSpots, this.sfx);
      } else if (e.code === 'KeyQ') {
        if (this.lures.toss(this.turkey, this.stage, this.sfx)) {
          this.luresUsed += 1;
          this.showToast('ACORN DECOY TOSSED! LURING FARMER JED!', 'warn', 1.2);
        } else {
          this.showToast('NO ACORN LURES LEFT THIS STAGE', 'warn', 0.9);
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    this.canvas.addEventListener('mousedown', (e) => {
      if (this.mode !== 'PLAY') return;
      this.sfx.unlock();
      const mods = this.perks.computeModifiers();
      if (e.button === 0) {
        this.turkey.triggerDash(this.sfx, (x, y, c) => this.hazards.spawnFeathers(x, y, c));
      } else if (e.button === 2) {
        this.turkey.triggerJump(this.sfx, mods, (x, y, c) => this.hazards.spawnFeathers(x, y, c));
      }
    });
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

    document.getElementById('btn-play').addEventListener('click', () => {
      this.sfx.unlock();
      this.perks.reset();
      this.startStage(this.stageIdx);
    });
    document.getElementById('btn-menu').addEventListener('click', () => this.showTitle());
    document.getElementById('btn-restart').addEventListener('click', () => this.startStage(this.stageIdx));
    document.getElementById('btn-next-stage').addEventListener('click', () => {
      if (this.endOutcome === 'escaped' && this.pendingPerkId) {
        this.perks.addPerk(this.pendingPerkId);
        this.pendingPerkId = null;
      }
      const next = this.endOutcome === 'escaped' ? (this.stageIdx + 1) % STAGES.length : this.stageIdx;
      if (next === 0 && this.endOutcome === 'escaped') {
        this.perks.reset();
      }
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
    const mods = this.perks.computeModifiers();
    this.turkey.reset(this.stage.spawn.x, this.stage.spawn.y, mods);
    this.hazards.loadStage(this.stage);
    this.lures.reset(3 + mods.bonusAcorns);
    this.farmers = this.stage.farmers.map(
      (spec) => new FarmerAI(spec, this.stage.farmerSpeed, this.stage.farmerVision),
    );
    if (resetScore) {
      this.score = 0;
      this.combo = 1;
      this.cornCollected = 0;
      this.nearMisses = 0;
      this.luresUsed = 0;
    }
    this.stageTime = 0;
    this.camX = 0;
    this.shakeTimer = 0;
  }

  showTitle() {
    this.mode = 'TITLE';
    this.shotFrozen = false;
    this.sfx.setChaseIntensity(false);
    document.getElementById('game-root').classList.add('mode-title');
    this.titleOverlay.classList.remove('hidden');
    this.endOverlay.classList.add('hidden');
    this.renderStageButtons();
  }

  startStage(index) {
    this.loadStage(index, index === 0 || this.endOutcome === 'caught');
    this.mode = 'PLAY';
    this.shotFrozen = false;
    this.endOutcome = null;
    this.pendingPerkId = null;
    document.getElementById('game-root').classList.remove('mode-title');
    this.titleOverlay.classList.add('hidden');
    this.endOverlay.classList.add('hidden');
  }

  showToast(text, kind = 'warn', duration = 1.5) {
    this.toastText = text;
    this.toastKind = kind;
    this.toastTimer = duration;
  }

  finishRun(outcome, reason = '') {
    this.mode = 'END';
    this.endOutcome = outcome;
    this.sfx.setChaseIntensity(false);

    if (outcome === 'escaped') {
      this.score += 1000 + this.turkey.lives * 300;
      for (const f of this.farmers) f.defeated = true;
      this.hazards.spawnCelebration(this.turkey.x, this.turkey.y - this.turkey.z, 28);
      this.sfx.playVictory();
    }
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      try {
        localStorage.setItem('pluck_run_best', String(this.bestScore));
      } catch {}
    }

    const escaped = outcome === 'escaped';
    const stars = computeStarRating({
      escaped,
      lives: this.turkey.lives,
      maxLives: this.turkey.maxLives,
      score: this.score,
    });
    const rank = !escaped ? 'F' : stars === 3 ? 'S' : stars === 2 ? 'A' : 'B';

    document.getElementById('end-kicker').textContent = escaped
      ? `${this.stage.code} CLEARED · FREEDOM ACHIEVED`
      : `${this.stage.code} · THANKSGIVING DINNER ALERT`;
    document.getElementById('end-title').textContent = escaped
      ? (this.stageIdx === STAGES.length - 1 ? 'ESCAPED TO THE PINE WOODS!' : `ESCAPED ${this.stage.name.toUpperCase()}!`)
      : 'CAUGHT FOR DINNER!';

    document.getElementById('end-stars').innerHTML = [1, 2, 3]
      .map((n) => `<span class="${n <= stars ? 'star-on' : 'star-off'}">&#9733;</span>`)
      .join('');

    const seal = document.getElementById('end-rank');
    seal.textContent = rank;
    seal.classList.toggle('caught', !escaped);

    const flavor = document.getElementById('end-flavor');
    flavor.classList.toggle('caught', !escaped);
    flavor.textContent = escaped
      ? `Barnaby outwitted ${this.stage.theme === 'kitchen' ? 'Chef Jed' : 'Farmer Jed'} with stealth, acorn decoys, and airborne close shaves to reach the ${this.stage.exitLabel}!`
      : `${reason || 'Farmer Jed cornered Barnaby before the exit!'}. Use [E] to hide, [Q] to toss an Acorn Decoy, [SPACE] to vault knives, and [SHIFT] to feather-dash.`;

    const distFrac = escaped
      ? 1
      : Math.min(1, (this.turkey.x - this.stage.spawn.x) / (this.stage.length - this.stage.spawn.x - 50));
    const meters = Math.round(distFrac * this.stage.distanceMeters);
    const stats = [
      { k: 'FINAL SCORE', v: this.score.toLocaleString('en-US'), cls: 'gold' },
      { k: 'DISTANCE', v: `${meters} / ${this.stage.distanceMeters}m`, cls: escaped ? 'good' : 'bad' },
      { k: 'LIVES LEFT', v: `${this.turkey.lives} / ${this.turkey.maxLives}`, cls: this.turkey.lives > 0 ? 'good' : 'bad' },
      { k: 'CORN & BERRIES', v: String(this.cornCollected), cls: 'gold' },
      { k: 'CLOSE SHAVES', v: String(this.nearMisses), cls: 'good' },
      { k: 'ESCAPE TIME', v: `${this.stageTime.toFixed(1)}s`, cls: '' },
    ];
    document.getElementById('end-stats').innerHTML = stats
      .map((s) => `<div class="stat-tile"><div class="k">${s.k}</div><div class="v ${s.cls}">${s.v}</div></div>`)
      .join('');

    const feats = evaluateStageFeats({
      escaped,
      lives: this.turkey.lives,
      maxLives: this.turkey.maxLives,
      nearMisses: this.nearMisses,
      luresUsed: this.luresUsed,
      cornCollected: this.cornCollected,
      stageTime: this.stageTime,
    });
    document.getElementById('end-feats').innerHTML = feats
      .map((ft) => `<span class="feat-pill ${ft.tone}">&#9733; ${ft.label}</span>`)
      .join('');

    // Between-stage Escape Perk selector on Stages 1-3 clear
    const pickerEl = document.getElementById('perk-picker');
    const cardsEl = document.getElementById('perk-cards');
    const activeLineEl = document.getElementById('active-perks-line');
    if (escaped && this.stageIdx < STAGES.length - 1) {
      const choices = this.perks.pickOfferChoices(this.stageIdx);
      this.pendingPerkId = choices[0]?.id || null;
      cardsEl.innerHTML = '';
      for (const perk of choices) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `perk-btn${perk.id === this.pendingPerkId ? ' chosen' : ''}`;
        b.innerHTML = `
          <div class="p-tag">${perk.tag}</div>
          <div class="p-name">${perk.name}</div>
          <div class="p-desc">${perk.short}</div>
        `;
        b.addEventListener('click', () => {
          this.pendingPerkId = perk.id;
          this.sfx.playPerkSelect();
          cardsEl.querySelectorAll('.perk-btn').forEach((n) => n.classList.remove('chosen'));
          b.classList.add('chosen');
        });
        cardsEl.appendChild(b);
      }
      pickerEl.classList.remove('hidden');
    } else {
      pickerEl.classList.add('hidden');
    }

    const active = this.perks.getActivePerks();
    if (active.length > 0) {
      activeLineEl.textContent = `ACTIVE PERKS: ${active.map((p) => p.name.toUpperCase()).join(' · ')}`;
      activeLineEl.classList.remove('hidden');
    } else {
      activeLineEl.classList.add('hidden');
    }

    const nextBtn = document.getElementById('btn-next-stage');
    nextBtn.textContent = escaped
      ? (this.stageIdx < STAGES.length - 1 ? 'NEXT STAGE >>' : 'PLAY FROM STAGE 1')
      : 'TRY AGAIN';

    this.endOverlay.classList.remove('hidden');
  }

  // Deterministic live-rendered 1280x768 scenes for real Chrome screenshot capture
  applyDeterministicShot(shot) {
    this.shotFrozen = true;
    this.titleOverlay.classList.add('hidden');
    this.endOverlay.classList.add('hidden');

    if (shot === 'kitchen') {
      // COVER SHOT: Stage 4 Thanksgiving Kitchen peak chase!
      // Chef Jed in white toque with raycast-occluded red sight cone wrapping behind butcher counter,
      // roaring 450F & 425F ovens with ZERO HUD overlap, THANKSGIVING MENU chalkboard on upper wall,
      // Barnaby mid-vault over a sweeping carving knife with +480 CLOSE SHAVE! popup & Freedom Window ahead!
      document.getElementById('game-root').classList.remove('mode-title');
      this.perks.reset();
      this.perks.addPerk('greased-feathers');
      this.loadStage(3, false);
      this.mode = 'PLAY';
      this.score = 5480;
      this.combo = 4;
      this.cornCollected = 18;
      this.nearMisses = 7;
      this.lures.acornsLeft = 2;
      this.simTime = 1.95;

      this.turkey.x = 3075;
      this.turkey.y = 356;
      this.turkey.z = 54;
      this.turkey.facing = 1;
      this.turkey.dashTimer = 0.16;
      this.turkey.dashStamina = 0.76;
      this.turkey.emote = 'GOBBLE!!';
      this.turkey.emoteTimer = 1.0;

      const chef = this.farmers[2];
      chef.x = 2665;
      chef.y = 342;
      chef.angle = -0.09;
      chef.state = 'CHASE';
      chef.shout = 'INTO THE OVEN!';

      this.hazards.ovens[3].blastState = 'fire';
      this.hazards.ovens[4].blastState = 'fire';
      this.hazards.knives[4].cx = 2995;
      this.hazards.knives[4].cy = 398;
      this.hazards.knives[4].rot = 0.38;
      this.hazards.knives[5].cx = 3305;
      this.hazards.knives[5].cy = 452;
      this.hazards.knives[5].rot = -0.52;
      this.hazards.spawnDeterministicFeathers(2990, 354, 12);
      this.hazards.spawnDeterministicEmbers(2930, 595, -1, 12);
      this.hazards.spawnDeterministicEmbers(3220, 198, 1, 12);
      this.hazards.spawnPopup(2960, 344, '+480 CLOSE SHAVE!', '#52e087');
      this.camX = Math.max(0, this.stage.length - 1280);
    } else if (shot === 'title') {
      // Unobstructed sunlit storybook Title Banner + open center Barnaby vs Farmer Jed standoff + 4-stage deck
      this.perks.reset();
      this.loadStage(0, false);
      this.bestScore = 7840;
      this.simTime = 3.2;
      this.turkey.x = 405;
      this.turkey.y = 352;
      this.turkey.z = 38;
      this.turkey.facing = 1;
      this.turkey.dashTimer = 0.12;
      this.turkey.emote = 'GOBBLE!!';
      this.turkey.emoteTimer = 1.0;
      this.farmers[0].x = 855;
      this.farmers[0].y = 352;
      this.farmers[0].angle = Math.PI - 0.04;
      this.farmers[0].state = 'CHASE';
      this.farmers[0].shout = 'COME BACK!';
      this.hazards.spawnDeterministicFeathers(345, 355, 10);
      this.camX = 0;
      this.showTitle();
      this.shotFrozen = true;
    } else if (shot === 'farmyard') {
      // Stage 1 Stealth Showcase: Barnaby peeking from golden haystack, Acorn Decoy (*CLACK!*) luring
      // Farmer Jed whose raycast-occluded golden lantern cone casts a crisp shadow behind the wooden fence!
      document.getElementById('game-root').classList.remove('mode-title');
      this.perks.reset();
      this.loadStage(0, false);
      this.mode = 'PLAY';
      this.score = 1920;
      this.combo = 3;
      this.lures.acornsLeft = 2;
      this.simTime = 2.4;

      const spot = this.stage.hidingSpots[2];
      this.turkey.x = spot.x;
      this.turkey.y = spot.y + 4;
      this.turkey.hiddenIn = spot;
      this.turkey.dashStamina = 0.94;

      const f = this.farmers[0];
      f.x = 855;
      f.y = 422;
      f.angle = 0.15;
      f.state = 'INVESTIGATE';
      f.shout = 'WHAT WAS THAT?';

      // Keep off-screen patrolling farmer cleanly beyond viewport right edge
      this.farmers[1].x = 2420;
      this.farmers[1].y = 400;

      this.lures.placeDeterministicLure(1245, 495, 0.45);
      this.hazards.knives[1].cx = 1385;
      this.hazards.knives[1].cy = 355;
      this.hazards.knives[1].rot = 0.65;
      this.hazards.ovens[0].blastState = 'fire';
      this.hazards.spawnDeterministicEmbers(1520, 198, 1, 10);
      this.camX = 695;
    } else if (shot === 'escaped') {
      // Stage 4 Victory End Screen: S-Rank, 3 Gold Stars, Unlockable Feats, Active Perks on left;
      // Barnaby leaping into the moonlit Pine Woods + defeated Chef Jed's popping white toque on right!
      document.getElementById('game-root').classList.remove('mode-title');
      this.perks.reset();
      this.perks.addPerk('greased-feathers');
      this.perks.addPerk('double-flutter');
      this.loadStage(3, false);
      this.score = 5480;
      this.combo = 5;
      this.cornCollected = 24;
      this.nearMisses = 9;
      this.luresUsed = 2;
      this.stageTime = 39.4;
      this.simTime = 39.4;
      this.turkey.x = 3395;
      this.turkey.y = 420;
      this.turkey.z = 54;
      this.turkey.facing = 1;
      this.turkey.emote = 'FREE AT LAST!';
      this.turkey.emoteTimer = 2.0;

      // Mark kitchen pickups already collected on Barnaby's S-rank victory sprint
      for (const p of this.hazards.pickups) p.collected = true;

      const chef = this.farmers[2];
      chef.x = 3115;
      chef.y = 425;
      chef.state = 'CHASE';
      chef.defeated = true;
      chef.shout = 'NOOO! MY DINNER!';
      chef.angle = -0.05;

      this.hazards.ovens[4].blastState = 'fire';
      this.hazards.knives[5].cx = 3260;
      this.hazards.knives[5].cy = 505;
      this.hazards.knives[5].rot = -0.45;
      this.hazards.spawnDeterministicFeathers(3320, 405, 16);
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

      const mods = this.perks.computeModifiers();
      const input = this.sampleMoveInput();
      this.turkey.update(dt, input, this.stage, (x, y, c) => this.hazards.spawnFeathers(x, y, c), mods);

      this.lures.update(dt, this.farmers, this.sfx, (lx, ly) => {
        this.score += 100;
        this.hazards.spawnPopup(lx, ly - 32, '+100 DISTRACTED!', '#ffbe3d');
      });

      let anyChasing = false;
      for (const farmer of this.farmers) {
        const caught = farmer.update(dt, this.turkey, this.stage, this.sfx, mods);
        if (farmer.state === 'CHASE') anyChasing = true;
        if (caught) {
          const tookHit = this.turkey.takeHit('CAUGHT BY FARMER JED', this.sfx, (x, y, c) => this.hazards.spawnFeathers(x, y, c));
          if (tookHit) {
            this.combo = 1;
            this.shakeTimer = 0.32;
            this.showToast('FARMER JED GRABBED A FEATHER! RUN!', 'danger', 1.4);
          }
        }
      }
      this.sfx.setChaseIntensity(anyChasing);

      this.hazards.update(dt, this.simTime, this.turkey, this.sfx, {
        onHit: (src) => {
          this.combo = 1;
          this.shakeTimer = 0.35;
          this.showToast(`OUCH! HIT BY ${src}!`, 'danger', 1.4);
        },
        onNearMiss: () => {
          this.nearMisses++;
          this.combo = Math.min(8, this.combo + 1);
          const pts = 120 * this.combo;
          this.score += pts;
          this.hazards.spawnPopup(this.turkey.x, this.turkey.y - this.turkey.z - 52, `+${pts} CLOSE SHAVE!`, '#52e087');
          this.showToast(`CLOSE SHAVE! +${pts}`, 'stealth', 1.1);
        },
        onPickup: (p) => {
          this.cornCollected++;
          this.combo = Math.min(8, this.combo + 1);
          const pts = (p.kind === 'cranberry' ? 300 : 150) * this.combo;
          this.score += pts;
          this.hazards.spawnPopup(p.x, p.y - 24, `+${pts}`, p.kind === 'cranberry' ? '#ff7b98' : '#ffe56b');
        },
      });

      if (this.turkey.lives <= 0) {
        this.finishRun('caught', this.turkey.lastHitReason);
      } else if (this.turkey.x >= this.stage.length - 68) {
        this.finishRun('escaped');
      }

      const scaleY = this.viewH / WORLD_HEIGHT;
      const worldViewW = this.viewW / scaleY;
      const targetCam = Math.max(0, Math.min(this.stage.length - worldViewW + 30, this.turkey.x - worldViewW * 0.34));
      this.camX += (targetCam - this.camX) * Math.min(1, dt * 7.5);
    }

    this.renderFrame();
    this.hud.update({
      stage: this.stage,
      turkey: this.turkey,
      farmers: this.farmers,
      score: this.score,
      combo: this.combo,
      acornsLeft: this.lures.acornsLeft,
      activePerks: this.perks.getActivePerks(),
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
      drawFarmerVisionCone(ctx, farmer, this.stage.obstacles);
    }
    this.scene.drawWorldProps(ctx, this.stage, this.hazards, this.turkey, this.simTime);
    this.scene.drawAcornLures(ctx, this.lures.lures, this.simTime);

    const isKitchen = this.stage.theme === 'kitchen';
    const actors = [
      { y: this.turkey.y, draw: () => drawTurkey(ctx, this.turkey, this.simTime) },
      ...this.farmers.map((f) => ({ y: f.y, draw: () => drawFarmer(ctx, f, this.simTime, isKitchen) })),
    ];
    actors.sort((a, b) => a.y - b.y);
    for (const a of actors) a.draw();

    for (const k of this.hazards.knives) {
      drawCarvingKnife(ctx, k, this.simTime);
    }
    drawParticles(ctx, this.hazards.particles);
    drawFloatingPopups(ctx, this.hazards.floatingTexts);
    ctx.restore();

    // 3. Drifting autumn maple leaves in outdoor stages & title
    if (this.stage.theme === 'farmyard' || this.stage.theme === 'cornfield' || this.mode === 'TITLE') {
      this.scene.drawFallingLeaves(ctx);
    }

    // 4. Atmospheric hearth firelight, sunset cornfield glow, golden-hour sunbeams & vignette
    if (this.stage.theme === 'kitchen') {
      drawKitchenAtmosphere(ctx, this.stage, this.hazards.ovens, this.camX, worldViewW, WORLD_HEIGHT, this.simTime);
    } else if (this.stage.theme === 'cornfield') {
      drawCornfieldAtmosphere(ctx, this.stage, this.hazards.ovens, this.camX, worldViewW, WORLD_HEIGHT, this.simTime);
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
