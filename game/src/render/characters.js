// Expressive hand-inked storybook character art: Barnaby the Turkey, Farmer Jed (with glowing
// brass lantern vision cone & comic defeated pose), forged steel Carving Knives, and particles.

export function drawFarmerVisionCone(ctx, farmer) {
  if (farmer.defeated) return;
  ctx.save();
  ctx.translate(farmer.x, farmer.y);
  ctx.rotate(farmer.angle);

  const range = farmer.visionRange;
  const spread = 0.66;
  const grad = ctx.createRadialGradient(8, 0, 14, 0, 0, range);
  if (farmer.state === 'CHASE') {
    grad.addColorStop(0, 'rgba(255, 68, 48, 0.38)');
    grad.addColorStop(0.6, 'rgba(255, 58, 42, 0.16)');
    grad.addColorStop(1, 'rgba(255, 56, 46, 0.01)');
  } else if (farmer.state === 'SEARCH') {
    grad.addColorStop(0, 'rgba(255, 200, 62, 0.40)');
    grad.addColorStop(0.65, 'rgba(255, 184, 48, 0.16)');
    grad.addColorStop(1, 'rgba(255, 180, 48, 0.01)');
  } else {
    grad.addColorStop(0, 'rgba(255, 232, 134, 0.30)');
    grad.addColorStop(1, 'rgba(255, 224, 120, 0.01)');
  }

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, range, -spread, spread);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = farmer.state === 'CHASE' ? 'rgba(255, 92, 74, 0.62)' : 'rgba(255, 218, 108, 0.48)';
  ctx.lineWidth = 2;
  ctx.setLineDash(farmer.state === 'CHASE' ? [10, 6] : []);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

