// Between-stage Escape Perks, 3-Star Stage Mastery, and Unlockable Run Feats for high replay value.

export const ESCAPE_PERKS = [
  {
    id: 'greased-feathers',
    name: 'Greased Feathers',
    tag: 'MOBILITY',
    short: 'No gravy slowdown +12% sprint',
    apply: (mods) => { mods.ignoreGravy = true; mods.speedMult *= 1.12; },
  },
  {
    id: 'silent-strut',
    name: 'Silent Strut',
    tag: 'STEALTH',
    short: '-35% farmer hearing & faster hide',
    apply: (mods) => { mods.hearingMult *= 0.65; mods.visionMult *= 0.88; },
  },
  {
    id: 'double-flutter',
    name: 'Double Flutter',
    tag: 'AGILITY',
    short: 'Extra mid-air wing flap over knives',
    apply: (mods) => { mods.doubleJump = true; },
  },
  {
    id: 'acorn-pouch',
    name: 'Acorn Satchel',
    tag: 'TRICKERY',
    short: '+2 Acorn Lures & wider distraction',
    apply: (mods) => { mods.bonusAcorns += 2; },
  },
  {
    id: 'turbo-plume',
    name: 'Turbo Plumes',
    tag: 'DASH',
    short: '+45% faster feather-dash recharge',
    apply: (mods) => { mods.dashRegenMult *= 1.45; },
  },
  {
    id: 'lucky-wishbone',
    name: 'Lucky Wishbone',
    tag: 'SURVIVAL',
    short: '+1 Heart life & longer graze bonus',
    apply: (mods) => { mods.bonusLives += 1; },
  },
];

export class PerkRegistry {
  constructor() {
    this.activeIds = [];
  }

  reset() {
    this.activeIds = [];
  }

  addPerk(id) {
    if (!this.activeIds.includes(id)) this.activeIds.push(id);
  }

  getActivePerks() {
    return this.activeIds
      .map((id) => ESCAPE_PERKS.find((p) => p.id === id))
      .filter(Boolean);
  }

  computeModifiers() {
    const mods = {
      speedMult: 1,
      ignoreGravy: false,
      hearingMult: 1,
      visionMult: 1,
      doubleJump: false,
      bonusAcorns: 0,
      dashRegenMult: 1,
      bonusLives: 0,
    };
    for (const perk of this.getActivePerks()) {
      perk.apply(mods);
    }
    return mods;
  }

  pickOfferChoices(seedIndex = 0) {
    const available = ESCAPE_PERKS.filter((p) => !this.activeIds.includes(p.id));
    if (available.length <= 3) return available;
    const out = [];
    for (let i = 0; i < 3; i++) {
      out.push(available[(seedIndex * 2 + i) % available.length]);
    }
    return out;
  }
}

export function evaluateStageFeats({ escaped, lives, maxLives, nearMisses, luresUsed, cornCollected, stageTime, rescuedCount = 0, peakAlarm = 'CALM' }) {
  const feats = [];
  if (escaped && rescuedCount >= 2) feats.push({ label: 'FLOCK SAVIOR', tone: 'good' });
  if (escaped && lives === maxLives) feats.push({ label: 'UNSCORCHED', tone: 'good' });
  if (escaped && peakAlarm === 'LOCKDOWN') feats.push({ label: 'LOCKDOWN BREAKER', tone: 'gold' });
  if (nearMisses >= 4) feats.push({ label: 'CLOSE-SHAVE ACE', tone: 'gold' });
  if (luresUsed >= 1) feats.push({ label: 'ACORN TRICKSTER', tone: 'gold' });
  if (cornCollected >= 8) feats.push({ label: 'HARVEST FORAGER', tone: 'good' });
  if (escaped && stageTime <= 45) feats.push({ label: 'TURBO GOBBLER', tone: 'gold' });
  return feats.slice(0, 4);
}

export function computeStarRating({ escaped, lives, maxLives, score }) {
  if (!escaped) return 0;
  let stars = 1;
  if (lives >= maxLives - 1 && score >= 2000) stars = 2;
  if (lives === maxLives && score >= 3500) stars = 3;
  return stars;
}
