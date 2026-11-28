// Expressive hand-inked storybook character art: Barnaby the Turkey, Farmer / Chef Jed
// (raycast-occluded lantern sight cone, tall chef's toque, carving fork & comic defeat pose),
// forged steel Carving Knives with motion arcs, feathers/confetti particles, and comic score popups.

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
  const pts = computeVisionPolygon(farmer.x, farmer.y, farmer.angle, 0.66, range, obstacles, 38);
  const stops = farmer.state === 'CHASE'
    ? [[0, 'rgba(255,68,48,0.42)'], [0.58, 'rgba(255,58,42,0.20)'], [1, 'rgba(255,56,46,0.02)']]
    : (farmer.state === 'SEARCH' || farmer.state === 'INVESTIGATE')
      ? [[0, 'rgba(255,204,62,0.44)'], [0.62, 'rgba(255,184,48,0.20)'], [1, 'rgba(255,180,48,0.02)']]
      : [[0, 'rgba(255,234,136,0.34)'], [0.65, 'rgba(255,224,120,0.14)'], [1, 'rgba(255,224,120,0.02)']];

  ctx.fillStyle = rGrad(ctx, farmer.x, farmer.y, 14, farmer.x, farmer.y, range, stops);
  ctx.beginPath();
  ctx.moveTo(farmer.x, farmer.y);
  for (const pt of pts) ctx.lineTo(pt.x, pt.y);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = farmer.state === 'CHASE' ? 'rgba(255,102,82,0.72)' : (farmer.state === 'INVESTIGATE' || farmer.state === 'SEARCH') ? 'rgba(255,212,88,0.74)' : 'rgba(255,224,124,0.52)';
  ctx.lineWidth = 2.2;
  ctx.setLineDash(farmer.state === 'CHASE' ? [10, 6] : []);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.strokeStyle = farmer.state === 'CHASE' ? 'rgba(255,216,198,0.85)' : 'rgba(255,248,196,0.85)';
  ctx.lineWidth = 3.2;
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
  oval(ctx, turkey.x, turkey.y + 20, 29 * s, 12 * s, 0, 'rgba(20,10,4,0.36)');
  if (turkey.z > 14) oval(ctx, turkey.x, turkey.y + 15, 26, 9, 0, null, 'rgba(255,238,178,0.58)', 2.2);

  ctx.translate(turkey.x, turkey.y - turkey.z + (turkey.z > 1 ? 0 : Math.abs(Math.sin(turkey.runCycle)) * -5.5));
  const sx = turkey.dashTimer > 0 ? 1.46 : turkey.z > 12 ? 1.32 : 1.38;
  const sy = turkey.dashTimer > 0 ? 1.28 : turkey.z > 12 ? 1.44 : 1.38;
  ctx.scale(turkey.facing * sx, sy);

  if (turkey.dashTimer > 0 || turkey.speedBoostTimer > 0) {
    oval(ctx, -16, 0, 44, 28, 0, rGrad(ctx, -10, 0, 4, -14, 0, 46, [[0, 'rgba(255,224,104,0.46)'], [1, 'rgba(255,165,36,0)']]));
    ctx.strokeStyle = 'rgba(255,246,200,0.85)'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    for (const [ly, lx] of [[-14, -48], [2, -55], [15, -44]]) { ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + 22, ly); ctx.stroke(); }
  }

  const legA = turkey.z > 6 ? 9 : Math.sin(turkey.runCycle) * 11;
  ctx.strokeStyle = '#f29418'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, 12); ctx.lineTo(-5 + legA, 24); ctx.moveTo(6, 12); ctx.lineTo(6 - legA, 24); ctx.stroke();
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-5 + legA, 24); ctx.lineTo(-1 + legA, 26); ctx.moveTo(-5 + legA, 24); ctx.lineTo(-8 + legA, 26);
  ctx.moveTo(6 - legA, 24); ctx.lineTo(11 - legA, 26); ctx.moveTo(6 - legA, 24); ctx.lineTo(3 - legA, 26);
  ctx.stroke();

  const tailColors = ['#b32620', '#de5c1c', '#f5a928', '#993218', '#e66c1f', '#ffbe3d', '#993218', '#de5c1c', '#b32620'];
  for (let i = 0; i < 9; i++) {
    ctx.save();
    ctx.translate(-9, -2);
    ctx.rotate(-2.55 + (i / 8) * 2.15 + Math.sin(time * 10 + i) * 0.045);
    oval(ctx, 22, 0, 19.5, 7, 0, tailColors[i]);
    oval(ctx, 30, 0, 4.3, 5.5, 0, '#3b1709');
    oval(ctx, 35.8, 0, 4.5, 4.3, 0, '#fff2cb');
    oval(ctx, 22, 0, 19.5, 7, 0, null, '#331407', 1.6);
    ctx.restore();
  }

  oval(ctx, 0, 2, 21.5, 17, 0, rGrad(ctx, 4, -5, 3, 0, 2, 24, [[0, '#be6633'], [0.55, '#853c1a'], [1, '#4c1e0b']]), '#2d1206', 2.4);
  ctx.strokeStyle = 'rgba(255,214,158,0.36)'; ctx.lineWidth = 1.4;
  for (const [fx, fy] of [[5, -2], [11, 1], [6, 6], [12, 8]]) { ctx.beginPath(); ctx.arc(fx, fy, 4.5, 0.2, Math.PI - 0.2); ctx.stroke(); }

  ctx.save();
  ctx.translate(-3, 0);
  ctx.rotate(turkey.z > 2 ? -0.94 + Math.sin(time * 28) * 0.42 : Math.sin(turkey.runCycle) * 0.22);
  oval(ctx, -4, 4, 15, 8.2, -0.24, lGrad(ctx, -16, -6, 10, 10, [[0, '#7c3617'], [1, '#471b09']]), '#260d04', 2);
  ctx.restore();

  dot(ctx, 16, -12, 11.5, rGrad(ctx, 14, -15, 2, 16, -12, 13, [[0, '#b85f2f'], [1, '#6e2e13']]), '#2d1206', 2.2);

  ctx.fillStyle = '#ffd43b'; ctx.strokeStyle = '#6e4507'; ctx.lineWidth = 1.5;
  if (turkey.emote) {
    ctx.beginPath(); ctx.moveTo(25, -16); ctx.lineTo(37, -14); ctx.lineTo(25, -10.5); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#8f1b22'; ctx.beginPath(); ctx.moveTo(25, -11); ctx.lineTo(34, -10); ctx.lineTo(25, -7); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f2b824'; ctx.beginPath(); ctx.moveTo(25, -9.5); ctx.lineTo(35, -6); ctx.lineTo(25, -6); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(25, -15); ctx.lineTo(36, -11); ctx.lineTo(25, -7); ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  oval(ctx, 23.5, -3.5, 4.2, 8.2, 0.16, '#e62430');
  oval(ctx, 27, -14.5, 3.2, 5.8, -0.32, '#e62430');
  dot(ctx, 19, -15, 5.8, '#ffffff', '#2d1206', 1.4);
  dot(ctx, 20.5, -15, 2.6, '#140c08');
  dot(ctx, 19.6, -16.7, 1.2, '#ffffff');
  ctx.strokeStyle = '#2d1206'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(14.5, -21.5); ctx.quadraticCurveTo(18, -24, 22, -21); ctx.stroke();

  if (turkey.dashTimer > 0 || turkey.emote === 'GOBBLE!!') {
    for (const [dx, dy, r] of [[7, -26, 2.8], [1, -21, 2.2]]) oval(ctx, dx, dy, r * 0.7, r * 1.25, -0.4, '#bfefff', '#265c78', 1);
  }
  ctx.restore();
  if (turkey.emote) drawComicBubble(ctx, turkey.x + 6, turkey.y - turkey.z - 64, turkey.emote, '#fff6de', '#2c1307');
}

