// Hand-inked storybook character renderer: Barnaby the Turkey, Farmer / Chef Jed (with raycast
// vision cone & defeated spilled roasting pan), forged steel Carving Knives, particles, and speech bubbles.

import { computeVisionPolygon } from '../systems/stealth-raycast.js';
import { TAU, dot, oval, rrect, poly, seg, lGrad, rGrad } from './canvas-kit.js';

export function drawFarmerVisionCone(ctx, f, obstacles = []) {
  if (f.defeated) return;
  ctx.save();
  const range = f.visionRange, pts = computeVisionPolygon(f.x, f.y, f.angle, 0.66, range, obstacles, 42);
  const st = f.state === 'CHASE' ? [[0, 'rgba(255,58,38,.48)'], [0.58, 'rgba(255,52,36,.23)'], [1, 'rgba(255,50,38,.03)']]
    : (f.state === 'SEARCH' || f.state === 'INVESTIGATE') ? [[0, 'rgba(255,208,66,.52)'], [0.62, 'rgba(255,186,48,.24)'], [1, 'rgba(255,180,48,.03)']]
    : [[0, 'rgba(255,234,136,.38)'], [0.65, 'rgba(255,224,120,.16)'], [1, 'rgba(255,224,120,.02)']];
  ctx.fillStyle = rGrad(ctx, f.x, f.y, 14, f.x, f.y, range, st);
  ctx.beginPath(); ctx.moveTo(f.x, f.y); for (const pt of pts) ctx.lineTo(pt.x, pt.y); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = f.state === 'CHASE' ? 'rgba(255,108,86,.86)' : (f.state === 'INVESTIGATE' || f.state === 'SEARCH') ? 'rgba(255,220,96,.88)' : 'rgba(255,228,132,.58)';
  ctx.lineWidth = 2.5; ctx.setLineDash(f.state === 'CHASE' ? [10, 6] : []); ctx.stroke(); ctx.setLineDash([]);
  ctx.strokeStyle = f.state === 'CHASE' ? 'rgba(255,240,218,.98)' : 'rgba(255,252,216,.98)'; ctx.lineWidth = 4.6; ctx.beginPath();
  let dr = false; for (const pt of pts) { if (pt.hit) { if (!dr) { ctx.moveTo(pt.x, pt.y); dr = true; } else ctx.lineTo(pt.x, pt.y); } else dr = false; }
  ctx.stroke(); ctx.restore();
}

