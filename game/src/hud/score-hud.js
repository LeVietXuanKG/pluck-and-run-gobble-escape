// High-contrast arcade HUD sync: stage badge, ruby hearts, Farm Alarm, live radar bar, score & banner.

export class ScoreHud {
  constructor() {
    const id = (k) => document.getElementById(k);
    Object.assign(this, { stageEl: id('hud-stage'), heartsEl: id('hud-hearts'), alarmEl: id('hud-alarm'), flockEl: id('hud-flock'), routeEl: id('hud-route'), distValEl: id('hud-dist-val'), distFillEl: id('hud-dist-fill'), radarEl: id('hud-radar'), scoreEl: id('hud-score'), comboEl: id('hud-combo'), acornsEl: id('hud-acorns'), dashFillEl: id('hud-dash-fill'), bannerEl: id('status-banner') });
  }
  update({ stage, turkey, farmers, score, combo, acornsLeft, alarm, flock, route, windScent, bannerText, bannerKind, mode, endOutcome }) {
    this.stageEl.textContent = `${stage.code} · ${stage.name.toUpperCase()}`;
    let h = ''; for (let i = 0; i < turkey.maxLives; i++) h += `<span class="heart-${i < turkey.lives ? 'full' : 'empty'}">&#9829;</span>`;
    this.heartsEl.innerHTML = h;
    if (alarm) { this.alarmEl.textContent = alarm.tier === 'LOCKDOWN' ? '! LOCKDOWN' : alarm.tier; this.alarmEl.className = `hud-pill alarm-pill alarm-${alarm.tier.toLowerCase()}`; }
    if (flock) { const tot = flock.cages.length || 2; this.flockEl.textContent = `FLOCK ${flock.rescuedCount}/${tot}${flock.shieldCharges > 0 ? ' ★' : ''}`; this.flockEl.classList.toggle('flock-full', flock.rescuedCount >= tot); }
    if (stage.theme === 'kitchen' || stage.theme === 'barn') this.routeEl.textContent = route ? route.badge : 'SMOKEHOUSE 2x';
    else if (windScent) this.routeEl.textContent = windScent.getLabel();
    const span = stage.length - stage.spawn.x - 50, frac = (mode === 'END' && endOutcome === 'escaped') ? 1 : Math.max(0, Math.min(1, (turkey.x - stage.spawn.x) / span));
    this.distValEl.textContent = `${Math.round(frac * stage.distanceMeters)} / ${stage.distanceMeters}m`;
    this.distFillEl.style.width = `${(frac * 100).toFixed(1)}%`;
    if (this.radarEl) {
      const pct = (x) => Math.max(2, Math.min(96, ((x - stage.spawn.x) / span) * 100)).toFixed(1);
      let p = ''; if (flock) for (const c of flock.cages) if (!c.freed) p += `<span class="pip pip-c" style="left:${pct(c.x)}%"></span>`;
      for (const f of farmers) if (!f.defeated) p += `<span class="pip pip-f" style="left:${pct(f.x)}%"></span>`;
      this.radarEl.innerHTML = `${p}<span class="pip pip-t" style="left:${(frac * 96 + 2).toFixed(1)}%"></span>`;
    }
    this.scoreEl.textContent = score.toLocaleString('en-US'); this.comboEl.textContent = `x${combo}`;
    this.acornsEl.textContent = String(acornsLeft); this.dashFillEl.style.width = `${Math.round(turkey.dashStamina * 100)}%`;
    if (mode !== 'PLAY') { this.bannerEl.className = 'status-banner hidden'; return; }
    const chase = farmers.some((f) => f.state === 'CHASE'), inv = farmers.some((f) => f.state === 'INVESTIGATE'), srch = farmers.some((f) => f.state === 'SEARCH'), who = stage.theme === 'kitchen' ? 'CHEF JED' : 'FARMER JED';
    let text = bannerText, kind = bannerKind;
    if (!text) {
      if (turkey.hiddenIn) { text = inv ? `HIDDEN IN COVER — ACORN DECOY LURED ${who} AWAY! FREE CAGED PIP [E]` : `HIDDEN IN COVER — COOLING ALARM (${alarm?.tier || 'CALM'})`; kind = 'stealth'; }
      else if (chase) { text = alarm?.tier === 'LOCKDOWN' ? `! LOCKDOWN CHASE — ${who} & 450°F OVENS AT FULL TEMPO! DASH [SHIFT] OR LURE [Q] !` : `! SPOTTED BY ${who} — DASH [SHIFT], LURE [Q], OR HIDE [E] !`; kind = 'danger'; }
      else if (inv) { text = `*CLACK!* ${who} IS INVESTIGATING YOUR ACORN DECOY — SLIP PAST!`; kind = 'warn'; }
      else if (srch) { text = `? ${who} IS SEARCHING — SLIP PAST !`; kind = 'warn'; }
    }
    this.bannerEl.textContent = text || ''; this.bannerEl.className = text ? `status-banner ${kind || 'warn'}` : 'status-banner hidden';
  }
}
