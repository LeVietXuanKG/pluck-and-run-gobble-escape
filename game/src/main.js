// Pluck & Run: The Great Gobble Escape — main loop, Campaign/Daily/Endless modes, raycast stealth,
// Acorn Decoys, Route Forks, Farm Alarm Escalation, Wind/Scent Trails, Flock Rescue, and Escape Perks.

import { STAGES, WORLD_HEIGHT } from './levels/stages.js';
import { RUN_MODES, RunModeDirector } from './systems/game-modes.js';
import { TurkeyPlayer } from './entities/turkey.js';
import { FarmerAI } from './entities/farmer.js';
import { HazardManager } from './entities/hazards.js';
import { AcornLureSystem } from './systems/acorn-lure.js';
import { PerkRegistry, evaluateStageFeats, computeStarRating } from './systems/escape-perks.js';
import { ESCAPE_ROUTES, RouteChoiceDirector } from './systems/route-choice.js';
import { AlarmDirector } from './systems/alarm-director.js';
import { WindScentSystem } from './systems/wind-scent.js';
import { FlockRescueSystem } from './systems/flock-rescue.js';
import { ThreatTelegraphSystem } from './systems/threat-telegraph.js';
import { BiomeBackdropRenderer } from './render/biomes.js';
import { WorldPropRenderer } from './render/world-props.js';
import { drawFarmerVisionCone, drawTurkey, drawFarmer, drawActorBubbles, drawCarvingKnife, drawParticles, drawFloatingPopups } from './render/characters.js';
import { drawKitchenAtmosphere, drawFarmyardAtmosphere, drawCornfieldAtmosphere, drawBarnAtmosphere, drawAlarmOverlay } from './render/lighting.js';
import { ScoreHud } from './hud/score-hud.js';
import { BarnyardSfx } from './audio/barnyard-sfx.js';
import { applyShowcaseShot } from './levels/shot-scenes.js';

export const GAME_TITLE = 'Pluck & Run';
const byId = (id) => document.getElementById(id);

export class GobbleEscapeGame {
  constructor() {
    this.canvas = byId('game-canvas'); this.ctx = this.canvas.getContext('2d');
    this.titleOverlay = byId('title-overlay'); this.endOverlay = byId('end-overlay');
    this.modeSelectorEl = byId('mode-selector'); this.stageSelectorEl = byId('stage-selector');
    this.bestScoreEl = byId('best-score-badge'); this.btnMute = byId('btn-mute');
    this.biomes = new BiomeBackdropRenderer(); this.props = new WorldPropRenderer(); this.hud = new ScoreHud(); this.sfx = new BarnyardSfx();
    this.runModes = new RunModeDirector(); this.turkey = new TurkeyPlayer(); this.hazards = new HazardManager(); this.lures = new AcornLureSystem();
    this.perks = new PerkRegistry(); this.routes = new RouteChoiceDirector(); this.alarm = new AlarmDirector();
    this.windScent = new WindScentSystem(); this.flock = new FlockRescueSystem(); this.telegraphs = new ThreatTelegraphSystem(); this.farmers = [];
    Object.assign(this, {
      stageIdx: 0, stage: STAGES[0], score: 0, combo: 1, cornCollected: 0, nearMisses: 0, luresUsed: 0,
      pendingPerkId: null, stageTime: 0, simTime: 0, camX: 0, shakeTimer: 0, hitstopTimer: 0, paused: false,
      toastText: '', toastKind: '', toastTimer: 0, mode: 'TITLE', endOutcome: null, shotFrozen: false,
      keys: new Set(), bestScore: this.runModes.getBestScore(),
    });
    this.renderStageButtons(); this.bindInputs(); this.handleResize();
    const shot = new URLSearchParams(window.location.search).get('shot');
    if (shot) applyShowcaseShot(this, shot); else { this.loadStage(0, false); this.showTitle(); }
    this.lastTs = performance.now(); requestAnimationFrame((ts) => this.loop(ts));
  }