export function drawTurkey(ctx, t, time) {
  if (t.hiddenIn || (t.invulnTimer > 0 && Math.floor(time * 16) % 2 === 0)) return;
  ctx.save();
  const s = Math.max(0.42, 1 - t.z / 165); oval(ctx, t.x, t.y + 22, 33 * s, 13.5 * s, 0, 'rgba(18,8,3,.44)');
  if (t.z > 14) oval(ctx, t.x, t.y + 17, 30, 10.5, 0, null, 'rgba(255,244,184,.78)', 2.6);
  ctx.translate(t.x, t.y - t.z + (t.z > 1 ? 0 : Math.abs(Math.sin(t.runCycle)) * -6));
  const sx = t.dashTimer > 0 ? 1.54 : t.z > 12 ? 1.42 : 1.48, sy = t.dashTimer > 0 ? 1.38 : t.z > 12 ? 1.52 : 1.48; ctx.scale(t.facing * sx, sy);
  oval(ctx, -4, -2, 48, 36, 0, rGrad(ctx, 0, -2, 6, -4, -2, 48, [[0, t.dashTimer > 0 ? 'rgba(255,234,126,.58)' : 'rgba(255,246,204,.34)'], [1, 'rgba(255,180,52,0)']]));
  if (t.dashTimer > 0 || t.speedBoostTimer > 0) { ctx.lineCap = 'round'; seg(ctx, [-54, -16, -28, -16, -62, 2, -36, 2, -50, 17, -24, 17], 'rgba(255,250,214,.94)', 3); }
  const lA = t.z > 6 ? 10 : Math.sin(t.runCycle) * 12; ctx.lineCap = 'round';
  seg(ctx, [-4, 12, -5 + lA, 25, 6, 12, 6 - lA, 25], '#f7a41d', 4.2);
  seg(ctx, [-5 + lA, 25, -1 + lA, 27, -5 + lA, 25, -9 + lA, 27, 6 - lA, 25, 11 - lA, 27, 6 - lA, 25, 3 - lA, 27], '#f7a41d', 2.6);
  const pal = ['#b8231d', '#df5a18', '#f5ab24', '#9e2e16', '#e86f1e', '#ffc940', '#e86f1e', '#9e2e16', '#f5ab24', '#df5a18', '#b8231d'];
  for (let i = 0; i < 11; i++) {
    ctx.save(); ctx.translate(-9, -2); ctx.rotate(-2.62 + (i / 10) * 2.24 + Math.sin(time * 10 + i) * 0.04);
    oval(ctx, 23, 0, 21, 7, 0, pal[i]); oval(ctx, 31.8, 0, 4.4, 5.5, 0, '#3a1608'); oval(ctx, 37.6, 0, 4.8, 4.4, 0, '#fff6d6'); oval(ctx, 23, 0, 21, 7, 0, null, '#2e1105', 1.6); ctx.restore();
  }
  oval(ctx, 0, 2, 22.5, 18, 0, rGrad(ctx, 5, -6, 3, 0, 2, 24, [[0, '#de8244'], [0.55, '#92401a'], [1, '#4a1b08']]), '#280f04', 2.6);
  ctx.strokeStyle = 'rgba(255,232,168,.62)'; ctx.lineWidth = 2.1; ctx.beginPath(); ctx.arc(2, 0, 17.5, -2.3, -0.55); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,226,174,.48)'; ctx.lineWidth = 1.6; for (const [fx, fy] of [[4, -3], [11, 0], [5, 6], [12, 8]]) { ctx.beginPath(); ctx.arc(fx, fy, 4.6, 0.2, Math.PI - 0.2); ctx.stroke(); }
  const sw = Math.sin(time * 18) * 3.2; ctx.fillStyle = '#df2c24'; ctx.strokeStyle = '#3b0e08'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(7, -6); ctx.quadraticCurveTo(-8, -11 + sw, -23, -6 + sw * 1.4); ctx.lineTo(-19, 1 + sw); ctx.quadraticCurveTo(-5, -4, 9, -1); ctx.closePath(); ctx.fill(); ctx.stroke();
  poly(ctx, [6, -6, 15, -4, 13, 1, 5, -1], '#ffd43b', '#3b0e08', 1.6);
  ctx.save(); ctx.translate(-3, 0); ctx.rotate(t.z > 2 ? -0.98 + Math.sin(time * 28) * 0.44 : Math.sin(t.runCycle) * 0.24);
  oval(ctx, -4, 4, 15.8, 8.8, -0.24, lGrad(ctx, -16, -6, 10, 10, [[0, '#96441e'], [1, '#4b1c09']]), '#240b03', 2);
  for (const [wx, wy, wr] of [[-14, 7, -0.5], [-10, 10, -0.35], [-5, 11, -0.2]]) oval(ctx, wx, wy, 6.2, 2.8, wr, '#df7c38', '#2b0f04', 1.2); ctx.restore();
  dot(ctx, 16.5, -12.5, 12, rGrad(ctx, 14, -16, 2, 16.5, -12.5, 13, [[0, '#d9763a'], [1, '#6e2d10']]), '#280f04', 2.4);
  ctx.strokeStyle = 'rgba(255,236,178,.58)'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(16.5, -12.5, 10.2, -2.4, -0.8); ctx.stroke();
  if (t.emote) {
    poly(ctx, [25.5, -16.5, 38.5, -14.5, 25.5, -10.5], '#ffd43b', '#6e4507', 1.6); poly(ctx, [25.5, -11, 35, -10, 25.5, -7], '#8f1b22'); poly(ctx, [25.5, -9.5, 36.5, -6, 25.5, -6], '#f2b824', '#6e4507', 1.6);
  } else poly(ctx, [25.5, -15.5, 37, -11, 25.5, -7], '#ffd43b', '#6e4507', 1.6);
  oval(ctx, 24, -3.2, 4.5, 8.6, 0.16, '#ee2430', '#590d12', 1.1); oval(ctx, 27.5, -15, 3.4, 6.2, -0.32, '#ee2430', '#590d12', 1.1);
  dot(ctx, 19.5, -15.5, 6.3, '#fff', '#280f04', 1.6); dot(ctx, 21.3, -15.5, 2.8, '#140c08'); dot(ctx, 20.1, -17.4, 1.4, '#fff');
  ctx.strokeStyle = '#280f04'; ctx.lineWidth = 2.1; ctx.beginPath(); ctx.moveTo(14.5, -22.4); ctx.quadraticCurveTo(18.5, -25.4, 23, -21.6); ctx.stroke();
  if (t.dashTimer > 0 || t.emote === 'GOBBLE!!') for (const [dx, dy, r] of [[7, -27, 3.1], [0, -21, 2.4]]) oval(ctx, dx, dy, r * 0.72, r * 1.3, -0.4, '#ccf4ff', '#265c78', 1.1);
  ctx.restore();
}