export function drawFarmer(ctx, farmer, time, isKitchen = false) {
  ctx.save();
  oval(ctx, farmer.x, farmer.y + 26, 28, 12, 0, 'rgba(20,10,4,0.36)');
  const facing = Math.cos(farmer.angle) >= 0 ? 1 : -1;
  const stride = farmer.defeated ? 0 : Math.sin(farmer.stepPhase) * 9;
  const bounce = farmer.defeated ? 0 : Math.abs(Math.cos(farmer.stepPhase)) * -4;
  ctx.translate(farmer.x, farmer.y + bounce);
  ctx.scale(facing * 1.30, 1.30);

  for (const bx of [-7 + stride, 8 - stride]) oval(ctx, bx, 24, 9.5, 6, 0, '#331d10', '#170b05', 1.8);

  ctx.save();
  ctx.translate(-21, 3);
  if (isKitchen) {
    ctx.rotate(farmer.defeated ? -0.9 : -0.35 + Math.sin(time * 12) * 0.14);
    ctx.fillStyle = '#5c3118'; ctx.fillRect(-4, -2, 11, 5);
    ctx.strokeStyle = '#d8e4ee'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-4, 0.5); ctx.lineTo(-16, 0.5); ctx.moveTo(-16, -4); ctx.lineTo(-26, -4); ctx.moveTo(-16, 5); ctx.lineTo(-26, 5); ctx.moveTo(-16, -4); ctx.lineTo(-16, 5); ctx.stroke();
  } else {
    if (!farmer.defeated) dot(ctx, 0, 2, 32, rGrad(ctx, 0, 2, 2, 0, 2, 32, [[0, 'rgba(255,224,102,0.62)'], [1, 'rgba(255,180,48,0)']]));
    rrect(ctx, -5, -5, 10, 13, 3, '#ffe578', '#5c3810', 2.2);
    ctx.fillStyle = '#8c5a1c'; ctx.fillRect(-7, -8, 14, 3.5); ctx.fillRect(-7, 8, 14, 3);
  }
  ctx.restore();

  ctx.save();
  ctx.beginPath(); ctx.roundRect(-19, -12, 38, 33, 11); ctx.fillStyle = '#c83428'; ctx.fill(); ctx.clip();
  ctx.fillStyle = 'rgba(54,12,10,0.32)';
  for (let px = -16; px <= 16; px += 10) ctx.fillRect(px, -14, 4, 38);
  for (let py = -10; py <= 16; py += 10) ctx.fillRect(-20, py, 42, 4);
  if (isKitchen) {
    rrect(ctx, -15, -7, 30, 29, 6, lGrad(ctx, 0, -10, 0, 22, [[0, '#fffbf2'], [1, '#e6d8c3']]));
    ctx.fillStyle = '#d93226'; ctx.fillRect(-19, 3, 38, 4.5);
    ctx.strokeStyle = 'rgba(130,82,42,0.45)'; ctx.lineWidth = 1.2; ctx.strokeRect(-7, 10, 14, 8);
  } else {
    rrect(ctx, -16, -2, 32, 24, 7, lGrad(ctx, 0, -10, 0, 22, [[0, '#36659c'], [1, '#1f3f66']]));
    ctx.fillRect(-13, -12, 6, 13); ctx.fillRect(7, -12, 6, 13);
    ctx.strokeStyle = 'rgba(255,206,94,0.55)'; ctx.lineWidth = 1.2; ctx.strokeRect(-7, 4, 14, 9);
  }
  ctx.restore();
  rrect(ctx, -19, -12, 38, 33, 11, null, '#1f1008', 2.4);
  if (!isKitchen) for (const bx of [-10, 10]) dot(ctx, bx, 0, 2.6, '#ffd43b', '#6e4509', 1.2);

  ctx.save();
  const knifeSwing = farmer.defeated ? -1.18 : farmer.state === 'CHASE' ? Math.sin(time * 16) * 0.42 : 0.1;
  ctx.translate(17, -3); ctx.rotate(-0.42 + knifeSwing);
  rrect(ctx, -5, -5, 11, 10, 4, '#c83428', '#241108', 1.8);
  dot(ctx, 6, 0, 4.5, '#f2c09b', '#241108', 1.8);
  rrect(ctx, 6, -3.5, 12, 7, 2, '#5c3118');
  ctx.fillStyle = lGrad(ctx, 18, -7, 46, 7, [[0, '#d8e4ee'], [0.5, '#fff'], [1, '#8ea6bc']]);
  ctx.beginPath(); ctx.moveTo(18, -6); ctx.lineTo(46, -2); ctx.quadraticCurveTo(38, 8, 18, 6); ctx.closePath();
  ctx.fill(); ctx.strokeStyle = '#2b3946'; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.restore();

  dot(ctx, 0, -21, 14, rGrad(ctx, -3, -24, 2, 0, -21, 15, [[0, '#ffd4b3'], [1, '#dea27a']]), '#3d2010', 2.2);
  oval(ctx, -5, -18, 4.2, 2.8, 0, 'rgba(232,92,74,0.34)');
  oval(ctx, 9, -18, 3.6, 2.5, 0, 'rgba(232,92,74,0.34)');
  oval(ctx, 5, -22.5, 4.2, 3.6, 0, '#ffffff');
  dot(ctx, 6.2, -22.5, 2.1, '#180d07');
  ctx.strokeStyle = '#472511'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-1, -28); ctx.lineTo(10.5, -24.5); ctx.stroke();
  oval(ctx, 2, -14.5, 8, 4, -0.15, '#5c3016', '#33190a', 1.4);
  oval(ctx, 9, -14.5, 7, 3.8, 0.2, '#5c3016', '#33190a', 1.4);

  ctx.save();
  if (farmer.defeated) { ctx.translate(-4, -14); ctx.rotate(-0.32); }
  if (isKitchen) {
    for (const [cx, cy, cr] of [[-9, -46, 9], [0, -50, 10.5], [9, -46, 9]]) dot(ctx, cx, cy, cr, '#fffdf7', '#382a20', 2);
    rrect(ctx, -14, -45, 28, 15, 4, '#fffaf0', '#382a20', 2);
    ctx.strokeStyle = 'rgba(130,118,108,0.45)'; ctx.lineWidth = 1.4;
    for (const px of [-6, 0, 6]) { ctx.beginPath(); ctx.moveTo(px, -45); ctx.lineTo(px, -33); ctx.stroke(); }
    ctx.fillStyle = '#d42c22'; ctx.fillRect(-13.5, -34, 27, 4.5);
  } else {
    oval(ctx, 0, -32, 27, 8, 0, lGrad(ctx, -26, -38, 26, -28, [[0, '#f7d06b'], [1, '#cf9427']]), '#784c0e', 2);
    ctx.fillStyle = '#f2c55a'; ctx.beginPath(); ctx.arc(0, -33.5, 14, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#d42c22'; ctx.fillRect(-13.5, -36, 27, 4.5);
  }
  ctx.restore();

  if (farmer.defeated) {
    ctx.strokeStyle = '#ff6b4a'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(14, -50); ctx.lineTo(22, -60); ctx.moveTo(21, -42); ctx.lineTo(30, -47); ctx.stroke();
  } else if (farmer.state === 'CHASE') {
    const puff = Math.sin(time * 12) * 3;
    dot(ctx, -19, -46 + puff, 5.5, 'rgba(255,240,224,0.78)');
    dot(ctx, -25, -52 + puff, 4, 'rgba(255,240,224,0.78)');
  }
  ctx.restore();

  const bubbleY = farmer.defeated ? farmer.y - (isKitchen ? 104 : 92) : farmer.y - (isKitchen ? 88 : 76);
  if (farmer.state === 'CHASE') drawComicBubble(ctx, farmer.x, bubbleY, `! ${farmer.shout || 'SPOTTED!'}`, '#d92f26', '#ffffff');
  else if (farmer.state === 'INVESTIGATE') drawComicBubble(ctx, farmer.x, bubbleY, `? ${farmer.shout || 'WHAT WAS THAT?'}`, '#ffbe3d', '#241205');
  else if (farmer.state === 'SEARCH') drawComicBubble(ctx, farmer.x, bubbleY, '? SEARCHING...', '#ffbe3d', '#241205');
}

