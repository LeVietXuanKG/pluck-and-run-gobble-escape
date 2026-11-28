// Remastered hand-inked storybook character art: Barnaby the Turkey (11-plume scalloped tail,
// feathered flapping wing, streaming pilgrim bandana, ivory rim pop), Farmer / Chef Jed
// (raycast-occluded lantern sight cone, tall toque, 2-prong fork), forged steel Carving Knives
// with crimson-gold motion arcs, feathers/confetti particles, and comic score popups.

import { computeVisionPolygon } from '../systems/stealth-raycast.js';

const TAU = Math.PI * 2;
const dot = (c, x, y, r, f, s, lw = 1.8) => { c.beginPath(); c.arc(x, y, r, 0, TAU); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = lw; c.stroke(); } };
const oval = (c, x, y, rx, ry, rot, f, s, lw = 1.8) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = lw; c.stroke(); } };
const rrect = (c, x, y, w, h, r, f, s, lw = 2) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = lw; c.stroke(); } };
const lGrad = (c, x0, y0, x1, y1, stops) => { const g = c.createLinearGradient(x0, y0, x1, y1); for (const [t, k] of stops) g.addColorStop(t, k); return g; };
const rGrad = (c, x0, y0, r0, x1, y1, r1, stops) => { const g = c.createRadialGradient(x0, y0, r0, x1, y1, r1); for (const [t, k] of stops) g.addColorStop(t, k); return g; };

export function drawFarmerVisionCone(ctx, farmer, obstacles = []) {
  if (farmer.defeated) return;
  ctx.save();
  const range = farmer.visionRange;
  const pts = computeVisionPolygon(farmer.x, farmer.y, farmer.angle, 0.66, range, obstacles, 40);
  const stops = farmer.state === 'CHASE'
    ? [[0, 'rgba(255,62,42,0.46)'], [0.58, 'rgba(255,54,38,0.22)'], [1, 'rgba(255,52,40,0.03)']]
    : (farmer.state === 'SEARCH' || farmer.state === 'INVESTIGATE')
      ? [[0, 'rgba(255,204,62,0.48)'], [0.62, 'rgba(255,184,48,0.22)'], [1, 'rgba(255,180,48,0.03)']]
      : [[0, 'rgba(255,234,136,0.36)'], [0.65, 'rgba(255,224,120,0.15)'], [1, 'rgba(255,224,120,0.02)']];

  ctx.fillStyle = rGrad(ctx, farmer.x, farmer.y, 14, farmer.x, farmer.y, range, stops);
  ctx.beginPath();
  ctx.moveTo(farmer.x, farmer.y);
  for (const pt of pts) ctx.lineTo(pt.x, pt.y);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = farmer.state === 'CHASE' ? 'rgba(255,108,86,0.82)' : (farmer.state === 'INVESTIGATE' || farmer.state === 'SEARCH') ? 'rgba(255,216,92,0.82)' : 'rgba(255,228,132,0.58)';
  ctx.lineWidth = 2.4;
  ctx.setLineDash(farmer.state === 'CHASE' ? [10, 6] : []);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.strokeStyle = farmer.state === 'CHASE' ? 'rgba(255,228,210,0.92)' : 'rgba(255,250,206,0.92)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  let drawing = false;
  for (const pt of pts) {
    if (pt.hit) { if (!drawing) { ctx.moveTo(pt.x, pt.y); drawing = true; } else ctx.lineTo(pt.x, pt.y); }
    else drawing = false;
  }
  ctx.stroke();
  ctx.restore();
}