export function drawFarmer(ctx, f, time, isK = false) {
  ctx.save();
  if (f.defeated && isK) {
    ctx.save(); ctx.translate(f.x + 44, f.y + 24); ctx.rotate(0.24); oval(ctx, 2, 10, 26, 9, 0, 'rgba(18,8,3,.34)');
    rrect(ctx, -24, -9, 48, 22, 6, lGrad(ctx, -24, -9, 24, 13, [[0, '#eef5fa'], [0.5, '#bfd0de'], [1, '#7c8f9f']]), '#2f3d4a', 2);
    rrect(ctx, -18, -5, 36, 14, 4, '#92a6b8', '#526473', 1.2); oval(ctx, 26, 12, 6, 3, -0.3, '#f2781d'); oval(ctx, 34, 6, 5.5, 2.6, 0.4, '#4e9133'); ctx.restore();
  }
  oval(ctx, f.x, f.y + 28, 31, 13, 0, 'rgba(18,8,3,.44)');
  const fc = Math.cos(f.angle) >= 0 ? 1 : -1, str = f.defeated ? 0 : Math.sin(f.stepPhase) * 9.5, bnc = f.defeated ? 0 : Math.abs(Math.cos(f.stepPhase)) * -4.2;
  ctx.translate(f.x, f.y + bnc); ctx.scale(fc * 1.38, 1.38);
  for (const bx of [-7 + str, 8 - str]) oval(ctx, bx, 24, 9.8, 6.2, 0, '#331d10', '#170b05', 1.9);
  ctx.save(); ctx.translate(-21, 3);
  if (isK) {
    ctx.rotate(f.defeated ? -1.05 : -0.35 + Math.sin(time * 12) * 0.14); rrect(ctx, -4, -2.5, 11, 5.5, 2, '#5c3118', '#261106', 1.2);
    ctx.lineCap = 'round'; seg(ctx, [-4, 0.5, -17, 0.5, -17, -4.5, -29, -4.5, -17, 5.5, -29, 5.5, -17, -4.5, -17, 5.5], '#f2f8fd', 2.9);
  } else {
    if (!f.defeated) dot(ctx, 0, 2, 38, rGrad(ctx, 0, 2, 2, 0, 2, 38, [[0, 'rgba(255,232,120,.78)'], [1, 'rgba(255,180,48,0)']]));
    rrect(ctx, -5.5, -5.5, 11, 14, 3, '#ffed8c', '#5c3810', 2.2); ctx.fillStyle = '#8c5a1c'; ctx.fillRect(-7.5, -8.5, 15, 3.5); ctx.fillRect(-7.5, 8.5, 15, 3);
  }
  ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.roundRect(-19, -12, 38, 33, 11); ctx.fillStyle = '#d43528'; ctx.fill(); ctx.clip(); ctx.fillStyle = 'rgba(54,12,10,.34)';
  for (let px = -16; px <= 16; px += 10) ctx.fillRect(px, -14, 4, 38); for (let py = -10; py <= 16; py += 10) ctx.fillRect(-20, py, 42, 4);
  if (isK) { rrect(ctx, -15, -7, 30, 29, 6, lGrad(ctx, 0, -10, 0, 22, [[0, '#fffef8'], [1, '#e8dac4']])); ctx.fillStyle = '#dc3226'; ctx.fillRect(-19, 3, 38, 4.5); ctx.strokeStyle = 'rgba(130,82,42,.48)'; ctx.lineWidth = 1.2; ctx.strokeRect(-7, 10, 14, 8); }
  else { rrect(ctx, -16, -2, 32, 24, 7, lGrad(ctx, 0, -10, 0, 22, [[0, '#3d70ad'], [1, '#1e3e66']])); ctx.fillRect(-13, -12, 6, 13); ctx.fillRect(7, -12, 6, 13); ctx.strokeStyle = 'rgba(255,206,94,.62)'; ctx.lineWidth = 1.2; ctx.strokeRect(-7, 4, 14, 9); }
  ctx.restore(); rrect(ctx, -19, -12, 38, 33, 11, null, '#1d0e06', 2.6);
  if (!isK) for (const bx of [-10, 10]) dot(ctx, bx, 0, 2.8, '#ffd43b', '#6e4509', 1.2);
  ctx.save(); ctx.translate(17, -3); ctx.rotate(-0.42 + (f.defeated ? -1.22 : f.state === 'CHASE' ? Math.sin(time * 16) * 0.44 : 0.1));
  rrect(ctx, -5, -5, 11, 10, 4, '#d43528', '#241108', 1.8); dot(ctx, 6, 0, 4.6, '#f2c09b', '#241108', 1.8); rrect(ctx, 6, -3.5, 12, 7, 2, '#5c3118');
  ctx.fillStyle = lGrad(ctx, 18, -7, 48, 7, [[0, '#dce8f2'], [0.48, '#fff'], [1, '#8ea6bc']]);
  ctx.beginPath(); ctx.moveTo(18, -6.5); ctx.lineTo(49, -2); ctx.quadraticCurveTo(39, 8.8, 18, 6.5); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#22303c'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
  dot(ctx, 0, -21, 14.4, rGrad(ctx, -3, -24, 2, 0, -21, 15, [[0, '#ffd8ba'], [1, '#dea27a']]), '#3a1d0d', 2.4);
  oval(ctx, -5, -18, 4.2, 2.8, 0, 'rgba(232,92,74,.38)'); oval(ctx, 9, -18, 3.6, 2.5, 0, 'rgba(232,92,74,.38)'); oval(ctx, 5, -22.5, 4.5, 3.8, 0, '#fff'); dot(ctx, 6.4, -22.5, 2.2, '#180d07');
  ctx.lineCap = 'round'; seg(ctx, [-1.5, -28.5, 11, -24.5], '#472511', 3.5);
  oval(ctx, 2, -14.5, 8.4, 4.2, -0.15, '#5c3016', '#33190a', 1.4); oval(ctx, 9, -14.5, 7.4, 4, 0.2, '#5c3016', '#33190a', 1.4);
  ctx.save(); if (f.defeated) { ctx.translate(-9, -22); ctx.rotate(-0.48); }
  if (isK) {
    for (const [cx, cy, cr] of [[-9, -46, 9.4], [0, -51, 11], [9, -46, 9.4]]) dot(ctx, cx, cy, cr, '#fffef8', '#382a20', 2);
    rrect(ctx, -14.5, -45, 29, 15, 4, '#fffaf0', '#382a20', 2); seg(ctx, [-6, -45, -6, -33, 0, -45, 0, -33, 6, -45, 6, -33], 'rgba(130,118,108,.48)', 1.4); ctx.fillStyle = '#d92c22'; ctx.fillRect(-14, -34, 28, 4.5);
  } else {
    oval(ctx, 0, -32, 28, 8.4, 0, lGrad(ctx, -26, -38, 26, -28, [[0, '#fcd774'], [1, '#cf9427']]), '#784c0e', 2);
    ctx.fillStyle = '#f5c85e'; ctx.beginPath(); ctx.arc(0, -33.5, 14.4, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#d92c22'; ctx.fillRect(-14, -36, 28, 4.5);
  }
  ctx.restore();
  if (f.defeated) { ctx.lineCap = 'round'; seg(ctx, [14, -50, 24, -63, 22, -41, 33, -47, -24, -44, -34, -54], '#ff5838', 3.2); }
  else if (f.state === 'CHASE') { const pf = Math.sin(time * 12) * 3; dot(ctx, -19, -46 + pf, 5.5, 'rgba(255,244,228,.85)'); dot(ctx, -25, -52 + pf, 4, 'rgba(255,244,228,.85)'); }
  ctx.restore();
}

export function drawActorBubbles(ctx, turkey, farmers, isK = false) {
  if (!turkey.hiddenIn && turkey.emote) drawComicBubble(ctx, turkey.x + 6, turkey.y - turkey.z - 70, turkey.emote, '#fff8e2', '#2c1307');
  for (const f of farmers) {
    const bY = f.defeated ? f.y - (isK ? 114 : 98) : f.y - (isK ? 94 : 81);
    if (f.state === 'CHASE') drawComicBubble(ctx, f.x, bY, `! ${f.shout || 'SPOTTED!'}`, '#d92f26', '#fff');
    else if (f.state === 'INVESTIGATE') drawComicBubble(ctx, f.x, bY, `? ${f.shout || 'WHAT WAS THAT?'}`, '#ffbe3d', '#241205');
    else if (f.state === 'SEARCH') drawComicBubble(ctx, f.x, bY, '? SEARCHING...', '#ffbe3d', '#241205');
  }
}

export function drawCarvingKnife(ctx, k, time) {
  ctx.save();
  if (k.mode === 'sweep') { ctx.setLineDash([8, 8]); seg(ctx, [k.x, k.y - k.ampY, k.x, k.y + k.ampY], 'rgba(255,84,66,.42)', 3.8); ctx.setLineDash([]); }
  else if (k.mode === 'spin') { ctx.setLineDash([8, 8]); dot(ctx, k.x, k.y, k.radius, null, 'rgba(255,84,66,.38)', 3.4); ctx.setLineDash([]); }
  oval(ctx, k.cx, k.cy + 21, 38, 10.5, 0, 'rgba(18,8,3,.38)'); ctx.translate(k.cx, k.cy); ctx.rotate(k.rot); ctx.scale(1.34, 1.34);
  ctx.strokeStyle = lGrad(ctx, 18, -38, 18, 38, [[0, 'rgba(255,255,255,0)'], [0.48, 'rgba(255,255,255,.95)'], [1, 'rgba(255,86,64,.62)']]); ctx.lineWidth = 6.6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, 41, -0.9, 0.9); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,228,162,.62)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 48, -0.64, 0.64); ctx.stroke();
  rrect(ctx, -37, -7.8, 24, 15.6, 5, '#5c2c12', '#220e05', 2); for (const rx of [-31, -25, -19]) dot(ctx, rx, 0, 2.2, '#ffd43b');
  ctx.fillStyle = '#9db2c6'; ctx.fillRect(-14, -9.8, 5.5, 19.6);
  ctx.fillStyle = lGrad(ctx, -9, -12, 45, 12, [[0, '#d2e0ec'], [0.42, '#fff'], [0.74, '#dce8f4'], [1, '#7e97b0']]);
  ctx.beginPath(); ctx.moveTo(-9, -11); ctx.lineTo(45, -2); ctx.quadraticCurveTo(30, 13.5, -9, 11); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#1d2934'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.96)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-6, 7.8); ctx.quadraticCurveTo(23, 8.8, 41, -1); ctx.stroke();
  if (Math.sin(time * 8 + k.x) > -0.35) poly(ctx, [22, -11, 24.8, -4.2, 31.5, -2, 24.8, 0.2, 22, 7, 19.2, 0.2, 12.5, -2, 19.2, -4.2], '#fff');
  ctx.restore();
}