  getCombinedMods() {
    const base = this.routes.applyToModifiers(this.perks.computeModifiers()), am = this.alarm.getMultipliers();
    const windBoost = this.windScent.getTailwindBoost(this.turkey.facing, this.turkey.z > 4 || this.turkey.dashTimer > 0);
    return { ...base, visionMult: base.visionMult * am.visionMult, farmerSpeedMult: am.speedMult, ovenTempo: base.ovenTempoMult * am.ovenTempo, knifeTempo: base.knifeTempoMult * am.knifeTempo, windBoost };
  }

  renderStageButtons() {
    this.bestScore = Math.max(this.bestScore, this.runModes.getBestScore());
    this.bestScoreEl.textContent = `BEST: ${this.bestScore.toLocaleString('en-US')}`;
    if (this.modeSelectorEl) {
      this.modeSelectorEl.innerHTML = '';
      for (const rm of RUN_MODES) {
        const mb = document.createElement('button'); mb.type = 'button'; mb.title = rm.desc;
        mb.className = `mode-btn${rm.id === this.runModes.modeId ? ' selected' : ''}`;
        mb.textContent = rm.id === 'daily' ? `DAILY ${this.runModes.dailySeed.slice(5)}` : rm.label;
        mb.addEventListener('click', () => { this.runModes.setMode(rm.id); this.bestScore = this.runModes.getBestScore(); this.renderStageButtons(); this.loadStage(this.stageIdx, false); });
        this.modeSelectorEl.appendChild(mb);
      }
    }
    this.stageSelectorEl.innerHTML = '';
    STAGES.forEach((s, idx) => {
      const btn = document.createElement('button'); btn.type = 'button'; btn.className = `stage-btn${idx === this.stageIdx ? ' selected' : ''}`;
      btn.innerHTML = `<div class="s-num">${s.code} · ${s.distanceMeters}m</div><h3>${s.name}</h3><p>${s.description}</p>`;
      btn.addEventListener('click', () => { this.stageIdx = idx; this.renderStageButtons(); this.loadStage(idx, false); });
      this.stageSelectorEl.appendChild(btn);
    });
  }