export function drawTurkey(ctx, turkey, time) {
  if (turkey.hiddenIn) return;
  if (turkey.invulnTimer > 0 && Math.floor(time * 16) % 2 === 0) return;
  ctx.save();
  const s = Math.max(0.42, 1 - turkey.z / 165);
  oval(ctx, turkey.x, turkey.y + 22, 32 * s, 13 * s, 0, 'rgba(18,8,3,0.42)');
  if (turkey.z > 14) oval(ctx, turkey.x, turkey.y + 17, 29, 10, 0, null, 'rgba(255,240,178,0.68)', 2.4);

  ctx.translate(turkey.x, turkey.y - turkey.z + (turkey.z > 1 ? 0 : Math.abs(Math.sin(turkey.runCycle)) * -6));
  const sx = turkey.dashTimer > 0 ? 1.50 : turkey.z > 12 ? 1.38 : 1.44;
  const sy = turkey.dashTimer > 0 ? 1.34 : turkey.z > 12 ? 1.48 : 1.44;
  ctx.scale(turkey.facing * sx, sy);

  // Subtle golden storybook backlight halo so Barnaby pops cleanly off any tile/meadow at 300px
  oval(ctx, -4, -2, 46, 34, 0, rGrad(ctx, 0, -2, 6, -4, -2, 46, [
    [0, turkey.dashTimer > 0 ? 'rgba(255,228,112,0.52)' : 'rgba(255,244,200,0.28)'],
    [1, 'rgba(255,180,52,0)'],
  ]));
  if (turkey.dashTimer > 0 || turkey.speedBoostTimer > 0) {
    ctx.strokeStyle = 'rgba(255,248,208,0.92)'; ctx.lineWidth = 2.8; ctx.lineCap = 'round';
    for (const [ly, lx] of [[-15, -52], [2, -60], [16, -48]]) { ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + 24, ly); ctx.stroke(); }
  }

  // Expressive sprinting legs
  const legA = turkey.z > 6 ? 10 : Math.sin(turkey.runCycle) * 12;
  ctx.strokeStyle = '#f59f1a'; ctx.lineWidth = 4.2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, 12); ctx.lineTo(-5 + legA, 25); ctx.moveTo(6, 12); ctx.lineTo(6 - legA, 25); ctx.stroke();
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-5 + legA, 25); ctx.lineTo(-1 + legA, 27); ctx.moveTo(-5 + legA, 25); ctx.lineTo(-9 + legA, 27);
  ctx.moveTo(6 - legA, 25); ctx.lineTo(11 - legA, 27); ctx.moveTo(6 - legA, 25); ctx.lineTo(3 - legA, 27);
  ctx.stroke();

  // 11-plume scalloped autumn tail fan with ivory-gold tips
  const tailPal = ['#b8231d', '#df5a18', '#f5ab24', '#9e2e16', '#e86f1e', '#ffc940', '#e86f1e', '#9e2e16', '#f5ab24', '#df5a18', '#b8231d'];
  for (let i = 0; i < 11; i++) {
    ctx.save();
    ctx.translate(-9, -2);
    ctx.rotate(-2.62 + (i / 10) * 2.24 + Math.sin(time * 10 + i) * 0.04);
    oval(ctx, 23, 0, 20.5, 6.8, 0, tailPal[i]);
    oval(ctx, 31.5, 0, 4.4, 5.4, 0, '#3a1608');
    oval(ctx, 37.2, 0, 4.6, 4.2, 0, '#fff4cf');
    oval(ctx, 23, 0, 20.5, 6.8, 0, null, '#2e1105', 1.6);
    ctx.restore();
  }

  // Plump feathered body with warm specular breast highlights
  oval(ctx, 0, 2, 22, 17.5, 0, rGrad(ctx, 5, -6, 3, 0, 2, 24, [[0, '#cc723a'], [0.55, '#8a3d1a'], [1, '#4d1d0a']]), '#280f04', 2.5);
  ctx.strokeStyle = 'rgba(255,222,168,0.44)'; ctx.lineWidth = 1.5;
  for (const [fx, fy] of [[4, -3], [11, 0], [5, 6], [12, 8]]) { ctx.beginPath(); ctx.arc(fx, fy, 4.6, 0.2, Math.PI - 0.2); ctx.stroke(); }

  // Streaming crimson-gold escape bandana (original signature character detail!)
  const scarfWave = Math.sin(time * 18) * 3.2;
  ctx.fillStyle = '#d92b24'; ctx.strokeStyle = '#3b0e08'; ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(7, -6); ctx.quadraticCurveTo(-8, -11 + scarfWave, -22, -6 + scarfWave * 1.4);
  ctx.lineTo(-18, 1 + scarfWave); ctx.quadraticCurveTo(-5, -4, 9, -1); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffd43b';
  ctx.beginPath(); ctx.moveTo(6, -6); ctx.lineTo(15, -4); ctx.lineTo(13, 1); ctx.lineTo(5, -1); ctx.closePath(); ctx.fill(); ctx.stroke();

  // Multi-feathered animated flapping wing
  ctx.save();
  ctx.translate(-3, 0);
  ctx.rotate(turkey.z > 2 ? -0.98 + Math.sin(time * 28) * 0.44 : Math.sin(turkey.runCycle) * 0.24);
  oval(ctx, -4, 4, 15.5, 8.6, -0.24, lGrad(ctx, -16, -6, 10, 10, [[0, '#91421d'], [1, '#4b1c09']]), '#240b03', 2);
  for (const [wx, wy, wr] of [[-14, 7, -0.5], [-10, 10, -0.35], [-5, 11, -0.2]]) {
    oval(ctx, wx, wy, 6.2, 2.7, wr, '#d97634', '#2b0f04', 1.2);
  }
  ctx.restore();

  // Head, expressive panicked eye, beak & scarlet snood/wattle
  dot(ctx, 16.5, -12.5, 11.8, rGrad(ctx, 14, -16, 2, 16.5, -12.5, 13, [[0, '#c76934'], [1, '#702f12']]), '#280f04', 2.3);
  ctx.fillStyle = '#ffd43b'; ctx.strokeStyle = '#6e4507'; ctx.lineWidth = 1.6;
  if (turkey.emote) {
    ctx.beginPath(); ctx.moveTo(25.5, -16.5); ctx.lineTo(38, -14.5); ctx.lineTo(25.5, -10.5); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#8f1b22'; ctx.beginPath(); ctx.moveTo(25.5, -11); ctx.lineTo(35, -10); ctx.lineTo(25.5, -7); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f2b824'; ctx.beginPath(); ctx.moveTo(25.5, -9.5); ctx.lineTo(36, -6); ctx.lineTo(25.5, -6); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(25.5, -15.5); ctx.lineTo(37, -11); ctx.lineTo(25.5, -7); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  oval(ctx, 24, -3.2, 4.4, 8.4, 0.16, '#eb2430', '#590d12', 1.1);
  oval(ctx, 27.5, -15, 3.3, 6.0, -0.32, '#eb2430', '#590d12', 1.1);
  dot(ctx, 19.5, -15.5, 6.1, '#ffffff', '#280f04', 1.5);
  dot(ctx, 21.2, -15.5, 2.7, '#140c08');
  dot(ctx, 20.1, -17.3, 1.3, '#ffffff');
  ctx.strokeStyle = '#280f04'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(14.5, -22.2); ctx.quadraticCurveTo(18.5, -25, 22.8, -21.5); ctx.stroke();

  if (turkey.dashTimer > 0 || turkey.emote === 'GOBBLE!!') {
    for (const [dx, dy, r] of [[7, -27, 3], [0, -21, 2.3]]) oval(ctx, dx, dy, r * 0.72, r * 1.3, -0.4, '#c7f2ff', '#265c78', 1.1);
  }
  ctx.restore();
  if (turkey.emote) drawComicBubble(ctx, turkey.x + 6, turkey.y - turkey.z - 68, turkey.emote, '#fff6de', '#2c1307');
}

