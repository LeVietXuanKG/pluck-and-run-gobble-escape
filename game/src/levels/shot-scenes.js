// Deterministic showcase scenes (?shot=kitchen|title|cornfield|escaped|caught).

export function applyShowcaseShot(g, shot) {
  g.shotFrozen = true; g.titleOverlay.classList.add('hidden'); g.endOverlay.classList.add('hidden');
  const root = document.getElementById('game-root');
  if (shot === 'kitchen') {
    root.classList.remove('mode-title'); g.perks.reset(); g.perks.addPerk('greased-feathers'); g.routes.setRoute('smokehouse'); g.loadStage(3, false);
    Object.assign(g, { mode: 'PLAY', score: 6840, combo: 5, cornCollected: 18, nearMisses: 7, simTime: 1.95 }); g.lures.acornsLeft = 2;
    Object.assign(g.turkey, { x: 3095, y: 342, z: 58, facing: 1, dashTimer: 0.16, dashStamina: 0.8, emote: 'GOBBLE!!', emoteTimer: 1 });
    g.alarm.setDeterministic(86); g.flock.setDeterministicRescued(2, g.turkey.x, g.turkey.y, g.turkey.z, [[-96, 36], [-152, 54]]);
    Object.assign(g.farmers[2], { x: 2630, y: 368, angle: -0.08, state: 'CHASE', shout: 'INTO THE OVEN!' });
    g.hazards.ovens[3].blastState = 'fire'; g.hazards.ovens[4].blastState = 'fire';
    Object.assign(g.hazards.knives[4], { cx: 3095, cy: 428, rot: 0.24 }); Object.assign(g.hazards.knives[5], { cx: 3425, cy: 492, rot: -0.52 });
    g.hazards.spawnDeterministicFeathers(3015, 340, 12); g.hazards.spawnDeterministicEmbers(2895, 595, -1, 18); g.hazards.spawnDeterministicEmbers(3265, 198, 1, 18);
    g.hazards.spawnPopup(3145, 478, '+960 CLOSE SHAVE!', '#52e087'); g.camX = Math.max(0, g.stage.length - 1280);
  } else if (shot === 'title') {
    g.perks.reset(); g.routes.reset(); g.loadStage(0, false); g.bestScore = 11420; g.simTime = 3.2;
    Object.assign(g.turkey, { x: 848, y: 352, z: 48, facing: 1, dashTimer: 0.16, emote: 'GOBBLE!!', emoteTimer: 1 });
    g.windScent.setDeterministic(1, 14, 848, 352); Object.assign(g.farmers[0], { x: 325, y: 374, angle: -0.04, state: 'CHASE', shout: 'CATCH THAT BIRD!' });
    Object.assign(g.hazards.knives[0], { cx: 668, cy: 388, rot: 0.34 }); g.hazards.spawnDeterministicFeathers(772, 354, 12);
    g.camX = 0; g.showTitle(); g.shotFrozen = true;
  } else if (shot === 'cornfield' || shot === 'farmyard') {
    root.classList.remove('mode-title'); g.perks.reset(); g.routes.setRoute('creek'); g.loadStage(1, false);
    Object.assign(g, { mode: 'PLAY', score: 3420, combo: 4, simTime: 2.4 }); g.lures.acornsLeft = 4;
    const spot = g.stage.hidingSpots[1]; Object.assign(g.turkey, { x: spot.x, y: spot.y + 4, hiddenIn: spot, dashStamina: 0.94 });
    g.alarm.setDeterministic(44); g.windScent.setDeterministic(1, 14, spot.x, spot.y);
    Object.assign(g.flock.cages[0], { freed: false, x: 1735, y: 535 });
    Object.assign(g.farmers[0], { x: 905, y: 440, angle: 0.11, state: 'INVESTIGATE', shout: 'WHAT WAS THAT?' }); Object.assign(g.farmers[1], { x: 2420, y: 400 });
    g.lures.placeDeterministicLure(1275, 535, 0.45); Object.assign(g.hazards.knives[1], { cx: 1412, cy: 360, rot: 0.52 });
    g.hazards.ovens[0].blastState = 'fire'; g.hazards.spawnDeterministicEmbers(1180, 198, 1, 16); g.camX = 640;
  } else if (shot === 'escaped') {
    root.classList.remove('mode-title'); g.perks.reset(); g.perks.addPerk('greased-feathers'); g.perks.addPerk('double-flutter');
    g.routes.setRoute('smokehouse'); g.loadStage(3, false);
    Object.assign(g, { score: 6840, combo: 5, cornCollected: 24, nearMisses: 9, luresUsed: 2, stageTime: 39.4, simTime: 39.4 });
    Object.assign(g.turkey, { x: 3375, y: 424, z: 52, facing: 1, emote: 'FREE AT LAST!', emoteTimer: 2 });
    g.alarm.setDeterministic(88); g.flock.setDeterministicRescued(2, g.turkey.x, g.turkey.y, g.turkey.z, [[-68, 42], [-116, 66]]);
    for (const p of g.hazards.pickups) p.collected = true;
    Object.assign(g.farmers[2], { x: 3115, y: 435, state: 'CHASE', defeated: true, shout: 'NOOO! MY DINNER!', angle: -0.05 });
    g.hazards.ovens[4].blastState = 'fire'; Object.assign(g.hazards.knives[4], { cx: 3095, cy: 238, rot: 1.45 }); Object.assign(g.hazards.knives[5], { cx: 3300, cy: 558, rot: -0.45 });
    g.hazards.spawnDeterministicFeathers(3325, 425, 14); g.camX = Math.max(0, g.stage.length - 1280); g.finishRun('escaped'); g.shotFrozen = true;
  } else if (shot === 'caught') {
    root.classList.remove('mode-title'); g.loadStage(3, false);
    Object.assign(g, { score: 2940, combo: 1, stageTime: 24.8, simTime: 24.8 });
    Object.assign(g.turkey, { x: 3255, y: 410, z: 0, lives: 0, emote: 'SQUAWK!' });
    Object.assign(g.farmers[2], { x: 3190, y: 415, angle: 0, state: 'CHASE', shout: 'DINNER TIME!' });
    g.camX = Math.max(0, g.stage.length - 1280); g.finishRun('caught', 'SCORCHED BY THE 450°F ROASTING OVEN'); g.shotFrozen = true;
  }
}