export function drawTurkey(ctx, turkey, time) {
  if (turkey.hiddenIn) return;
  if (turkey.invulnTimer > 0 && Math.floor(time * 16) % 2 === 0) return;

  ctx.save();
  // Dynamic ground contact shadow shrinks as Barnaby flutter-jumps higher
  const shadowScale = Math.max(0.42, 1 - turkey.z / 160);
  ctx.fillStyle = 'rgba(20, 10, 4, 0.34)';
  ctx.beginPath();
  ctx.ellipse(turkey.x, turkey.y + 19, 27 * shadowScale, 11 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();

  // Subtle golden jump-burst air ring beneath Barnaby when airborne
  if (turkey.z > 14) {
    ctx.strokeStyle = 'rgba(255, 236, 175, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(turkey.x, turkey.y + 14, 24, 8, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.translate(turkey.x, turkey.y - turkey.z);
  const bob = turkey.z > 1 ? 0 : Math.abs(Math.sin(turkey.runCycle)) * -5;
  ctx.translate(0, bob);
  // Subtle squash-and-stretch during jump or dash
  const sx = turkey.dashTimer > 0 ? 1.38 : turkey.z > 12 ? 1.24 : 1.30;
  const sy = turkey.dashTimer > 0 ? 1.22 : turkey.z > 12 ? 1.35 : 1.30;
  ctx.scale(turkey.facing * sx, sy);

  // Feather-Dash speed lines & golden burst aura
  if (turkey.dashTimer > 0 || turkey.speedBoostTimer > 0) {
    const aura = ctx.createRadialGradient(-10, 0, 4, -14, 0, 44);
    aura.addColorStop(0, 'rgba(255, 224, 104, 0.42)');
    aura.addColorStop(1, 'rgba(255, 165, 36, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.ellipse(-16, 0, 42, 26, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 244, 194, 0.78)';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    for (const [ly, lx] of [[-13, -46], [2, -52], [14, -42]]) {
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(lx + 20, ly);
      ctx.stroke();
    }
  }

  // Animated orange legs & three-toed turkey claws
  const legA = turkey.z > 6 ? 8 : Math.sin(turkey.runCycle) * 11;
  ctx.strokeStyle = '#f29418';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, 12); ctx.lineTo(-5 + legA, 24);
  ctx.moveTo(6, 12); ctx.lineTo(6 - legA, 24);
  ctx.stroke();
  // Little toes
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-5 + legA, 24); ctx.lineTo(-1 + legA, 26);
  ctx.moveTo(-5 + legA, 24); ctx.lineTo(-8 + legA, 26);
  ctx.moveTo(6 - legA, 24); ctx.lineTo(11 - legA, 26);
  ctx.moveTo(6 - legA, 24); ctx.lineTo(3 - legA, 26);
  ctx.stroke();

  // Iconic 9-Plume Wild-Turkey Autumn Tail Fan (with authentic dark sub-terminal band + cream tips!)
  const tailColors = ['#b32620', '#de5c1c', '#f5a928', '#993218', '#e66c1f', '#ffbe3d', '#993218', '#de5c1c', '#b32620'];
  for (let i = 0; i < 9; i++) {
    const ang = -2.55 + (i / 8) * 2.15 + Math.sin(time * 10 + i) * 0.045;
    ctx.save();
    ctx.translate(-9, -2);
    ctx.rotate(ang);
    ctx.fillStyle = tailColors[i];
    ctx.beginPath();
    ctx.ellipse(22, 0, 19, 6.8, 0, 0, Math.PI * 2);
    ctx.fill();
    // Dark chestnut sub-terminal bar
    ctx.fillStyle = '#3b1709';
    ctx.beginPath();
    ctx.ellipse(30, 0, 4.2, 5.4, 0, 0, Math.PI * 2);
    ctx.fill();
    // Cream-buff feather tip
    ctx.fillStyle = '#fff2cb';
    ctx.beginPath();
    ctx.ellipse(35.5, 0, 4.4, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#331407';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(22, 0, 19, 6.8, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Plump shaded chestnut body
  const bodyG = ctx.createRadialGradient(4, -5, 3, 0, 2, 24);
  bodyG.addColorStop(0, '#b86231');
  bodyG.addColorStop(0.55, '#823b19');
  bodyG.addColorStop(1, '#4c1e0b');
  ctx.fillStyle = bodyG;
  ctx.beginPath();
  ctx.ellipse(0, 2, 21.5, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2d1206';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Scalloped breast plumage detail arcs
  ctx.strokeStyle = 'rgba(255, 214, 158, 0.34)';
  ctx.lineWidth = 1.4;
  for (const [fx, fy] of [[5, -2], [11, 1], [6, 6], [12, 8]]) {
    ctx.beginPath();
    ctx.arc(fx, fy, 4.5, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }

  // Articulated flapping wing with primary feather scallops
  ctx.save();
  const flapAng = turkey.z > 2 ? -0.92 + Math.sin(time * 28) * 0.42 : Math.sin(turkey.runCycle) * 0.22;
  ctx.translate(-3, 0);
  ctx.rotate(flapAng);
  const wg = ctx.createLinearGradient(-16, -6, 10, 10);
  wg.addColorStop(0, '#783416');
  wg.addColorStop(1, '#471b09');
  ctx.fillStyle = wg;
  ctx.beginPath();
  ctx.ellipse(-4, 4, 15, 8.2, -0.24, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#260d04';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 212, 156, 0.35)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-12, 4); ctx.lineTo(-2, 6);
  ctx.moveTo(-8, 8); ctx.lineTo(2, 9);
  ctx.stroke();
  ctx.restore();

  // Neck & expressive head
  const headG = ctx.createRadialGradient(14, -15, 2, 16, -12, 13);
  headG.addColorStop(0, '#b55c2d');
  headG.addColorStop(1, '#6e2e13');
  ctx.fillStyle = headG;
  ctx.beginPath();
  ctx.arc(16, -12, 11.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2d1206';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Expressive beak (opens wide when Barnaby gobbles!)
  const shouting = Boolean(turkey.emote);
  ctx.fillStyle = '#ffd43b';
  ctx.strokeStyle = '#6e4507';
  ctx.lineWidth = 1.5;
  if (shouting) {
    // Upper beak
    ctx.beginPath();
    ctx.moveTo(25, -16); ctx.lineTo(37, -14); ctx.lineTo(25, -10.5); ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Open crimson mouth
    ctx.fillStyle = '#8f1b22';
    ctx.beginPath();
    ctx.moveTo(25, -11); ctx.lineTo(34, -10); ctx.lineTo(25, -7); ctx.closePath();
    ctx.fill();
    // Lower beak
    ctx.fillStyle = '#f2b824';
    ctx.beginPath();
    ctx.moveTo(25, -9.5); ctx.lineTo(35, -6); ctx.lineTo(25, -6); ctx.closePath();
    ctx.fill(); ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(25, -15); ctx.lineTo(36, -11); ctx.lineTo(25, -7); ctx.closePath();
    ctx.fill(); ctx.stroke();
  }

  // Glossy crimson wattle & bobbing snood
  ctx.fillStyle = '#e62430';
  ctx.beginPath();
  ctx.ellipse(23.5, -3.5, 4.2, 8.2, 0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(27, -14.5, 3.2, 5.8, -0.32, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 180, 186, 0.55)';
  ctx.beginPath();
  ctx.arc(22.5, -6, 1.4, 0, Math.PI * 2);
  ctx.fill();

  // Wide cartoon eye with bright catchlight & comic worried eyebrow
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(19, -15, 5.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2d1206';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.fillStyle = '#140c08';
  ctx.beginPath();
  ctx.arc(20.4, -15, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(19.5, -16.6, 1.2, 0, Math.PI * 2);
  ctx.fill();

  // Expressive raised eyebrow
  ctx.strokeStyle = '#2d1206';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(14.5, -21);
  ctx.quadraticCurveTo(18, -23.5, 22, -20.5);
  ctx.stroke();

  ctx.restore();

  // Crisp comic speech bubble above Barnaby
  if (turkey.emote) {
    drawComicBubble(ctx, turkey.x + 4, turkey.y - turkey.z - 58, turkey.emote, '#fff6de', '#2c1307');
  }
}

export function drawFarmer(ctx, farmer, time) {
  ctx.save();
  // Ground contact shadow
  ctx.fillStyle = 'rgba(20, 10, 4, 0.36)';
  ctx.beginPath();
  ctx.ellipse(farmer.x, farmer.y + 25, 27, 11.5, 0, 0, Math.PI * 2);
  ctx.fill();

  const facing = Math.cos(farmer.angle) >= 0 ? 1 : -1;
  const stride = farmer.defeated ? 0 : Math.sin(farmer.stepPhase) * 9;
  const bounce = farmer.defeated ? 0 : Math.abs(Math.cos(farmer.stepPhase)) * -4;

  ctx.translate(farmer.x, farmer.y + bounce);
  ctx.scale(facing * 1.26, 1.26);

  // Heavy mud-worn work boots with sole highlight
  ctx.fillStyle = '#331d10';
  ctx.strokeStyle = '#170b05';
  ctx.lineWidth = 1.8;
  for (const [bx] of [[-7 + stride], [8 - stride]]) {
    ctx.beginPath();
    ctx.ellipse(bx, 24, 9.5, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Back arm carrying glowing antique brass oil lantern
  ctx.save();
  ctx.translate(-21, 3);
  // Warm radial lantern light halo
  if (!farmer.defeated) {
    const halo = ctx.createRadialGradient(0, 2, 2, 0, 2, 30);
    halo.addColorStop(0, 'rgba(255, 224, 102, 0.58)');
    halo.addColorStop(1, 'rgba(255, 180, 48, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 2, 30, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffe578';
  ctx.beginPath();
  ctx.roundRect(-5, -5, 10, 13, 3);
  ctx.fill();
  ctx.strokeStyle = '#5c3810';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  // Lantern brass cap & handle loop
  ctx.fillStyle = '#8c5a1c';
  ctx.fillRect(-7, -8, 14, 3.5);
  ctx.fillRect(-7, 8, 14, 3);
  ctx.restore();

  // Rounded burly buffalo-plaid flannel torso (clean clip — ZERO stray square strokeRect!)
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-19, -12, 38, 33, 11);
  ctx.fillStyle = '#c83428';
  ctx.fill();
  ctx.clip();

  // Buffalo-plaid dark crosshatch stripes
  ctx.fillStyle = 'rgba(54, 12, 10, 0.32)';
  for (let px = -16; px <= 16; px += 10) ctx.fillRect(px, -14, 4, 38);
  for (let py = -10; py <= 16; py += 10) ctx.fillRect(-20, py, 42, 4);

  // Shaded indigo denim overalls + stitched front bib pocket
  const ovG = ctx.createLinearGradient(0, -10, 0, 22);
  ovG.addColorStop(0, '#36659c');
  ovG.addColorStop(1, '#1f3f66');
  ctx.fillStyle = ovG;
  ctx.beginPath();
  ctx.roundRect(-16, -2, 32, 24, 7);
  ctx.fill();
  ctx.fillRect(-13, -12, 6, 13);
  ctx.fillRect(7, -12, 6, 13);

  // Overall pocket & contrast gold stitching
  ctx.strokeStyle = 'rgba(255, 206, 94, 0.55)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(-7, 4, 14, 9);
  ctx.restore();

  // Clean unified rounded torso ink outline + shiny brass buttons
  ctx.strokeStyle = '#1f1008';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(-19, -12, 38, 33, 11);
  ctx.stroke();

  ctx.fillStyle = '#ffd43b';
  ctx.strokeStyle = '#6e4509';
  ctx.lineWidth = 1.2;
  for (const bx of [-10, 10]) {
    ctx.beginPath();
    ctx.arc(bx, 0, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Forward plaid arm + gleaming heavy carving knife (or fist raised when defeated!)
  ctx.save();
  const knifeSwing = farmer.defeated
    ? -1.15
    : farmer.state === 'CHASE'
      ? Math.sin(time * 16) * 0.42
      : 0.1;
  ctx.translate(17, -3);
  ctx.rotate(-0.42 + knifeSwing);
  // Flannel forearm sleeve + hand
  ctx.fillStyle = '#c83428';
  ctx.beginPath();
  ctx.roundRect(-5, -5, 11, 10, 4);
  ctx.fill();
  ctx.strokeStyle = '#241108';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.fillStyle = '#f2c09b';
  ctx.beginPath();
  ctx.arc(6, 0, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Carved walnut knife handle + gleaming steel blade
  ctx.fillStyle = '#5c3118';
  ctx.beginPath();
  ctx.roundRect(6, -3.5, 12, 7, 2);
  ctx.fill();
  const bg = ctx.createLinearGradient(18, -7, 46, 7);
  bg.addColorStop(0, '#d8e4ee');
  bg.addColorStop(0.5, '#ffffff');
  bg.addColorStop(1, '#8ea6bc');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.moveTo(18, -6);
  ctx.lineTo(46, -2);
  ctx.quadraticCurveTo(38, 8, 18, 6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2b3946';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.restore();

  // Expressive stern farmer face with shaded jaw & rosy cheeks
  const faceG = ctx.createRadialGradient(-3, -24, 2, 0, -21, 15);
  faceG.addColorStop(0, '#ffd4b3');
  faceG.addColorStop(1, '#dea27a');
  ctx.fillStyle = faceG;
  ctx.beginPath();
  ctx.arc(0, -21, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3d2010';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Rosy cheek flush
  ctx.fillStyle = 'rgba(232, 92, 74, 0.34)';
  ctx.beginPath();
  ctx.ellipse(-5, -18, 4.2, 2.8, 0, 0, Math.PI * 2);
  ctx.ellipse(9, -18, 3.6, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Glaring cartoon eyes (white sclera + pupil) & bushy angry brow
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(5, -22.5, 4.2, 3.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#180d07';
  ctx.beginPath();
  ctx.arc(6.2, -22.5, 2.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#472511';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-1, -28); ctx.lineTo(10.5, -24.5);
  ctx.stroke();

  // Curled chestnut handlebar mustache
  ctx.fillStyle = '#5c3016';
  ctx.beginPath();
  ctx.ellipse(2, -14.5, 8, 4, -0.15, 0, Math.PI * 2);
  ctx.ellipse(9, -14.5, 7, 3.8, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#33190a';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Woven golden straw hat (pops & tilts up in comic shock when defeated!)
  ctx.save();
  if (farmer.defeated) {
    ctx.translate(-3, -11);
    ctx.rotate(-0.26);
  }
  const hatG = ctx.createLinearGradient(-26, -38, 26, -28);
  hatG.addColorStop(0, '#f7d06b');
  hatG.addColorStop(1, '#cf9427');
  ctx.fillStyle = hatG;
  ctx.beginPath();
  ctx.ellipse(0, -32, 27, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#784c0e';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#f2c55a';
  ctx.beginPath();
  ctx.arc(0, -33.5, 14, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Crimson hat band
  ctx.fillStyle = '#d42c22';
  ctx.fillRect(-13.5, -36, 27, 4.5);
  ctx.restore();

  // Comic steam puff / shock lines above hat during angry chase or defeat
  if (farmer.defeated) {
    ctx.strokeStyle = '#ff6b4a';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(12, -46); ctx.lineTo(18, -54);
    ctx.moveTo(19, -40); ctx.lineTo(27, -44);
    ctx.stroke();
  } else if (farmer.state === 'CHASE') {
    ctx.fillStyle = 'rgba(255, 240, 224, 0.72)';
    const puff = Math.sin(time * 12) * 3;
    ctx.beginPath();
    ctx.arc(-18, -42 + puff, 5.5, 0, Math.PI * 2);
    ctx.arc(-24, -48 + puff, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  // Alert / Search Comic Speech Bubble above Farmer Jed
  const bubbleY = farmer.defeated ? farmer.y - 90 : farmer.y - 74;
  if (farmer.state === 'CHASE') {
    drawComicBubble(ctx, farmer.x, bubbleY, `! ${farmer.shout || 'SPOTTED!'}`, '#d92f26', '#ffffff');
  } else if (farmer.state === 'SEARCH') {
    drawComicBubble(ctx, farmer.x, bubbleY, '? SEARCHING...', '#ffbe3d', '#241205');
  }
}

export function drawCarvingKnife(ctx, knife, time) {
  ctx.save();
  // Subtle fair danger telegraph track
  if (knife.mode === 'sweep') {
    ctx.strokeStyle = 'rgba(255, 84, 70, 0.30)';
    ctx.lineWidth = 3.5;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(knife.x, knife.y - knife.ampY);
    ctx.lineTo(knife.x, knife.y + knife.ampY);
    ctx.stroke();
    ctx.setLineDash([]);
  } else if (knife.mode === 'spin') {
    ctx.strokeStyle = 'rgba(255, 84, 70, 0.28)';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.arc(knife.x, knife.y, knife.radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Crisp ground shadow
  ctx.fillStyle = 'rgba(20, 10, 4, 0.28)';
  ctx.beginPath();
  ctx.ellipse(knife.cx, knife.cy + 17, 30, 8.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(knife.cx, knife.cy);
  ctx.rotate(knife.rot);
  ctx.scale(1.12, 1.12);

  // Dynamic glowing crescent steel-slash motion arc
  const arcG = ctx.createLinearGradient(16, -28, 16, 28);
  arcG.addColorStop(0, 'rgba(255, 255, 255, 0)');
  arcG.addColorStop(0.5, 'rgba(255, 255, 255, 0.72)');
  arcG.addColorStop(1, 'rgba(255, 110, 88, 0.28)');
  ctx.strokeStyle = arcG;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, 0, 36, -0.78, 0.78);
  ctx.stroke();

  // Contoured riveted walnut handle + steel bolster
  ctx.fillStyle = '#5c2c12';
  ctx.beginPath();
  ctx.roundRect(-36, -7.5, 23, 15, 5);
  ctx.fill();
  ctx.strokeStyle = '#261106';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  ctx.fillStyle = '#ffd43b';
  for (const rx of [-30, -24, -18]) {
    ctx.beginPath();
    ctx.arc(rx, 0, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  // Forged steel bolster collar
  ctx.fillStyle = '#8fa4b8';
  ctx.fillRect(-14, -9.5, 5, 19);

  // Honed chef's carving blade with bevel highlight
  const bladeGrad = ctx.createLinearGradient(-9, -12, 42, 12);
  bladeGrad.addColorStop(0, '#c8d7e4');
  bladeGrad.addColorStop(0.45, '#ffffff');
  bladeGrad.addColorStop(0.75, '#dbe7f2');
  bladeGrad.addColorStop(1, '#8ea4ba');
  ctx.fillStyle = bladeGrad;
  ctx.beginPath();
  ctx.moveTo(-9, -10.5);
  ctx.lineTo(42, -2);
  ctx.quadraticCurveTo(28, 12.5, -9, 10.5);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#253340';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Razor edge bright highlight streak
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-6, 7.5);
  ctx.quadraticCurveTo(22, 8.5, 38, -1);
  ctx.stroke();

  // Star-shaped specular metallic glint
  if (Math.sin(time * 8 + knife.x) > -0.1) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(20, -9); ctx.lineTo(22, -4); ctx.lineTo(27, -2);
    ctx.lineTo(22, 0); ctx.lineTo(20, 5); ctx.lineTo(18, 0);
    ctx.lineTo(13, -2); ctx.lineTo(18, -4); ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export function drawParticles(ctx, particles) {
  for (const pt of particles) {
    const life = 1 - pt.age / pt.maxAge;
    ctx.save();
    ctx.globalAlpha = Math.max(0, life);
    ctx.translate(pt.x, pt.y);
    ctx.rotate(pt.rot);
    ctx.fillStyle = pt.color;
    if (pt.kind === 'feather') {
      ctx.beginPath();
      ctx.ellipse(0, 0, pt.size * 1.45, pt.size * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(54, 22, 8, 0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-pt.size * 1.2, 0);
      ctx.lineTo(pt.size * 1.2, 0);
      ctx.stroke();
    } else if (pt.kind === 'confetti') {
      ctx.fillRect(-pt.size * 0.6, -pt.size * 0.35, pt.size * 1.2, pt.size * 0.7);
    } else {
      ctx.shadowColor = pt.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(0, 0, pt.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }
    ctx.restore();
  }
}

function drawComicBubble(ctx, x, y, text, bg, fg) {
  ctx.save();
  ctx.font = 'bold 12px Consolas, monospace';
  const w = ctx.measureText(text).width + 22;
  ctx.shadowColor = 'rgba(0, 0, 0, 0.38)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 3;
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(x - w * 0.5, y - 14, w, 26, 11);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = '#1f1008';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Speech pointer
  ctx.beginPath();
  ctx.moveTo(x - 6, y + 11.5);
  ctx.lineTo(x, y + 19.5);
  ctx.lineTo(x + 6, y + 11.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Clean interior blend over pointer seam
  ctx.fillRect(x - 5, y + 9, 10, 4);

  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.fillText(text, x, y + 3);
  ctx.restore();
}
