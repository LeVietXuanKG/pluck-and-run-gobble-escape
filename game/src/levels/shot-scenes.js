// Deterministic showcase scenes (?shot=kitchen|title|cornfield|escaped|caught) rendered by live game entities.

export function applyShowcaseShot(game, shot) {
  game.shotFrozen = true;
  game.titleOverlay.classList.add('hidden');
  game.endOverlay.classList.add('hidden');
  const root = document.getElementById('game-root');

  if (shot === 'kitchen') {
    root.classList.remove('mode-title');
    game.perks.reset(); game.perks.addPerk('greased-feathers'); game.routes.setRoute('smokehouse');
    game.loadStage(3, false);
    Object.assign(game, { mode: 'PLAY', score: 6840, combo: 5, cornCollected: 18, nearMisses: 7, simTime: 1.95 });
    game.lures.acornsLeft = 2;
    Object.assign(game.turkey, { x: 3095, y: 342, z: 58, facing: 1, dashTimer: 0.16, dashStamina: 0.80, emote: 'GOBBLE!!', emoteTimer: 1.0 });
    game.alarm.setDeterministic(86);
    game.flock.setDeterministicRescued(2, game.turkey.x, game.turkey.y, game.turkey.z, [[-96, 36], [-152, 54]]);
    Object.assign(game.farmers[2], { x: 2630, y: 368, angle: -0.08, state: 'CHASE', shout: 'INTO THE OVEN!' });
    game.hazards.ovens[3].blastState = 'fire'; game.hazards.ovens[4].blastState = 'fire';
    Object.assign(game.hazards.knives[4], { cx: 3095, cy: 428, rot: 0.24 });
    Object.assign(game.hazards.knives[5], { cx: 3425, cy: 492, rot: -0.52 });
    game.hazards.spawnDeterministicFeathers(3015, 340, 12);
    game.hazards.spawnDeterministicEmbers(2895, 595, -1, 14);
    game.hazards.spawnDeterministicEmbers(3265, 198, 1, 14);
    game.hazards.spawnPopup(3145, 478, '+960 CLOSE SHAVE!', '#52e087');
    game.camX = Math.max(0, game.stage.length - 1280);
  } else if (shot === 'title') {
    game.perks.reset(); game.routes.reset(); game.loadStage(0, false);
    game.bestScore = 11420; game.simTime = 3.2;
    Object.assign(game.turkey, { x: 848, y: 352, z: 48, facing: 1, dashTimer: 0.16, emote: 'GOBBLE!!', emoteTimer: 1.0 });
    game.windScent.setDeterministic(1, 14, 848, 352);
    Object.assign(game.farmers[0], { x: 325, y: 374, angle: -0.04, state: 'CHASE', shout: 'CATCH THAT BIRD!' });
    Object.assign(game.hazards.knives[0], { cx: 668, cy: 388, rot: 0.34 });
    game.hazards.spawnDeterministicFeathers(772, 354, 12);
    game.camX = 0; game.showTitle(); game.shotFrozen = true;
  } else if (shot === 'cornfield' || shot === 'farmyard') {
    root.classList.remove('mode-title');
    game.perks.reset(); game.routes.setRoute('creek'); game.loadStage(1, false);
    Object.assign(game, { mode: 'PLAY', score: 3420, combo: 4, simTime: 2.4 });
    game.lures.acornsLeft = 4;
    const spot = game.stage.hidingSpots[1];
    Object.assign(game.turkey, { x: spot.x, y: spot.y + 4, hiddenIn: spot, dashStamina: 0.94 });
    game.alarm.setDeterministic(44); game.windScent.setDeterministic(1, 14, spot.x, spot.y);
    Object.assign(game.flock.cages[0], { freed: false, x: 1735, y: 535 });
    Object.assign(game.farmers[0], { x: 905, y: 440, angle: 0.11, state: 'INVESTIGATE', shout: 'WHAT WAS THAT?' });
    Object.assign(game.farmers[1], { x: 2420, y: 400 });
    game.lures.placeDeterministicLure(1275, 535, 0.45);
    Object.assign(game.hazards.knives[1], { cx: 1412, cy: 360, rot: 0.52 });
    game.hazards.ovens[0].blastState = 'fire';
    game.hazards.spawnDeterministicEmbers(1180, 198, 1, 12);
    game.camX = 640;
  } else if (shot === 'escaped') {
    root.classList.remove('mode-title');
    game.perks.reset(); game.perks.addPerk('greased-feathers'); game.perks.addPerk('double-flutter');
    game.routes.setRoute('smokehouse'); game.loadStage(3, false);
    Object.assign(game, { score: 6840, combo: 5, cornCollected: 24, nearMisses: 9, luresUsed: 2, stageTime: 39.4, simTime: 39.4 });
    Object.assign(game.turkey, { x: 3395, y: 432, z: 48, facing: 1, emote: 'FREE AT LAST!', emoteTimer: 2.0 });
    game.alarm.setDeterministic(88);
    game.flock.setDeterministicRescued(2, game.turkey.x, game.turkey.y, game.turkey.z, [[-68, 42], [-116, 66]]);
    for (const p of game.hazards.pickups) p.collected = true;
    Object.assign(game.farmers[2], { x: 3115, y: 435, state: 'CHASE', defeated: true, shout: 'NOOO! MY DINNER!', angle: -0.05 });
    game.hazards.ovens[4].blastState = 'fire';
    Object.assign(game.hazards.knives[4], { cx: 3095, cy: 238, rot: 1.45 });
    Object.assign(game.hazards.knives[5], { cx: 3300, cy: 558, rot: -0.45 });
    game.hazards.spawnDeterministicFeathers(3325, 425, 14);
    game.camX = Math.max(0, game.stage.length - 1280);
    game.finishRun('escaped'); game.shotFrozen = true;
  } else if (shot === 'caught') {
    root.classList.remove('mode-title');
    game.loadStage(3, false);
    Object.assign(game, { score: 2940, combo: 1, stageTime: 24.8, simTime: 24.8 });
    Object.assign(game.turkey, { x: 3255, y: 410, z: 0, lives: 0, emote: 'SQUAWK!' });
    Object.assign(game.farmers[2], { x: 3190, y: 415, angle: 0, state: 'CHASE', shout: 'DINNER TIME!' });
    game.camX = Math.max(0, game.stage.length - 1280);
    game.finishRun('caught', 'SCORCHED BY THE 450°F ROASTING OVEN'); game.shotFrozen = true;
  }
}