export function drawCarvingKnife(ctx, knife, time) {
  ctx.save();
  if (knife.mode === 'sweep') {
    ctx.strokeStyle = 'rgba(255,84,70,0.30)'; ctx.lineWidth = 3.5; ctx.setLineDash([8, 8]);
    ctx.beginPath(); ctx.moveTo(knife.x, knife.y - knife.ampY); ctx.lineTo(knife.x, knife.y + knife.ampY); ctx.stroke(); ctx.setLineDash([]);
  } else if (knife.mode === 'spin') {
    ctx.strokeStyle = 'rgba(255,84,70,0.28)'; ctx.lineWidth = 3; ctx.setLineDash([8, 8]);
    ctx.beginPath(); ctx.arc(knife.x, knife.y, knife.radius, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
  }
  oval(ctx, knife.cx, knife.cy + 18, 32, 9, 0, 'rgba(20,10,4,0.30)');
  ctx.translate(knife.cx, knife.cy); ctx.rotate(knife.rot); ctx.scale(1.16, 1.16);

  ctx.strokeStyle = lGrad(ctx, 16, -32, 16, 32, [[0, 'rgba(255,255,255,0)'], [0.5, 'rgba(255,255,255,0.80)'], [1, 'rgba(255,110,88,0.36)']]);
  ctx.lineWidth = 5.5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, 0, 38, -0.84, 0.84); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,232,182,0.42)'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(0, 0, 45, -0.58, 0.58); ctx.stroke();

  rrect(ctx, -36, -7.5, 23, 15, 5, '#5c2c12', '#261106', 1.8);
  for (const rx of [-30, -24, -18]) dot(ctx, rx, 0, 2, '#ffd43b');
  ctx.fillStyle = '#8fa4b8'; ctx.fillRect(-14, -9.5, 5, 19);

  ctx.fillStyle = lGrad(ctx, -9, -12, 42, 12, [[0, '#c8d7e4'], [0.45, '#fff'], [0.75, '#dbe7f2'], [1, '#8ea4ba']]);
  ctx.beginPath(); ctx.moveTo(-9, -10.5); ctx.lineTo(42, -2); ctx.quadraticCurveTo(28, 12.5, -9, 10.5); ctx.closePath();
  ctx.fill(); ctx.strokeStyle = '#253340'; ctx.lineWidth = 2.2; ctx.stroke();

  ctx.strokeStyle = 'rgba(255,255,255,0.92)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(-6, 7.5); ctx.quadraticCurveTo(22, 8.5, 38, -1); ctx.stroke();
  if (Math.sin(time * 8 + knife.x) > -0.15) {
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.moveTo(20, -9); ctx.lineTo(22, -4); ctx.lineTo(27, -2); ctx.lineTo(22, 0); ctx.lineTo(20, 5); ctx.lineTo(18, 0); ctx.lineTo(13, -2); ctx.lineTo(18, -4); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

export function drawParticles(ctx, particles) {
  for (const pt of particles) {
    const life = 1 - pt.age / pt.maxAge;
    ctx.save(); ctx.globalAlpha = Math.max(0, life); ctx.translate(pt.x, pt.y); ctx.rotate(pt.rot); ctx.fillStyle = pt.color;
    if (pt.kind === 'feather') {
      oval(ctx, 0, 0, pt.size * 1.45, pt.size * 0.52, 0, pt.color);
      ctx.strokeStyle = 'rgba(54,22,8,0.45)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(-pt.size * 1.2, 0); ctx.lineTo(pt.size * 1.2, 0); ctx.stroke();
    } else if (pt.kind === 'confetti') {
      ctx.fillRect(-pt.size * 0.6, -pt.size * 0.35, pt.size * 1.2, pt.size * 0.7);
    } else {
      ctx.shadowColor = pt.color; ctx.shadowBlur = 8; dot(ctx, 0, 0, pt.size, pt.color); ctx.shadowBlur = 0;
    }
    ctx.restore();
  }
}

export function drawFloatingPopups(ctx, popups) {
  for (const ft of popups) {
    const life = Math.max(0, 1 - ft.age / ft.maxAge);
    ctx.save(); ctx.globalAlpha = Math.min(1, life * 1.6); ctx.translate(ft.x, ft.y); ctx.rotate(-0.06);
    ctx.font = '900 15px Consolas, monospace'; ctx.textAlign = 'center';
    ctx.lineWidth = 4.5; ctx.strokeStyle = '#1f0d05'; ctx.strokeText(ft.text, 0, 0);
    ctx.fillStyle = ft.color; ctx.fillText(ft.text, 0, 0);
    ctx.restore();
  }
}

function drawComicBubble(ctx, x, y, text, bg, fg) {
  ctx.save();
  ctx.font = 'bold 12px Consolas, monospace';
  const w = ctx.measureText(text).width + 22;
  ctx.shadowColor = 'rgba(0,0,0,0.40)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 3;
  rrect(ctx, x - w * 0.5, y - 14, w, 26, 11, bg);
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = '#1f1008'; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 6, y + 11.5); ctx.lineTo(x, y + 19.5); ctx.lineTo(x + 6, y + 11.5); ctx.closePath();
  ctx.fill(); ctx.stroke(); ctx.fillRect(x - 5, y + 9, 10, 4);
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.fillText(text, x, y + 3);
  ctx.restore();
}