export function drawFarmer(ctx, farmer, time, isKitchen = false) {
  ctx.save();
  oval(ctx, farmer.x, farmer.y + 27, 30, 12.5, 0, 'rgba(18,8,3,0.42)');
  const facing = Math.cos(farmer.angle) >= 0 ? 1 : -1;
  const stride = farmer.defeated ? 0 : Math.sin(farmer.stepPhase) * 9.5;
  const bounce = farmer.defeated ? 0 : Math.abs(Math.cos(farmer.stepPhase)) * -4.2;
  ctx.translate(farmer.x, farmer.y + bounce);
  ctx.scale(facing * 1.35, 1.35);

  for (const bx of [-7 + stride, 8 - stride]) oval(ctx, bx, 24, 9.8, 6.2, 0, '#331d10', '#170b05', 1.9);

  // Off-hand: 2-prong silver carving fork in kitchen, glowing brass lantern outdoors
  ctx.save();
  ctx.translate(-21, 3);
  if (isKitchen) {
    ctx.rotate(farmer.defeated ? -0.9 : -0.35 + Math.sin(time * 12) * 0.14);
    rrect(ctx, -4, -2.5, 11, 5.5, 2, '#5c3118', '#261106', 1.2);
    ctx.strokeStyle = '#eef5fb'; ctx.lineWidth = 2.8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-4, 0.5); ctx.lineTo(-17, 0.5); ctx.moveTo(-17, -4.5); ctx.lineTo(-28, -4.5); ctx.moveTo(-17, 5.5); ctx.lineTo(-28, 5.5); ctx.moveTo(-17, -4.5); ctx.lineTo(-17, 5.5); ctx.stroke();
  } else {
    if (!farmer.defeated) dot(ctx, 0, 2, 36, rGrad(ctx, 0, 2, 2, 0, 2, 36, [[0, 'rgba(255,228,112,0.72)'], [1, 'rgba(255,180,48,0)']]));
    rrect(ctx, -5.5, -5.5, 11, 14, 3, '#ffe985', '#5c3810', 2.2);
    ctx.fillStyle = '#8c5a1c'; ctx.fillRect(-7.5, -8.5, 15, 3.5); ctx.fillRect(-7.5, 8.5, 15, 3);
  }
  ctx.restore();

  // Buffalo-plaid flannel + Chef apron or denim overalls
  ctx.save();
  ctx.beginPath(); ctx.roundRect(-19, -12, 38, 33, 11); ctx.fillStyle = '#cf3528'; ctx.fill(); ctx.clip();
  ctx.fillStyle = 'rgba(54,12,10,0.34)';
  for (let px = -16; px <= 16; px += 10) ctx.fillRect(px, -14, 4, 38);
  for (let py = -10; py <= 16; py += 10) ctx.fillRect(-20, py, 42, 4);
  if (isKitchen) {
    rrect(ctx, -15, -7, 30, 29, 6, lGrad(ctx, 0, -10, 0, 22, [[0, '#fffdf6'], [1, '#e8dac4']]));
    ctx.fillStyle = '#d93226'; ctx.fillRect(-19, 3, 38, 4.5);
    ctx.strokeStyle = 'rgba(130,82,42,0.48)'; ctx.lineWidth = 1.2; ctx.strokeRect(-7, 10, 14, 8);
  } else {
    rrect(ctx, -16, -2, 32, 24, 7, lGrad(ctx, 0, -10, 0, 22, [[0, '#3a6ca6'], [1, '#1e3e66']]));
    ctx.fillRect(-13, -12, 6, 13); ctx.fillRect(7, -12, 6, 13);
    ctx.strokeStyle = 'rgba(255,206,94,0.58)'; ctx.lineWidth = 1.2; ctx.strokeRect(-7, 4, 14, 9);
  }
  ctx.restore();
  rrect(ctx, -19, -12, 38, 33, 11, null, '#1d0e06', 2.5);
  if (!isKitchen) for (const bx of [-10, 10]) dot(ctx, bx, 0, 2.7, '#ffd43b', '#6e4509', 1.2);

  // Swinging knife arm
  ctx.save();
  const knifeSwing = farmer.defeated ? -1.18 : farmer.state === 'CHASE' ? Math.sin(time * 16) * 0.44 : 0.1;
  ctx.translate(17, -3); ctx.rotate(-0.42 + knifeSwing);
  rrect(ctx, -5, -5, 11, 10, 4, '#cf3528', '#241108', 1.8);
  dot(ctx, 6, 0, 4.6, '#f2c09b', '#241108', 1.8);
  rrect(ctx, 6, -3.5, 12, 7, 2, '#5c3118');
  ctx.fillStyle = lGrad(ctx, 18, -7, 48, 7, [[0, '#dce8f2'], [0.48, '#fff'], [1, '#8ea6bc']]);
  ctx.beginPath(); ctx.moveTo(18, -6.5); ctx.lineTo(48, -2); ctx.quadraticCurveTo(39, 8.5, 18, 6.5); ctx.closePath();
  ctx.fill(); ctx.strokeStyle = '#22303c'; ctx.lineWidth = 1.9; ctx.stroke();
  ctx.restore();

  // Head, bushy mustache, angry brow
  dot(ctx, 0, -21, 14.2, rGrad(ctx, -3, -24, 2, 0, -21, 15, [[0, '#ffd7b8'], [1, '#dea27a']]), '#3a1d0d', 2.3);
  oval(ctx, -5, -18, 4.2, 2.8, 0, 'rgba(232,92,74,0.36)');
  oval(ctx, 9, -18, 3.6, 2.5, 0, 'rgba(232,92,74,0.36)');
  oval(ctx, 5, -22.5, 4.4, 3.7, 0, '#ffffff');
  dot(ctx, 6.3, -22.5, 2.2, '#180d07');
  ctx.strokeStyle = '#472511'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-1.5, -28.5); ctx.lineTo(11, -24.5); ctx.stroke();
  oval(ctx, 2, -14.5, 8.2, 4.2, -0.15, '#5c3016', '#33190a', 1.4);
  oval(ctx, 9, -14.5, 7.2, 4.0, 0.2, '#5c3016', '#33190a', 1.4);

  // Tall Chef's Toque (Kitchen) or Sun-Woven Harvest Straw Hat (Outdoors)
  ctx.save();
  if (farmer.defeated) { ctx.translate(-5, -15); ctx.rotate(-0.34); }
  if (isKitchen) {
    for (const [cx, cy, cr] of [[-9, -46, 9.2], [0, -50.5, 10.8], [9, -46, 9.2]]) dot(ctx, cx, cy, cr, '#fffef8', '#382a20', 2);
    rrect(ctx, -14.5, -45, 29, 15, 4, '#fffaf0', '#382a20', 2);
    ctx.strokeStyle = 'rgba(130,118,108,0.48)'; ctx.lineWidth = 1.4;
    for (const px of [-6, 0, 6]) { ctx.beginPath(); ctx.moveTo(px, -45); ctx.lineTo(px, -33); ctx.stroke(); }
    ctx.fillStyle = '#d92c22'; ctx.fillRect(-14, -34, 28, 4.5);
  } else {
    oval(ctx, 0, -32, 27.5, 8.2, 0, lGrad(ctx, -26, -38, 26, -28, [[0, '#fad470'], [1, '#cf9427']]), '#784c0e', 2);
    ctx.fillStyle = '#f5c85e'; ctx.beginPath(); ctx.arc(0, -33.5, 14.2, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#d92c22'; ctx.fillRect(-13.8, -36, 27.6, 4.5);
  }
  ctx.restore();

  if (farmer.defeated) {
    ctx.strokeStyle = '#ff6b4a'; ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.moveTo(14, -50); ctx.lineTo(22, -60); ctx.moveTo(21, -42); ctx.lineTo(30, -47); ctx.stroke();
  } else if (farmer.state === 'CHASE') {
    const puff = Math.sin(time * 12) * 3;
    dot(ctx, -19, -46 + puff, 5.5, 'rgba(255,244,228,0.82)');
    dot(ctx, -25, -52 + puff, 4, 'rgba(255,244,228,0.82)');
  }
  ctx.restore();

  const bubbleY = farmer.defeated ? farmer.y - (isKitchen ? 108 : 95) : farmer.y - (isKitchen ? 92 : 79);
  if (farmer.state === 'CHASE') drawComicBubble(ctx, farmer.x, bubbleY, `! ${farmer.shout || 'SPOTTED!'}`, '#d92f26', '#ffffff');
  else if (farmer.state === 'INVESTIGATE') drawComicBubble(ctx, farmer.x, bubbleY, `? ${farmer.shout || 'WHAT WAS THAT?'}`, '#ffbe3d', '#241205');
  else if (farmer.state === 'SEARCH') drawComicBubble(ctx, farmer.x, bubbleY, '? SEARCHING...', '#ffbe3d', '#241205');
}