  bindInputs() {
    window.addEventListener('resize', () => this.handleResize());
    window.addEventListener('keydown', (e) => {
      this.sfx.unlock();
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
      this.keys.add(e.code); if (e.repeat) return;
      if (this.mode === 'TITLE') {
        if (e.code === 'Enter' || e.code === 'Space' || e.code === 'Escape') { this.perks.reset(); this.routes.reset(); this.startStage(this.stageIdx); }
        else if (['Digit1', 'Digit2', 'Digit3', 'Digit4'].includes(e.code)) { this.stageIdx = Number(e.code.slice(5)) - 1; this.renderStageButtons(); this.loadStage(this.stageIdx, false); }
        return;
      }
      if (this.mode === 'END') {
        if (e.code === 'KeyR') this.startStage(this.stageIdx);
        else if (e.code === 'Enter' || e.code === 'Space') this.advanceFromEndScreen();
        else if (e.code === 'Escape') this.showTitle();
        return;
      }
      if (e.code === 'Escape') { this.showTitle(); return; }
      if (e.code === 'KeyP') { this.paused = !this.paused; this.showToast(this.paused ? 'PAUSED — PRESS [P] TO RESUME' : 'RESUMED!', 'warn', this.paused ? 999 : 0.8); return; }
      if (e.code === 'KeyR') { this.paused = false; this.startStage(this.stageIdx); return; }
      if (this.paused) return;
      const mods = this.getCombinedMods(), feathers = (x, y, c) => this.hazards.spawnFeathers(x, y, c);
      if (e.code === 'Space') this.turkey.triggerJump(this.sfx, mods, feathers);
      else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') this.turkey.triggerDash(this.sfx, feathers);
      else if (e.code === 'KeyE' || e.code === 'KeyC') {
        const freed = this.flock.tryRescue(this.turkey, this.sfx);
        if (freed) {
          const pts = Math.round(500 * mods.scoreMult); this.score += pts;
          this.hazards.spawnCelebration(freed.x, freed.y, 14);
          this.hazards.spawnPopup(freed.x, freed.y - 34, `+${pts} FREED ${freed.name.toUpperCase()}!`, '#52e087');
          this.showToast(`RESCUED ${freed.name.toUpperCase()}! +1 FLOCK SHIELD GRANTED!`, 'stealth', 1.6);
        } else this.turkey.toggleHide(this.stage.hidingSpots, this.sfx);
      } else if (e.code === 'KeyQ') {
        if (this.lures.toss(this.turkey, this.stage, this.sfx)) { this.luresUsed++; this.alarm.cool(18); this.showToast('ACORN DECOY TOSSED! LURING FARMER & COOLING ALARM!', 'warn', 1.2); }
        else this.showToast('NO ACORN LURES LEFT THIS STAGE', 'warn', 0.9);
      }
    });
    window.addEventListener('keyup', (e) => { this.keys.delete(e.code); });
    this.canvas.addEventListener('mousedown', (e) => {
      if (this.mode !== 'PLAY' || this.paused) return;
      this.sfx.unlock(); const feathers = (x, y, c) => this.hazards.spawnFeathers(x, y, c);
      if (e.button === 0) this.turkey.triggerDash(this.sfx, feathers);
      else if (e.button === 2) this.turkey.triggerJump(this.sfx, this.getCombinedMods(), feathers);
    });
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    byId('btn-play').addEventListener('click', () => { this.sfx.unlock(); this.perks.reset(); this.routes.reset(); this.startStage(this.stageIdx); });
    byId('btn-menu').addEventListener('click', () => this.showTitle());
    byId('btn-restart').addEventListener('click', () => this.startStage(this.stageIdx));
    byId('btn-next-stage').addEventListener('click', () => this.advanceFromEndScreen());
    this.btnMute.addEventListener('click', () => { this.sfx.unlock(); this.btnMute.textContent = this.sfx.toggle() ? 'SFX' : 'MUTE'; });
  }

  advanceFromEndScreen() {
    if (this.endOutcome === 'escaped') { if (this.pendingPerkId) { this.perks.addPerk(this.pendingPerkId); this.pendingPerkId = null; } this.routes.commitPending(); }
    const next = this.endOutcome === 'escaped' ? (this.stageIdx + 1) % STAGES.length : this.stageIdx;
    if (next === 0 && this.endOutcome === 'escaped') { if (this.runModes.modeId === 'endless') this.runModes.endlessLoop++; else { this.perks.reset(); this.routes.reset(); } }
    this.stageIdx = next; this.renderStageButtons(); this.startStage(next);
  }

  handleResize() {
    const w = window.innerWidth, h = window.innerHeight, dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.max(1, Math.floor(w * dpr)); this.canvas.height = Math.max(1, Math.floor(h * dpr));
    this.viewW = w; this.viewH = h; this.dpr = dpr;
  }

  loadStage(index, resetScore = false) {
    this.stageIdx = index; this.stage = this.runModes.prepareStage(STAGES[index]);
    const mods = this.routes.applyToModifiers(this.perks.computeModifiers());
    this.turkey.reset(this.stage.spawn.x, this.stage.spawn.y, mods); this.hazards.loadStage(this.stage); this.flock.loadStage(this.stage);
    this.alarm.reset(); this.windScent.reset(); this.lures.reset(3 + mods.bonusAcorns);
    this.farmers = this.stage.farmers.map((spec) => new FarmerAI(spec, this.stage.farmerSpeed, this.stage.farmerVision));
    if (resetScore) Object.assign(this, { score: 0, combo: 1, cornCollected: 0, nearMisses: 0, luresUsed: 0 });
    this.stageTime = 0; this.camX = 0; this.shakeTimer = 0; this.hitstopTimer = 0;
  }

