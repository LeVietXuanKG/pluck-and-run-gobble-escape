// Pluck & Run: The Great Gobble Escape — main loop, 4-stage campaign, raycast stealth,
// Acorn Decoys, Route Forks, Farm Alarm Escalation, Wind/Scent Trails, Flock Rescue, and Escape Perks.

import { STAGES, WORLD_HEIGHT } from './levels/stages.js';
import { TurkeyPlayer } from './entities/turkey.js';
import { FarmerAI } from './entities/farmer.js';
import { HazardManager } from './entities/hazards.js';
import { AcornLureSystem } from './systems/acorn-lure.js';
import { PerkRegistry, evaluateStageFeats, computeStarRating } from './systems/escape-perks.js';
import { ESCAPE_ROUTES, RouteChoiceDirector } from './systems/route-choice.js';
import { AlarmDirector } from './systems/alarm-director.js';
import { WindScentSystem } from './systems/wind-scent.js';
import { FlockRescueSystem } from './systems/flock-rescue.js';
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
  drawAlarmOverlay,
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
    this.routes = new RouteChoiceDirector();
    this.alarm = new AlarmDirector();
    this.windScent = new WindScentSystem();
    this.flock = new FlockRescueSystem();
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
    this.mode = 'TITLE';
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

  getCombinedMods() {
    const base = this.routes.applyToModifiers(this.perks.computeModifiers());
    const am = this.alarm.getMultipliers();
    const windBoost = this.windScent.getTailwindBoost(this.turkey.facing, this.turkey.z > 4 || this.turkey.dashTimer > 0);
    return {
      ...base,
      visionMult: base.visionMult * am.visionMult,
      farmerSpeedMult: am.speedMult,
      ovenTempo: base.ovenTempoMult * am.ovenTempo,
      knifeTempo: base.knifeTempoMult * am.knifeTempo,
      windBoost,
    };
  }

  renderStageButtons() {
    this.bestScoreEl.textContent = `BEST: ${this.bestScore.toLocaleString('en-US')}`;
    this.stageSelectorEl.innerHTML = '';
    STAGES.forEach((s, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `stage-btn${idx === this.stageIdx ? ' selected' : ''}`;
      btn.innerHTML = `<div class="s-num">${s.code} · ${s.distanceMeters}m</div><h3>${s.name}</h3><p>${s.description}</p>`;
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
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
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

      const mods = this.getCombinedMods();
      if (e.code === 'Space') {
        this.turkey.triggerJump(this.sfx, mods, (x, y, c) => this.hazards.spawnFeathers(x, y, c));
      } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
        this.turkey.triggerDash(this.sfx, (x, y, c) => this.hazards.spawnFeathers(x, y, c));
      } else if (e.code === 'KeyE' || e.code === 'KeyC') {
        const freed = this.flock.tryRescue(this.turkey, this.sfx);
        if (freed) {
          const pts = Math.round(500 * mods.scoreMult);
          this.score += pts;
          this.hazards.spawnCelebration(freed.x, freed.y, 14);
          this.hazards.spawnPopup(freed.x, freed.y - 34, `+${pts} FREED ${freed.name.toUpperCase()}!`, '#52e087');
          this.showToast(`RESCUED ${freed.name.toUpperCase()}! +1 FLOCK SHIELD GRANTED!`, 'stealth', 1.6);
        } else {
          this.turkey.toggleHide(this.stage.hidingSpots, this.sfx);
        }
      } else if (e.code === 'KeyQ') {
        if (this.lures.toss(this.turkey, this.stage, this.sfx)) {
          this.luresUsed += 1;
          this.alarm.cool(18);
          this.showToast('ACORN DECOY TOSSED! LURING FARMER & COOLING ALARM!', 'warn', 1.2);
        } else {
          this.showToast('NO ACORN LURES LEFT THIS STAGE', 'warn', 0.9);
        }
      }
    });

    window.addEventListener('keyup', (e) => { this.keys.delete(e.code); });

    this.canvas.addEventListener('mousedown', (e) => {
      if (this.mode !== 'PLAY') return;
      this.sfx.unlock();
      const mods = this.getCombinedMods();
      if (e.button === 0) this.turkey.triggerDash(this.sfx, (x, y, c) => this.hazards.spawnFeathers(x, y, c));
      else if (e.button === 2) this.turkey.triggerJump(this.sfx, mods, (x, y, c) => this.hazards.spawnFeathers(x, y, c));
    });
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

    document.getElementById('btn-play').addEventListener('click', () => {
      this.sfx.unlock();
      this.perks.reset();
      this.routes.reset();
      this.startStage(this.stageIdx);
    });
    document.getElementById('btn-menu').addEventListener('click', () => this.showTitle());
    document.getElementById('btn-restart').addEventListener('click', () => this.startStage(this.stageIdx));
    document.getElementById('btn-next-stage').addEventListener('click', () => {
      if (this.endOutcome === 'escaped') {
        if (this.pendingPerkId) {
          this.perks.addPerk(this.pendingPerkId);
          this.pendingPerkId = null;
        }
        this.routes.commitPending();
      }
      const next = this.endOutcome === 'escaped' ? (this.stageIdx + 1) % STAGES.length : this.stageIdx;
      if (next === 0 && this.endOutcome === 'escaped') {
        this.perks.reset();
        this.routes.reset();
      }
      this.stageIdx = next;
      this.renderStageButtons();
      this.startStage(next);
    });
    this.btnMute.addEventListener('click', () => {
      this.sfx.unlock();
      this.btnMute.textContent = this.sfx.toggle() ? 'SFX' : 'MUTE';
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
    const mods = this.routes.applyToModifiers(this.perks.computeModifiers());
    this.turkey.reset(this.stage.spawn.x, this.stage.spawn.y, mods);
    this.hazards.loadStage(this.stage);
    this.flock.loadStage(this.stage);
    this.alarm.reset();
    this.windScent.reset();
    this.lures.reset(3 + mods.bonusAcorns);
    this.farmers = this.stage.farmers.map((spec) => new FarmerAI(spec, this.stage.farmerSpeed, this.stage.farmerVision));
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

  handleDamageOrShield(reason) {
    if (this.flock.consumeShield()) {
      this.turkey.invulnTimer = 1.4;
      this.turkey.vz = 260;
      this.hazards.spawnFeathers(this.turkey.x, this.turkey.y - this.turkey.z, 12);
      this.hazards.spawnPopup(this.turkey.x, this.turkey.y - 54, 'FLOCK SHIELD SAVED!', '#52e087');
      this.showToast('RESCUED FLOCK PAL BLOCKED THE HIT!', 'stealth', 1.4);
      return false;
    }
    const tookHit = this.turkey.takeHit(reason, this.sfx, (x, y, c) => this.hazards.spawnFeathers(x, y, c));
    if (tookHit) {
      this.combo = 1;
      this.shakeTimer = 0.34;
      this.alarm.spike(30);
    }
    return tookHit;
  }

  finishRun(outcome, reason = '') {
    this.mode = 'END';
    this.endOutcome = outcome;
    this.sfx.setChaseIntensity(false);

    if (outcome === 'escaped') {
      const routeMult = this.routes.getActiveRoute().scoreMult;
      this.score += Math.round((1000 + this.turkey.lives * 300 + this.flock.rescuedCount * 400) * routeMult);
      for (const f of this.farmers) f.defeated = true;
      this.hazards.spawnCelebration(this.turkey.x, this.turkey.y - this.turkey.z, 28);
      this.sfx.playVictory();
    }
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      try { localStorage.setItem('pluck_run_best', String(this.bestScore)); } catch {}
    }

    const escaped = outcome === 'escaped';
    const stars = computeStarRating({ escaped, lives: this.turkey.lives, maxLives: this.turkey.maxLives, score: this.score });
    const rank = !escaped ? 'F' : stars === 3 ? 'S' : stars === 2 ? 'A' : 'B';

    document.getElementById('end-kicker').textContent = escaped
      ? `${this.stage.code} CLEARED · ${this.routes.getActiveRoute().badge}`
      : `${this.stage.code} · THANKSGIVING DINNER ALERT`;
    document.getElementById('end-title').textContent = escaped
      ? (this.stageIdx === STAGES.length - 1 ? 'ESCAPED TO THE PINE WOODS!' : `ESCAPED ${this.stage.name.toUpperCase()}!`)
      : 'CAUGHT FOR DINNER!';
    document.getElementById('end-stars').innerHTML = [1, 2, 3]
      .map((n) => `<span class="${n <= stars ? 'star-on' : 'star-off'}">&#9733;</span>`).join('');

    const seal = document.getElementById('end-rank');
    seal.textContent = rank;
    seal.classList.toggle('caught', !escaped);

    const flavor = document.getElementById('end-flavor');
    flavor.classList.toggle('caught', !escaped);
    flavor.textContent = escaped
      ? `Barnaby & ${this.flock.rescuedCount} rescued flock pals outwitted ${this.stage.theme === 'kitchen' ? 'Chef Jed' : 'Farmer Jed'} through ${this.alarm.peakTier} alarm to reach the ${this.stage.exitLabel}!`
      : `${reason || 'Farmer Jed cornered Barnaby before the exit!'}. Hide [E], free caged flock pals [E] for a shield, toss Acorn Decoys [Q], and vault knives [SPACE].`;

    const distFrac = escaped ? 1 : Math.min(1, (this.turkey.x - this.stage.spawn.x) / (this.stage.length - this.stage.spawn.x - 50));
    const meters = Math.round(distFrac * this.stage.distanceMeters);
    const stats = [
      { k: 'FINAL SCORE', v: this.score.toLocaleString('en-US'), cls: 'gold' },
      { k: 'FLOCK SAVED', v: `${this.flock.rescuedCount} / ${this.flock.cages.length}`, cls: this.flock.rescuedCount >= 2 ? 'good' : 'gold' },
      { k: 'PEAK ALARM', v: this.alarm.peakTier, cls: this.alarm.peakTier === 'LOCKDOWN' ? 'bad' : 'good' },
      { k: 'DISTANCE', v: `${meters} / ${this.stage.distanceMeters}m`, cls: escaped ? 'good' : 'bad' },
      { k: 'CLOSE SHAVES', v: String(this.nearMisses), cls: 'good' },
      { k: 'ESCAPE TIME', v: `${this.stageTime.toFixed(1)}s`, cls: '' },
    ];
    document.getElementById('end-stats').innerHTML = stats
      .map((s) => `<div class="stat-tile"><div class="k">${s.k}</div><div class="v ${s.cls}">${s.v}</div></div>`).join('');

    const feats = evaluateStageFeats({
      escaped,
      lives: this.turkey.lives,
      maxLives: this.turkey.maxLives,
      nearMisses: this.nearMisses,
      luresUsed: this.luresUsed,
      cornCollected: this.cornCollected,
      stageTime: this.stageTime,
      rescuedCount: this.flock.rescuedCount,
      peakAlarm: this.alarm.peakTier,
    });
    document.getElementById('end-feats').innerHTML = feats
      .map((ft) => `<span class="feat-pill ${ft.tone}">&#9733; ${ft.label}</span>`).join('');

    // Between-stage Escape Route Fork + Escape Perk selectors on Stages 1-3 clear
    const routePickerEl = document.getElementById('route-picker');
    const routeCardsEl = document.getElementById('route-cards');
    const pickerEl = document.getElementById('perk-picker');
    const cardsEl = document.getElementById('perk-cards');
    const activeLineEl = document.getElementById('active-perks-line');
    if (escaped && this.stageIdx < STAGES.length - 1) {
      routeCardsEl.innerHTML = '';
      for (const r of ESCAPE_ROUTES) {
        const rb = document.createElement('button');
        rb.type = 'button';
        rb.className = `route-btn${r.id === this.routes.pendingRouteId ? ' chosen' : ''}`;
        rb.innerHTML = `<div class="p-tag">${r.tag}</div><div class="p-name">${r.name}</div><div class="p-desc">${r.short}</div>`;
        rb.addEventListener('click', () => {
          this.routes.selectPending(r.id);
          this.sfx.playPerkSelect();
          routeCardsEl.querySelectorAll('.route-btn').forEach((n) => n.classList.remove('chosen'));
          rb.classList.add('chosen');
        });
        routeCardsEl.appendChild(rb);
      }
      routePickerEl.classList.remove('hidden');

      const choices = this.perks.pickOfferChoices(this.stageIdx);
      this.pendingPerkId = choices[0]?.id || null;
      cardsEl.innerHTML = '';
      for (const perk of choices) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `perk-btn${perk.id === this.pendingPerkId ? ' chosen' : ''}`;
        b.innerHTML = `<div class="p-tag">${perk.tag}</div><div class="p-name">${perk.name}</div><div class="p-desc">${perk.short}</div>`;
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
      routePickerEl.classList.add('hidden');
      pickerEl.classList.add('hidden');
    }

    const active = this.perks.getActivePerks();
    if (active.length > 0) {
      activeLineEl.textContent = `ROUTE: ${this.routes.getActiveRoute().badge} · PERKS: ${active.map((p) => p.name.toUpperCase()).join(' · ')}`;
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

  applyDeterministicShot(shot) {
    this.shotFrozen = true;
    this.titleOverlay.classList.add('hidden');
    this.endOverlay.classList.add('hidden');

    if (shot === 'kitchen') {
      document.getElementById('game-root').classList.remove('mode-title');
      this.perks.reset();
      this.perks.addPerk('greased-feathers');
      this.routes.setRoute('smokehouse');
      this.loadStage(3, false);
      this.mode = 'PLAY';
      this.score = 6840;
      this.combo = 5;
      this.cornCollected = 18;
      this.nearMisses = 7;
      this.lures.acornsLeft = 2;
      this.simTime = 1.95;

      this.turkey.x = 3075;
      this.turkey.y = 356;
      this.turkey.z = 54;
      this.turkey.facing = 1;
      this.turkey.dashTimer = 0.16;
      this.turkey.dashStamina = 0.78;
      this.turkey.emote = 'GOBBLE!!';
      this.turkey.emoteTimer = 1.0;

      this.alarm.setDeterministic(86);
      this.flock.setDeterministicRescued(2, this.turkey.x, this.turkey.y, this.turkey.z);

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
      this.hazards.spawnPopup(2945, 368, '+960 CLOSE SHAVE!', '#52e087');
      this.camX = Math.max(0, this.stage.length - 1280);
    } else if (shot === 'title') {
      this.perks.reset();
      this.routes.reset();
      this.loadStage(0, false);
      this.bestScore = 11420;
      this.simTime = 3.2;
      this.turkey.x = 405;
      this.turkey.y = 352;
      this.turkey.z = 38;
      this.turkey.facing = 1;
      this.turkey.dashTimer = 0.12;
      this.turkey.emote = 'GOBBLE!!';
      this.turkey.emoteTimer = 1.0;
      this.windScent.setDeterministic(1, 14, 405, 352);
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
      document.getElementById('game-root').classList.remove('mode-title');
      this.perks.reset();
      this.routes.setRoute('creek');
      this.loadStage(0, false);
      this.mode = 'PLAY';
      this.score = 2460;
      this.combo = 3;
      this.lures.acornsLeft = 4;
      this.simTime = 2.4;

      const spot = this.stage.hidingSpots[2];
      this.turkey.x = spot.x;
      this.turkey.y = spot.y + 4;
      this.turkey.hiddenIn = spot;
      this.turkey.dashStamina = 0.94;

      this.alarm.setDeterministic(44);
      this.windScent.setDeterministic(1, 14, spot.x, spot.y);
      this.flock.cages[0].freed = false;
      this.flock.cages[0].x = 1480;
      this.flock.cages[0].y = 512;

      const f = this.farmers[0];
      f.x = 855;
      f.y = 422;
      f.angle = 0.15;
      f.state = 'INVESTIGATE';
      f.shout = 'WHAT WAS THAT?';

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
      document.getElementById('game-root').classList.remove('mode-title');
      this.perks.reset();
      this.perks.addPerk('greased-feathers');
      this.perks.addPerk('double-flutter');
      this.routes.setRoute('smokehouse');
      this.loadStage(3, false);
      this.score = 6840;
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

      this.alarm.setDeterministic(88);
      this.flock.setDeterministicRescued(2, this.turkey.x, this.turkey.y, this.turkey.z);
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

      const mods = this.getCombinedMods();
      const input = this.sampleMoveInput();
      this.turkey.update(dt, input, this.stage, (x, y, c) => this.hazards.spawnFeathers(x, y, c), mods);
      this.flock.update(dt, this.turkey);
      if (this.stage.theme === 'farmyard' || this.stage.theme === 'cornfield') {
        this.windScent.update(dt, this.simTime, this.turkey, this.farmers);
      }

      this.lures.update(dt, this.farmers, this.sfx, (lx, ly) => {
        const pts = Math.round(100 * mods.scoreMult);
        this.score += pts;
        this.alarm.cool(12);
        this.hazards.spawnPopup(lx, ly - 32, `+${pts} DISTRACTED!`, '#ffbe3d');
      });

      let anyChasing = false;
      for (const farmer of this.farmers) {
        const caught = farmer.update(dt, this.turkey, this.stage, this.sfx, mods);
        if (farmer.state === 'CHASE') anyChasing = true;
        if (caught && this.handleDamageOrShield('CAUGHT BY FARMER JED')) {
          this.showToast('FARMER JED GRABBED A FEATHER! RUN!', 'danger', 1.4);
        }
      }
      this.alarm.update(dt, this.turkey, this.farmers);
      this.sfx.setChaseIntensity(anyChasing || this.alarm.tier === 'LOCKDOWN');

      this.hazards.update(dt, this.simTime, this.turkey, this.sfx, {
        onHit: (src) => {
          this.combo = 1;
          this.shakeTimer = 0.35;
          this.alarm.spike(25);
          this.showToast(`OUCH! HIT BY ${src}!`, 'danger', 1.4);
        },
        onNearMiss: () => {
          this.nearMisses++;
          this.combo = Math.min(8, this.combo + 1);
          const pts = Math.round(120 * this.combo * mods.scoreMult);
          this.score += pts;
          this.hazards.spawnPopup(this.turkey.x, this.turkey.y - this.turkey.z - 52, `+${pts} CLOSE SHAVE!`, '#52e087');
          this.showToast(`CLOSE SHAVE! +${pts}`, 'stealth', 1.1);
        },
        onPickup: (p) => {
          this.cornCollected++;
          this.combo = Math.min(8, this.combo + 1);
          const pts = Math.round((p.kind === 'cranberry' ? 300 : 150) * this.combo * mods.scoreMult);
          this.score += pts;
          this.hazards.spawnPopup(p.x, p.y - 24, `+${pts}`, p.kind === 'cranberry' ? '#ff7b98' : '#ffe56b');
        },
      }, { ovenTempo: mods.ovenTempo, knifeTempo: mods.knifeTempo });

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
      alarm: this.alarm,
      flock: this.flock,
      route: this.routes.getActiveRoute(),
      windScent: this.windScent,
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

    this.scene.drawBackground(ctx, this.stage, this.camX, worldViewW, WORLD_HEIGHT, this.simTime);

    ctx.save();
    ctx.translate(-this.camX, 0);

    for (const farmer of this.farmers) {
      drawFarmerVisionCone(ctx, farmer, this.stage.obstacles);
    }
    this.scene.drawWorldProps(ctx, this.stage, this.hazards, this.turkey, this.simTime);
    this.scene.drawAcornLures(ctx, this.lures.lures, this.simTime);
    this.scene.drawFlockAndCages(ctx, this.flock, this.turkey, this.simTime);

    const isKitchen = this.stage.theme === 'kitchen';
    const actors = [
      { y: this.turkey.y, draw: () => drawTurkey(ctx, this.turkey, this.simTime) },
      ...this.farmers.map((f) => ({ y: f.y, draw: () => drawFarmer(ctx, f, this.simTime, isKitchen) })),
    ];
    actors.sort((a, b) => a.y - b.y);
    for (const a of actors) a.draw();

    for (const k of this.hazards.knives) drawCarvingKnife(ctx, k, this.simTime);
    drawParticles(ctx, this.hazards.particles);
    drawFloatingPopups(ctx, this.hazards.floatingTexts);
    ctx.restore();

    if (this.stage.theme === 'farmyard' || this.stage.theme === 'cornfield' || this.mode === 'TITLE') {
      this.scene.drawWindScent(ctx, this.windScent, this.camX, worldViewW, WORLD_HEIGHT, this.simTime);
      this.scene.drawFallingLeaves(ctx);
    }

    if (this.stage.theme === 'kitchen') {
      drawKitchenAtmosphere(ctx, this.stage, this.hazards.ovens, this.camX, worldViewW, WORLD_HEIGHT, this.simTime);
    } else if (this.stage.theme === 'cornfield') {
      drawCornfieldAtmosphere(ctx, this.stage, this.hazards.ovens, this.camX, worldViewW, WORLD_HEIGHT, this.simTime);
    } else if (this.stage.theme === 'barn') {
      drawBarnAtmosphere(ctx, this.stage, this.hazards.ovens, this.camX, worldViewW, WORLD_HEIGHT, this.simTime);
    } else {
      drawFarmyardAtmosphere(ctx, this.camX, worldViewW, WORLD_HEIGHT, this.simTime);
    }

    if (this.mode === 'PLAY') drawAlarmOverlay(ctx, worldViewW, WORLD_HEIGHT, this.alarm);
    ctx.restore();
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.__gobbleEscape = new GobbleEscapeGame();
});
