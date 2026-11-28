// Between-stage risk-reward Escape Route forks: Smokehouse Shortcut vs Misty Creek Detour.

export const ESCAPE_ROUTES = [
  {
    id: 'smokehouse',
    name: 'Smokehouse Shortcut',
    badge: 'SMOKEHOUSE 2x',
    tag: 'HIGH RISK · 2x SCORE',
    short: '2x score & extra cranberries, but +18% oven/knife tempo',
    scoreMult: 2.0,
    ovenTempoMult: 1.18,
    knifeTempoMult: 1.14,
    farmerVisionMult: 1.08,
    bonusAcorns: 0,
    windMaskMult: 1.0,
  },
  {
    id: 'creek',
    name: 'Misty Creek Detour',
    badge: 'CREEK STEALTH',
    tag: 'STEALTH · +2 LURES',
    short: '+2 Acorn Lures, wind masks footsteps (-22% hearing), calm patrols',
    scoreMult: 1.25,
    ovenTempoMult: 0.90,
    knifeTempoMult: 0.92,
    farmerVisionMult: 0.90,
    bonusAcorns: 2,
    windMaskMult: 0.78,
  },
];

export class RouteChoiceDirector {
  constructor() {
    this.activeRouteId = 'smokehouse';
    this.pendingRouteId = 'smokehouse';
  }

  reset() {
    this.activeRouteId = 'smokehouse';
    this.pendingRouteId = 'smokehouse';
  }

  selectPending(id) {
    if (ESCAPE_ROUTES.some((r) => r.id === id)) this.pendingRouteId = id;
  }

  commitPending() {
    this.activeRouteId = this.pendingRouteId || 'smokehouse';
    return this.getActiveRoute();
  }

  setRoute(id) {
    if (ESCAPE_ROUTES.some((r) => r.id === id)) {
      this.activeRouteId = id;
      this.pendingRouteId = id;
    }
  }

  getActiveRoute() {
    return ESCAPE_ROUTES.find((r) => r.id === this.activeRouteId) || ESCAPE_ROUTES[0];
  }

  applyToModifiers(baseMods) {
    const r = this.getActiveRoute();
    return {
      ...baseMods,
      routeId: r.id,
      routeBadge: r.badge,
      scoreMult: (baseMods.scoreMult || 1) * r.scoreMult,
      ovenTempoMult: (baseMods.ovenTempoMult || 1) * r.ovenTempoMult,
      knifeTempoMult: (baseMods.knifeTempoMult || 1) * r.knifeTempoMult,
      visionMult: (baseMods.visionMult || 1) * r.farmerVisionMult,
      hearingMult: (baseMods.hearingMult || 1) * r.windMaskMult,
      bonusAcorns: (baseMods.bonusAcorns || 0) + r.bonusAcorns,
    };
  }
}