  showTitle() {
    this.mode = 'TITLE'; this.shotFrozen = false; this.paused = false; this.sfx.setChaseIntensity(false);
    byId('game-root').classList.add('mode-title'); this.titleOverlay.classList.remove('hidden'); this.endOverlay.classList.add('hidden'); this.renderStageButtons();
  }

  startStage(index) {
    this.loadStage(index, index === 0 || this.endOutcome === 'caught');
    this.mode = 'PLAY'; this.shotFrozen = false; this.paused = false; this.endOutcome = null; this.pendingPerkId = null;
    byId('game-root').classList.remove('mode-title'); this.titleOverlay.classList.add('hidden'); this.endOverlay.classList.add('hidden');
  }

  showToast(text, kind = 'warn', duration = 1.5) { this.toastText = text; this.toastKind = kind; this.toastTimer = duration; }

  handleDamageOrShield(reason, toastSource = '') {
    if (this.turkey.invulnTimer > 0) return false;
    if (this.flock.consumeShield()) {
      this.turkey.invulnTimer = 1.45; this.turkey.vz = 265; this.hitstopTimer = 0.045;
      this.hazards.spawnFeathers(this.turkey.x, this.turkey.y - this.turkey.z, 12);
      this.hazards.spawnPopup(this.turkey.x, this.turkey.y - 54, 'FLOCK SHIELD SAVED!', '#52e087');
      this.showToast('RESCUED FLOCK PAL BLOCKED THE HIT!', 'stealth', 1.4); return false;
    }
    const tookHit = this.turkey.takeHit(reason, this.sfx, (x, y, c) => this.hazards.spawnFeathers(x, y, c));
    if (tookHit) { this.combo = 1; this.shakeTimer = 0.34; this.hitstopTimer = 0.055; this.alarm.spike(28); if (toastSource) this.showToast(`OUCH! HIT BY ${toastSource}!`, 'danger', 1.4); }
    return tookHit;
  }