export function drawParticles(ctx, pts) {
  for (const p of pts) {
    ctx.save(); ctx.globalAlpha = Math.max(0, 1 - p.age / p.maxAge); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.color;
    if (p.kind === 'feather') { oval(ctx, 0, 0, p.size * 1.5, p.size * 0.54, 0, p.color); seg(ctx, [-p.size * 1.2, 0, p.size * 1.2, 0], 'rgba(54,22,8,.45)', 1); }
    else if (p.kind === 'confetti') ctx.fillRect(-p.size * 0.68, -p.size * 0.4, p.size * 1.36, p.size * 0.8);
    else { ctx.shadowColor = p.color; ctx.shadowBlur = 9; dot(ctx, 0, 0, p.size, p.color); ctx.shadowBlur = 0; }
    ctx.restore();
  }
}

export function drawFloatingPopups(ctx, popups) {
  for (const ft of popups) {
    ctx.save(); ctx.globalAlpha = Math.min(1, Math.max(0, 1 - ft.age / ft.maxAge) * 1.6); ctx.translate(ft.x, ft.y); ctx.rotate(-0.04);
    ctx.font = '900 17.5px Consolas, monospace'; ctx.textAlign = 'center'; ctx.lineWidth = 5.5; ctx.strokeStyle = '#1b0b04'; ctx.strokeText(ft.text, 0, 0); ctx.fillStyle = ft.color; ctx.fillText(ft.text, 0, 0); ctx.restore();
  }
}

function drawComicBubble(ctx, x, y, text, bg, fg) {
  ctx.save(); ctx.font = '900 13px Consolas, monospace'; const w = ctx.measureText(text).width + 26;
  ctx.shadowColor = 'rgba(0,0,0,.48)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 3; rrect(ctx, x - w * 0.5, y - 14.5, w, 28, 12, bg);
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; ctx.strokeStyle = '#1b0d06'; ctx.lineWidth = 2.5; ctx.stroke();
  poly(ctx, [x - 6, y + 13, x, y + 21, x + 6, y + 13], bg, '#1b0d06', 2.5); ctx.fillStyle = bg; ctx.fillRect(x - 5, y + 10, 10, 4);
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.fillText(text, x, y + 4.5); ctx.restore();
}
