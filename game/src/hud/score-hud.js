// Live HUD sync: stage badge, heart lives, escape progress bar, score/combo, dash meter, and status alerts.

export class ScoreHud {
  constructor() {
    this.stageEl = document.getElementById('hud-stage');
    this.heartsEl = document.getElementById('hud-hearts');
    this.distValEl = document.getElementById('hud-dist-val');
    this.distFillEl = document.getElementById('hud-dist-fill');
    this.scoreEl = document.getElementById('hud-score');
    this.comboEl = document.getElementById('hud-combo');
    this.dashFillEl = document.getElementById('hud-dash-fill');
    this.bannerEl = document.getElementById('status-banner');
  }

  update({ stage, turkey, farmers, score, combo, bannerText, bannerKind, mode, endOutcome }) {
    this.stageEl.textContent = `${stage.code} · ${stage.name.toUpperCase()}`;

    // Render crisp heart lives
    let heartsHtml = '';
    for (let i = 0; i < turkey.maxLives; i++) {
      heartsHtml += i < turkey.lives
        ? '<span class="heart-full">&#9829;</span>'
        : '<span class="heart-empty">&#9829;</span>';
    }
    this.heartsEl.innerHTML = heartsHtml;

    const frac = (mode === 'END' && endOutcome === 'escaped')
      ? 1
      : Math.max(0, Math.min(1, (turkey.x - stage.spawn.x) / (stage.length - stage.spawn.x - 50)));
    const meters = Math.round(frac * stage.distanceMeters);
    this.distValEl.textContent = `${meters} / ${stage.distanceMeters}m`;
    this.distFillEl.style.width = `${(frac * 100).toFixed(1)}%`;

    this.scoreEl.textContent = score.toLocaleString('en-US');
    this.comboEl.textContent = `x${combo}`;
    this.dashFillEl.style.width = `${Math.round(turkey.dashStamina * 100)}%`;

    if (mode !== 'PLAY') {
      this.bannerEl.className = 'status-banner hidden';
      return;
    }

    const chasing = farmers.some((f) => f.state === 'CHASE');
    const searching = farmers.some((f) => f.state === 'SEARCH');

    let text = bannerText;
    let kind = bannerKind;
    if (!text) {
      if (turkey.hiddenIn) {
        text = 'HIDDEN IN COVER — FARMER JED CANNOT SEE YOU';
        kind = 'stealth';
      } else if (chasing) {
        text = '! SPOTTED BY FARMER JED — DASH [SHIFT] OR HIDE [E] !';
        kind = 'danger';
      } else if (searching) {
        text = '? FARMER JED IS SEARCHING — SLIP PAST !';
        kind = 'warn';
      }
    }

    if (text) {
      this.bannerEl.textContent = text;
      this.bannerEl.className = `status-banner ${kind || 'warn'}`;
    } else {
      this.bannerEl.className = 'status-banner hidden';
    }
  }
}