  finishRun(outcome, reason = '') {
    this.mode = 'END'; this.endOutcome = outcome; this.sfx.setChaseIntensity(false);
    const esc = outcome === 'escaped';
    if (esc) {
      this.score += Math.round((1000 + this.turkey.lives * 300 + this.flock.rescuedCount * 400) * this.routes.getActiveRoute().scoreMult);
      for (const f of this.farmers) f.defeated = true;
      this.hazards.spawnCelebration(this.turkey.x, this.turkey.y - this.turkey.z, 32); this.sfx.playVictory();
    } else this.sfx.playCaught();
    this.bestScore = Math.max(this.bestScore, this.runModes.saveBestScore(this.score));
    const stars = computeStarRating({ escaped: esc, lives: this.turkey.lives, maxLives: this.turkey.maxLives, score: this.score });
    const rank = !esc ? 'F' : stars === 3 ? 'S' : stars === 2 ? 'A' : 'B';
    byId('end-kicker').textContent = esc ? `${this.stage.code} CLEARED · ${this.runModes.getBadgeLabel()} · ${this.routes.getActiveRoute().badge}` : `${this.stage.code} · THANKSGIVING DINNER ALERT`;
    byId('end-title').textContent = esc ? (this.stageIdx === STAGES.length - 1 ? 'ESCAPED TO THE PINE WOODS!' : `ESCAPED ${this.stage.name.toUpperCase()}!`) : 'CAUGHT FOR DINNER!';
    byId('end-stars').innerHTML = [1, 2, 3].map((n) => `<span class="${n <= stars ? 'star-on' : 'star-off'}">&#9733;</span>`).join('');
    const seal = byId('end-rank'); seal.textContent = rank; seal.classList.toggle('caught', !esc);
    const fl = byId('end-flavor'); fl.classList.toggle('caught', !esc);
    fl.textContent = esc ? `Barnaby & ${this.flock.rescuedCount} rescued flock pals outwitted ${this.stage.theme === 'kitchen' ? 'Chef Jed' : 'Farmer Jed'} through ${this.alarm.peakTier} alarm to reach the ${this.stage.exitLabel}!`
      : `${reason || 'Farmer Jed cornered Barnaby before the exit!'}. Hide [E], free caged flock pals [E] for a shield, toss Acorn Decoys [Q], and vault knives [SPACE].`;
    const distFrac = esc ? 1 : Math.min(1, (this.turkey.x - this.stage.spawn.x) / (this.stage.length - this.stage.spawn.x - 50));
    const stats = [['FINAL SCORE', this.score.toLocaleString('en-US'), 'gold'], ['FLOCK SAVED', `${this.flock.rescuedCount} / ${this.flock.cages.length}`, this.flock.rescuedCount >= 2 ? 'good' : 'gold'], ['PEAK ALARM', this.alarm.peakTier, this.alarm.peakTier === 'LOCKDOWN' ? 'bad' : 'good'], ['DISTANCE', `${Math.round(distFrac * this.stage.distanceMeters)} / ${this.stage.distanceMeters}m`, esc ? 'good' : 'bad'], ['CLOSE SHAVES', String(this.nearMisses), 'good'], ['ESCAPE TIME', `${this.stageTime.toFixed(1)}s`, '']];
    byId('end-stats').innerHTML = stats.map(([k, v, cls]) => `<div class="stat-tile"><div class="k">${k}</div><div class="v ${cls}">${v}</div></div>`).join('');
    const feats = evaluateStageFeats({ escaped: esc, lives: this.turkey.lives, maxLives: this.turkey.maxLives, nearMisses: this.nearMisses, luresUsed: this.luresUsed, cornCollected: this.cornCollected, stageTime: this.stageTime, rescuedCount: this.flock.rescuedCount, peakAlarm: this.alarm.peakTier });
    byId('end-feats').innerHTML = feats.map((ft) => `<span class="feat-pill ${ft.tone}">&#9733; ${ft.label}</span>`).join('');
    const rP = byId('route-picker'), rC = byId('route-cards'), pP = byId('perk-picker'), pC = byId('perk-cards');
    const build = (el, cls, items, activeId, onPick) => {
      el.innerHTML = '';
      for (const it of items) {
        const b = document.createElement('button'); b.type = 'button'; b.className = `${cls}${it.id === activeId ? ' chosen' : ''}`;
        b.innerHTML = `<div class="p-tag">${it.tag}</div><div class="p-name">${it.name}</div><div class="p-desc">${it.short}</div>`;
        b.addEventListener('click', () => { onPick(it.id); this.sfx.playPerkSelect(); el.querySelectorAll(`.${cls}`).forEach((n) => n.classList.remove('chosen')); b.classList.add('chosen'); });
        el.appendChild(b);
      }
    };
    if (esc && this.stageIdx < STAGES.length - 1) {
      build(rC, 'route-btn', ESCAPE_ROUTES, this.routes.pendingRouteId, (id) => this.routes.selectPending(id)); rP.classList.remove('hidden');
      const ch = this.perks.pickOfferChoices(this.stageIdx); this.pendingPerkId = ch[0]?.id || null;
      build(pC, 'perk-btn', ch, this.pendingPerkId, (id) => { this.pendingPerkId = id; }); pP.classList.remove('hidden');
    } else { rP.classList.add('hidden'); pP.classList.add('hidden'); }
    const active = this.perks.getActivePerks(), aLine = byId('active-perks-line');
    if (active.length > 0) { aLine.textContent = `ROUTE: ${this.routes.getActiveRoute().badge} · PERKS: ${active.map((p) => p.name.toUpperCase()).join(' · ')}`; aLine.classList.remove('hidden'); } else aLine.classList.add('hidden');
    byId('btn-next-stage').textContent = esc ? (this.stageIdx < STAGES.length - 1 ? 'NEXT STAGE >>' : this.runModes.modeId === 'endless' ? `ENDLESS LOOP ${this.runModes.endlessLoop + 1} >>` : 'PLAY FROM STAGE 1') : 'TRY AGAIN';
    this.endOverlay.classList.remove('hidden');
  }

