// Streamlined high-contrast arcade HUD sync: stage badge, ruby hearts, Farm Alarm badge,
// center route/wind + escape progress bar, bold score/combo, unified tactical tray, and status banner.

export class ScoreHud {
  constructor() {
    const byId = (id) => document.getElementById(id);
    this.stageEl = byId('hud-stage'); this.heartsEl = byId('hud-hearts'); this.alarmEl = byId('hud-alarm');
    this.flockEl = byId('hud-flock'); this.routeEl = byId('hud-route'); this.distValEl = byId('hud-dist-val');
    this.distFillEl = byId('hud-dist-fill'); this.scoreEl = byId('hud-score'); this.comboEl = byId('hud-combo');
    this.acornsEl = byId('hud-acorns'); this.dashFillEl = byId('hud-dash-fill'); this.bannerEl = byId('status-banner');
  }

  update({ stage, turkey, farmers, score, combo, acornsLeft, alarm, flock, route, windScent, bannerText, bannerKind, mode, endOutcome }) {
    this.stageEl.textContent = `${stage.code} · ${stage.name.toUpperCase()}`;
    let heartsHtml = '';
    for (let i = 0; i < turkey.maxLives; i++) heartsHtml += i < turkey.lives ? '<span class="heart-full">&#9829;</span>' : '<span class="heart-empty">&#9829;</span>';
    this.heartsEl.innerHTML = heartsHtml;

    if (alarm) {
      this.alarmEl.textContent = alarm.tier === 'LOCKDOWN' ? '! LOCKDOWN' : alarm.tier;
      this.alarmEl.className = `hud-pill alarm-pill alarm-${alarm.tier.toLowerCase()}`;
    }
    if (flock) {
      const total = flock.cages.length || 2;
      this.flockEl.textContent = `FLOCK ${flock.rescuedCount}/${total}${flock.shieldCharges > 0 ? ' ★' : ''}`;
      this.flockEl.classList.toggle('flock-full', flock.rescuedCount >= total);
    }
    if (stage.theme === 'kitchen' || stage.theme === 'barn') this.routeEl.textContent = route ? route.badge : 'SMOKEHOUSE 2x';
    else if (windScent) this.routeEl.textContent = windScent.getLabel();

    const frac = (mode === 'END' && endOutcome === 'escaped') ? 1 : Math.max(0, Math.min(1, (turkey.x - stage.spawn.x) / (stage.length - stage.spawn.x - 50)));
    this.distValEl.textContent = `${Math.round(frac * stage.distanceMeters)} / ${stage.distanceMeters}m`;
    this.distFillEl.style.width = `${(frac * 100).toFixed(1)}%`;

    this.scoreEl.textContent = score.toLocaleString('en-US');
    this.comboEl.textContent = `x${combo}`;
    this.acornsEl.textContent = String(acornsLeft);
    this.dashFillEl.style.width = `${Math.round(turkey.dashStamina * 100)}%`;

    if (mode !== 'PLAY') { this.bannerEl.className = 'status-banner hidden'; return; }
    const chasing = farmers.some((f) => f.state === 'CHASE');
    const investigating = farmers.some((f) => f.state === 'INVESTIGATE');
    const searching = farmers.some((f) => f.state === 'SEARCH');
    const who = stage.theme === 'kitchen' ? 'CHEF JED' : 'FARMER JED';

    let text = bannerText, kind = bannerKind;
    if (!text) {
      if (turkey.hiddenIn) {
        text = investigating ? `HIDDEN IN COVER — ACORN DECOY LURED ${who} AWAY! FREE CAGED PIP [E]` : `HIDDEN IN COVER — COOLING ALARM (${alarm?.tier || 'CALM'})`;
        kind = 'stealth';
      } else if (chasing) {
        text = alarm?.tier === 'LOCKDOWN'
          ? `! LOCKDOWN CHASE — ${who} & 450°F OVENS AT FULL TEMPO! DASH [SHIFT] OR LURE [Q] !`
          : `! SPOTTED BY ${who} — DASH [SHIFT], LURE [Q], OR HIDE [E] !`;
        kind = 'danger';
      } else if (investigating) { text = `*CLACK!* ${who} IS INVESTIGATING YOUR ACORN DECOY — SLIP PAST!`; kind = 'warn'; }
      else if (searching) { text = `? ${who} IS SEARCHING — SLIP PAST !`; kind = 'warn'; }
    }
    this.bannerEl.textContent = text || '';
    this.bannerEl.className = text ? `status-banner ${kind || 'warn'}` : 'status-banner hidden';
  }
}