export function drawCarvingKnife(ctx, knife, time) {
  ctx.save();
  if (knife.mode === 'sweep') {
    ctx.strokeStyle = 'rgba(255,84,66,0.38)'; ctx.lineWidth = 3.8; ctx.setLineDash([8, 8]);
    ctx.beginPath(); ctx.moveTo(knife.x, knife.y - knife.ampY); ctx.lineTo(knife.x, knife.y + knife.ampY); ctx.stroke(); ctx.setLineDash([]);
  } else if (knife.mode === 'spin') {
    ctx.strokeStyle = 'rgba(255,84,66,0.34)'; ctx.lineWidth = 3.2; ctx.setLineDash([8, 8]);
    ctx.beginPath(); ctx.arc(knife.x, knife.y, knife.radius, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
  }
  oval(ctx, knife.cx, knife.cy + 20, 36, 10, 0, 'rgba(18,8,3,0.36)');
  ctx.translate(knife.cx, knife.cy); ctx.rotate(knife.rot); ctx.scale(1.28, 1.28);

  // Dramatic gleaming steel + crimson slash arcs (pops at 300px)
  ctx.strokeStyle = lGrad(ctx, 18, -36, 18, 36, [[0, 'rgba(255,255,255,0)'], [0.48, 'rgba(255,255,255,0.92)'], [1, 'rgba(255,96,74,0.52)']]);
  ctx.lineWidth = 6.2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, 0, 40, -0.88, 0.88); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,228,162,0.55)'; ctx.lineWidth = 2.8;
  ctx.beginPath(); ctx.arc(0, 0, 47, -0.62, 0.62); ctx.stroke();

  rrect(ctx, -37, -7.8, 24, 15.6, 5, '#5c2c12', '#220e05', 2);
  for (const rx of [-31, -25, -19]) dot(ctx, rx, 0, 2.1, '#ffd43b');
  ctx.fillStyle = '#97acc0'; ctx.fillRect(-14, -9.8, 5.5, 19.6);

  ctx.fillStyle = lGrad(ctx, -9, -12, 44, 12, [[0, '#d2e0ec'], [0.42, '#ffffff'], [0.74, '#dce8f4'], [1, '#849cb4']]);
  ctx.beginPath(); ctx.moveTo(-9, -11); ctx.lineTo(44, -2); ctx.quadraticCurveTo(29, 13, -9, 11); ctx.closePath();
  ctx.fill(); ctx.strokeStyle = '#1d2934'; ctx.lineWidth = 2.4; ctx.stroke();

  ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(-6, 7.8); ctx.quadraticCurveTo(23, 8.8, 40, -1); ctx.stroke();
  if (Math.sin(time * 8 + knife.x) > -0.25) {
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.moveTo(22, -10); ctx.lineTo(24.5, -4); ctx.lineTo(30.5, -2); ctx.lineTo(24.5, 0); ctx.lineTo(22, 6); ctx.lineTo(19.5, 0); ctx.lineTo(13.5, -2); ctx.lineTo(19.5, -4); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

export function drawParticles(ctx, particles) {
  for (const pt of particles) {
    const life = 1 - pt.age / pt.maxAge;
    ctx.save(); ctx.globalAlpha = Math.max(0, life); ctx.translate(pt.x, pt.y); ctx.rotate(pt.rot); ctx.fillStyle = pt.color;
    if (pt.kind === 'feather') {
      oval(ctx, 0, 0, pt.size * 1.48, pt.size * 0.52, 0, pt.color);
      ctx.strokeStyle = 'rgba(54,22,8,0.45)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(-pt.size * 1.2, 0); ctx.lineTo(pt.size * 1.2, 0); ctx.stroke();
    } else if (pt.kind === 'confetti') {
      ctx.fillRect(-pt.size * 0.65, -pt.size * 0.38, pt.size * 1.3, pt.size * 0.76);
    } else {
      ctx.shadowColor = pt.color; ctx.shadowBlur = 9; dot(ctx, 0, 0, pt.size, pt.color); ctx.shadowBlur = 0;
    }
    ctx.restore();
  }
}

export function drawFloatingPopups(ctx, popups) {
  for (const ft of popups) {
    const life = Math.max(0, 1 - ft.age / ft.maxAge);
    ctx.save(); ctx.globalAlpha = Math.min(1, life * 1.6); ctx.translate(ft.x, ft.y); ctx.rotate(-0.06);
    ctx.font = '900 16px Consolas, monospace'; ctx.textAlign = 'center';
    ctx.lineWidth = 5; ctx.strokeStyle = '#1f0d05'; ctx.strokeText(ft.text, 0, 0);
    ctx.fillStyle = ft.color; ctx.fillText(ft.text, 0, 0);
    ctx.restore();
  }
}

function drawComicBubble(ctx, x, y, text, bg, fg) {
  ctx.save();
  ctx.font = 'bold 12.5px Consolas, monospace';
  const w = ctx.measureText(text).width + 24;
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 11; ctx.shadowOffsetY = 3;
  rrect(ctx, x - w * 0.5, y - 14, w, 27, 11, bg);
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = '#1f1008'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 6, y + 12.5); ctx.lineTo(x, y + 20.5); ctx.lineTo(x + 6, y + 12.5); ctx.closePath();
  ctx.fill(); ctx.stroke(); ctx.fillRect(x - 5, y + 9.5, 10, 4);
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.fillText(text, x, y + 4);
  ctx.restore();
}