  sampleMoveInput() {
    let mx = 0, my = 0;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) mx -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) mx += 1;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) my -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) my += 1;
    return { mx, my, jumpHeld: this.keys.has('Space'), escapeHide: this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') };
  }

  loop(ts) {
    const dt = Math.min(0.05, Math.max(0.001, (ts - this.lastTs) * 0.001)); this.lastTs = ts;
    if (!this.shotFrozen && !this.paused) {
      if (this.hitstopTimer > 0) this.hitstopTimer = Math.max(0, this.hitstopTimer - dt);
      else { this.simTime += dt; this.biomes.updateLeaves(dt); if (this.mode === 'PLAY') this.stepGameplay(dt); }
    }
    this.renderFrame();
    this.hud.update({ stage: this.stage, turkey: this.turkey, farmers: this.farmers, score: this.score, combo: this.combo, acornsLeft: this.lures.acornsLeft, alarm: this.alarm, flock: this.flock, route: this.routes.getActiveRoute(), windScent: this.windScent, bannerText: this.toastText, bannerKind: this.toastKind, mode: this.mode, endOutcome: this.endOutcome });
    requestAnimationFrame((nextTs) => this.loop(nextTs));
  }

  stepGameplay(dt) {
    this.stageTime += dt;
    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    if (this.toastTimer > 0) { this.toastTimer = Math.max(0, this.toastTimer - dt); if (this.toastTimer === 0) this.toastText = ''; }
    const mods = this.getCombinedMods(), feathers = (x, y, c) => this.hazards.spawnFeathers(x, y, c);
    this.turkey.update(dt, this.sampleMoveInput(), this.stage, feathers, mods, this.sfx); this.flock.update(dt, this.turkey);
    if (this.stage.theme === 'farmyard' || this.stage.theme === 'cornfield') this.windScent.update(dt, this.simTime, this.turkey, this.farmers);
    this.lures.update(dt, this.farmers, this.sfx, (lx, ly) => { const pts = Math.round(100 * mods.scoreMult); this.score += pts; this.alarm.cool(12); this.hazards.spawnPopup(lx, ly - 32, `+${pts} DISTRACTED!`, '#ffbe3d'); });
    let anyChasing = false;
    for (const f of this.farmers) {
      const caught = f.update(dt, this.turkey, this.stage, this.sfx, mods);
      if (f.state === 'CHASE') anyChasing = true;
      if (caught && this.handleDamageOrShield('CAUGHT BY FARMER JED')) this.showToast('FARMER JED GRABBED A FEATHER! RUN!', 'danger', 1.4);
    }
    this.alarm.update(dt, this.turkey, this.farmers); this.sfx.setChaseIntensity(anyChasing || this.alarm.tier === 'LOCKDOWN');
    this.hazards.update(dt, this.simTime, this.turkey, this.sfx, {
      tryDamage: (r, src) => this.handleDamageOrShield(r, src),
      onNearMiss: () => { this.nearMisses++; this.combo = Math.min(8, this.combo + 1); const pts = Math.round(120 * this.combo * mods.scoreMult); this.score += pts; this.hazards.spawnPopup(this.turkey.x, this.turkey.y - this.turkey.z - 52, `+${pts} CLOSE SHAVE!`, '#52e087'); this.showToast(`CLOSE SHAVE! +${pts}`, 'stealth', 1.1); },
      onPickup: (p) => { this.cornCollected++; this.combo = Math.min(8, this.combo + 1); const pts = Math.round((p.kind === 'cranberry' ? 300 : 150) * this.combo * mods.scoreMult); this.score += pts; this.hazards.spawnPopup(p.x, p.y - 24, `+${pts}`, p.kind === 'cranberry' ? '#ff7b98' : '#ffe56b'); },
    }, { ovenTempo: mods.ovenTempo, knifeTempo: mods.knifeTempo });
    if (this.turkey.lives <= 0) this.finishRun('caught', this.turkey.lastHitReason);
    else if (this.turkey.x >= this.stage.length - 68) this.finishRun('escaped');
    const wW = this.viewW / (this.viewH / WORLD_HEIGHT), targetCam = Math.max(0, Math.min(this.stage.length - wW + 30, this.turkey.x - wW * 0.34));
    this.camX += (targetCam - this.camX) * Math.min(1, dt * 7.5);
  }

  renderFrame() {
    const ctx = this.ctx, sY = this.viewH / WORLD_HEIGHT, wW = this.viewW / sY, isK = this.stage.theme === 'kitchen';
    ctx.save(); ctx.setTransform(this.dpr * sY, 0, 0, this.dpr * sY, 0, 0);
    if (this.shakeTimer > 0) ctx.translate((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14);
    this.biomes.drawBackground(ctx, this.stage, this.camX, wW, WORLD_HEIGHT, this.simTime);
    ctx.save(); ctx.translate(-this.camX, 0);
    this.telegraphs.drawWorldTelegraphs(ctx, this.hazards, this.simTime);
    for (const f of this.farmers) drawFarmerVisionCone(ctx, f, this.stage.obstacles);
    this.props.drawWorldProps(ctx, this.stage, this.hazards, this.turkey, this.simTime);
    this.props.drawAcornLures(ctx, this.lures.lures, this.simTime);
    this.props.drawFlockAndCages(ctx, this.flock, this.turkey, this.simTime);
    const actors = [{ y: this.turkey.y, draw: () => drawTurkey(ctx, this.turkey, this.simTime) }, ...this.farmers.map((f) => ({ y: f.y, draw: () => drawFarmer(ctx, f, this.simTime, isK) }))];
    actors.sort((a, b) => a.y - b.y); for (const a of actors) a.draw();
    for (const k of this.hazards.knives) drawCarvingKnife(ctx, k, this.simTime);
    drawParticles(ctx, this.hazards.particles); drawActorBubbles(ctx, this.turkey, this.farmers, isK); drawFloatingPopups(ctx, this.hazards.floatingTexts);
    ctx.restore();
    if (this.stage.theme === 'farmyard' || this.stage.theme === 'cornfield' || this.mode === 'TITLE') { this.biomes.drawWindScent(ctx, this.windScent, this.camX, wW, WORLD_HEIGHT, this.simTime); this.biomes.drawFallingLeaves(ctx); }
    if (isK) drawKitchenAtmosphere(ctx, this.stage, this.hazards.ovens, this.camX, wW, WORLD_HEIGHT, this.simTime);
    else if (this.stage.theme === 'cornfield') drawCornfieldAtmosphere(ctx, this.stage, this.hazards.ovens, this.camX, wW, WORLD_HEIGHT, this.simTime);
    else if (this.stage.theme === 'barn') drawBarnAtmosphere(ctx, this.stage, this.hazards.ovens, this.camX, wW, WORLD_HEIGHT, this.simTime);
    else drawFarmyardAtmosphere(ctx, this.camX, wW, WORLD_HEIGHT, this.simTime);
    if (this.mode === 'PLAY') { this.telegraphs.drawEdgeWarnings(ctx, this.farmers, this.hazards, this.camX, wW, this.simTime); drawAlarmOverlay(ctx, wW, WORLD_HEIGHT, this.alarm); }
    ctx.restore();
  }
}

window.addEventListener('DOMContentLoaded', () => { window.__gobbleEscape = new GobbleEscapeGame(); });
