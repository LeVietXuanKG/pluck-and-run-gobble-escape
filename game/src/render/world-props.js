// Interactive 2.5D world prop renderer: Cast-Iron 450°F Roasting Ranges & Brick Hearths,
// Moonlit Arched Pine-Woods Freedom Window, 2.5D butcher islands, fences, cornrows, crates, and Flock Cages.

import { WORLD_HEIGHT } from '../levels/stages.js';
import { TAU, dot, oval, rrect, poly, seg, lGrad, vGrad, rGrad, drawPumpkin, drawPillTag } from './canvas-kit.js';

export class WorldPropRenderer {
  drawWorldProps(ctx, stage, hazards, turkey, time) {
    for (const g of stage.gravySpills) this.drawGravySpill(ctx, g, time);
    for (const ob of stage.obstacles) this.drawObstacle(ctx, ob, time);
    for (const spot of stage.hidingSpots) this.drawHidingSpot(ctx, spot, turkey, time);
    for (const oven of hazards.ovens) this.drawOven(ctx, oven, stage.theme, time);
    for (const p of hazards.pickups) if (!p.collected) this.drawPickup(ctx, p, time);
    this.drawEscapeGoal(ctx, stage, time);
  }

  drawOven(ctx, o, theme, time) {
    const d = o.dir === 'down' ? 1 : -1, brick = theme !== 'kitchen', hot = o.blastState !== 'idle';
    const bx = o.x - 62, by = o.y - 40, bw = 124, bh = 80, mY = o.y + d * 40;
    ctx.save(); rrect(ctx, bx + 7, by + 10, bw, bh, 11, 'rgba(10,4,1,.5)');
    if (hot) dot(ctx, o.x, o.y + d * 28, 112, rGrad(ctx, o.x, o.y + d * 28, 10, o.x, o.y + d * 28, 112, [[0, 'rgba(255,152,42,.54)'], [1, 'rgba(255,80,18,0)']]));
    if (brick) {
      rrect(ctx, bx, by, bw, bh, 9, vGrad(ctx, by, by + bh, [[0, '#b3462c'], [0.55, '#85311d'], [1, '#521d11']]), '#2b0e08', 3);
      ctx.strokeStyle = 'rgba(244,218,184,.28)'; ctx.lineWidth = 1.4;
      for (let ry = by + 15; ry < by + bh - 6; ry += 15) {
        ctx.beginPath(); ctx.moveTo(bx + 3, ry); ctx.lineTo(bx + bw - 3, ry); ctx.stroke();
        for (let rx = bx + 18 + (Math.round((ry - by) / 15) % 2 ? 12 : 0); rx < bx + bw - 8; rx += 24) { ctx.beginPath(); ctx.moveTo(rx, ry - 15); ctx.lineTo(rx, ry); ctx.stroke(); }
      }
      rrect(ctx, bx - 5, d > 0 ? by - 5 : by + bh - 7, bw + 10, 13, 4, '#857a6d', '#2b2520', 2);
    } else {
      rrect(ctx, bx, by, bw, bh, 10, vGrad(ctx, by, by + bh, [[0, '#626c7f'], [0.42, '#353c49'], [1, '#181c24']]), '#96a5bd', 3);
      const hY = d > 0 ? by + 3 : by + bh - 13, kY = d > 0 ? by + 68 : by + 12, bY = d > 0 ? by + 14 : by + bh - 14;
      rrect(ctx, bx + 6, hY, bw - 12, 10, 4, vGrad(ctx, hY, hY + 10, [[0, '#fad082'], [0.5, '#d47c30'], [1, '#753912']]), '#421e08', 1.4);
      for (const bxx of [bx + 12, bx + bw - 12]) { dot(ctx, bxx, bY, 5.4, '#20252e', '#92a0b8', 1.2); if (hot) dot(ctx, bxx, bY, 2.8, '#ff8024'); }
      for (const kx of [bx + 15, bx + bw - 15]) { dot(ctx, kx, kY, 5.2, '#d93829', '#ffdf88', 1.5); seg(ctx, [kx, kY, kx + 3, kY - 2], '#fff', 1.5); }
    }
    const fx = bx + 18, fy = by + 18, fw = bw - 36, fh = 42, pY = d > 0 ? by - 10 : by + bh - 12;
    const stops = o.blastState === 'fire' ? [[0, '#fffde6'], [0.38, '#ffa228'], [0.82, '#dc2f16'], [1, '#781308']] : o.blastState === 'warn' ? [[0, '#ffd466'], [0.6, '#d94e16'], [1, '#701908']] : [[0, '#5e2414'], [1, '#260d07']];
    rrect(ctx, fx, fy, fw, fh, 7, vGrad(ctx, fy, fy + fh, stops));
    if (hot) { oval(ctx, o.x, fy + (d > 0 ? fh - 8 : 8), fw * 0.4, 8, 0, 'rgba(255,254,224,.95)'); for (const ex of [-22, 0, 22]) dot(ctx, o.x + ex, fy + fh * 0.5, 2.6, '#fff7b2'); }
    ctx.strokeStyle = '#181b21'; ctx.lineWidth = 3.4; for (let gx = fx + 12; gx < fx + fw - 4; gx += 12) { ctx.beginPath(); ctx.moveTo(gx, fy); ctx.lineTo(gx, fy + fh); ctx.stroke(); }
    rrect(ctx, fx, fy, fw, fh, 7, null, '#7a8699', 2.2); rrect(ctx, bx + 32, d > 0 ? by + 64 : by + 9, bw - 64, 6.5, 3, '#f7cc64', '#6b420c', 1.4);
    rrect(ctx, bx + 5, pY, bw - 10, 22, 6, hot ? '#d92921' : '#2a303b', '#ffd462', 2);
    ctx.fillStyle = '#fff9eb'; ctx.font = '900 10.5px Consolas, monospace'; ctx.textAlign = 'center'; ctx.fillText(o.label, o.x, pY + 15);
    if (o.blastState === 'warn') {
      const p = 0.28 + Math.sin(time * 24) * 0.14;
      ctx.fillStyle = vGrad(ctx, mY, mY + d * 212, [[0, `rgba(255,136,32,${(p + 0.18).toFixed(3)})`], [1, 'rgba(255,70,20,.04)']]);
      ctx.fillRect(o.x - 48, d > 0 ? mY : mY - 212, 96, 212); drawPillTag(ctx, o.x, mY + d * 60, 'HEAT BLAST!', '#ffbe3d', '#291105');
    } else if (o.blastState === 'fire') {
      const L = d * (226 + Math.sin(time * 28 + o.x) * 12), sw = Math.sin(time * 19 + o.x) * 8, ox = o.x, m = mY;
      oval(ctx, ox, m + L * 0.48, 86, Math.abs(L) * 0.56, 0, rGrad(ctx, ox, m + L * 0.35, 10, ox, m + L * 0.48, Math.abs(L) * 0.6, [[0, 'rgba(255,150,36,.34)'], [1, 'rgba(255,80,18,0)']]));
      ctx.fillStyle = vGrad(ctx, m, m + L + d * 28, [[0, 'rgba(255,148,26,.94)'], [0.46, 'rgba(235,48,18,.82)'], [0.84, 'rgba(186,20,10,.34)'], [1, 'rgba(186,20,10,0)']]);
      ctx.beginPath(); ctx.moveTo(ox - 46, m); ctx.bezierCurveTo(ox - 78, m + L * 0.28, ox - 68 + sw * 0.6, m + L * 0.66, ox - 38 + sw * 0.4, m + L * 0.86);
      ctx.quadraticCurveTo(ox - 18, m + L * 0.72, ox + sw * 0.7, m + L + d * 28); ctx.quadraticCurveTo(ox + 18, m + L * 0.72, ox + 38 + sw * 0.4, m + L * 0.86);
      ctx.bezierCurveTo(ox + 68 + sw * 0.6, m + L * 0.66, ox + 78, m + L * 0.28, ox + 46, m); ctx.closePath(); ctx.fill();
      ctx.fillStyle = vGrad(ctx, m, m + L, [[0, 'rgba(255,252,182,.98)'], [0.44, 'rgba(255,160,32,.96)'], [0.86, 'rgba(232,56,18,.78)'], [1, 'rgba(230,52,18,0)']]);
      ctx.beginPath(); ctx.moveTo(ox - 36, m); ctx.quadraticCurveTo(ox - 54, m + L * 0.34, ox - 30 + sw * 0.5, m + L * 0.64);
      ctx.quadraticCurveTo(ox - 14, m + L * 0.52, ox + sw * 0.65, m + L + d * 8); ctx.quadraticCurveTo(ox + 14, m + L * 0.52, ox + 30 + sw * 0.5, m + L * 0.64);
      ctx.quadraticCurveTo(ox + 54, m + L * 0.34, ox + 36, m); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,254,234,.96)'; ctx.beginPath(); ctx.moveTo(ox - 20, m); ctx.quadraticCurveTo(ox - 27, m + L * 0.32, ox + sw * 0.3, m + L * 0.58); ctx.quadraticCurveTo(ox + 27, m + L * 0.32, ox + 20, m); ctx.closePath(); ctx.fill();
      for (const [dx, f, r] of [[-24, 0.78, 7], [22, 0.82, 6], [4, 0.94, 5]]) dot(ctx, ox + dx + sw * 0.5, m + L * f, r, 'rgba(255,212,92,.42)');
    }
    ctx.restore();
  }

  drawEscapeGoal(ctx, stage, time) {
    const gx = stage.length - 44, gy = WORLD_HEIGHT * 0.52, w = 80, h = 232; ctx.save();
    poly(ctx, [gx - 12, gy - 114, gx - 410, gy - 230, gx - 410, gy + 230, gx - 12, gy + 114], lGrad(ctx, gx + 20, gy, gx - 410, gy, [[0, 'rgba(136,255,212,.68)'], [0.34, 'rgba(104,224,255,.28)'], [1, 'rgba(92,200,255,0)']]));
    rrect(ctx, gx - 14, gy - 116, w, h, 10, vGrad(ctx, gy - 116, gy + 116, [[0, '#071a32'], [0.55, '#123d59'], [1, '#1a5444']]));
    ctx.save(); ctx.beginPath(); ctx.roundRect(gx - 11, gy - 113, w - 6, h - 6, 8); ctx.clip();
    for (const [sx, sy, sr] of [[0, -88, 2.1], [28, -94, 1.6], [46, -78, 1.4], [-4, -56, 1.7], [16, -46, 1.4], [40, -34, 1.3]]) dot(ctx, gx + sx, gy + sy, sr, '#fff6cf');
    dot(ctx, gx + 24, gy - 68, 42, rGrad(ctx, gx + 24, gy - 68, 6, gx + 24, gy - 68, 42, [[0, 'rgba(255,250,196,.98)'], [0.42, 'rgba(255,234,154,.42)'], [1, 'rgba(255,232,148,0)']])); dot(ctx, gx + 24, gy - 68, 14, '#fff8c4');
    ctx.fillStyle = '#0f3a2e'; this.drawPineTree(ctx, gx + 2, gy + 44, 24, 82); ctx.fillStyle = '#1f704e'; this.drawPineTree(ctx, gx + 26, gy + 68, 30, 96); ctx.fillStyle = '#0c3026'; this.drawPineTree(ctx, gx + 10, gy + 108, 34, 80);
    const wave = Math.sin(time * 4.2) * 4;
    ctx.fillStyle = '#fff5e4'; ctx.fillRect(gx - 12, gy - 113, w, 18); ctx.fillStyle = '#cc3828';
    for (let cx = gx - 12; cx < gx + w - 8; cx += 12) { ctx.fillRect(cx, gy - 113, 6, 9); ctx.fillRect(cx + 6, gy - 104, 6, 9); }
    ctx.fillStyle = '#f8ead4'; ctx.strokeStyle = '#c83424'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(gx - 11, gy - 95); ctx.quadraticCurveTo(gx + 10 + wave, gy - 40, gx - 11, gy + 18); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
    rrect(ctx, gx - 14, gy - 116, w, h, 10, null, '#6cf2a1', 5); rrect(ctx, gx - 19, gy - 118, 8, h + 4, 3, '#c88042', '#3d1c0a', 1.8);
    drawPillTag(ctx, gx - 68 + Math.sin(time * 5) * 4, gy - 128, `${stage.exitLabel} >>`, '#52e087', '#052212'); ctx.restore();
  }

  drawAcornLures(ctx, lures, time) {
    for (const l of lures) {
      ctx.save();
      if (!l.landed) { ctx.setLineDash([5, 5]); seg(ctx, [l.startX, l.startY, l.targetX, l.targetY], 'rgba(255,224,128,.6)', 2.2); ctx.setLineDash([]); }
      else {
        const pb = (l.ringAge * 0.95) % 1;
        for (let r = 0; r < 3; r++) { const f = (pb + r * 0.33) % 1, rad = 28 + f * (l.noiseRadius * 0.74); ctx.setLineDash(r === 2 ? [10, 6] : []); oval(ctx, l.x, l.y, rad, rad * 0.62, 0, null, `rgba(255,226,92,${Math.max(0.16, (1 - f) * 0.92).toFixed(3)})`, 4 - f * 1.4); }
        ctx.setLineDash([]);
      }
      oval(ctx, l.x, l.y + 8, 13, 5.5, 0, 'rgba(20,10,4,.36)'); ctx.translate(l.x, l.y - (l.z || 0)); ctx.rotate(l.landed ? 0.25 : time * 10);
      oval(ctx, 0, 3, 10.5, 12.5, 0, rGrad(ctx, -3, 0, 2, 0, 2, 14, [[0, '#f7b552'], [0.6, '#b05e1c'], [1, '#5e2c0b']]), '#2d1205', 2.2);
      ctx.fillStyle = '#633414'; ctx.strokeStyle = '#2d1205'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.ellipse(0, -6.5, 12.5, 6, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      seg(ctx, [0, -12, 2, -17], '#3d1d08', 2.5); ctx.restore();
      if (l.landed && l.ringAge < 2.6) drawPillTag(ctx, l.x, l.y - 28, '*CLACK!* DECOY', '#ffbe3d', '#241205');
    }
  }

  drawGravySpill(ctx, g, time) {
    ctx.save(); ctx.translate(g.x, g.y);
    const p = new Path2D(); p.moveTo(-g.rx * 0.92, -g.ry * 0.1);
    p.bezierCurveTo(-g.rx * 1.05, -g.ry * 0.95, -g.rx * 0.2, -g.ry * 1.12, g.rx * 0.25, -g.ry * 0.88);
    p.bezierCurveTo(g.rx * 0.88, -g.ry * 1.02, g.rx * 1.12, -g.ry * 0.15, g.rx * 0.92, g.ry * 0.45);
    p.bezierCurveTo(g.rx * 0.72, g.ry * 1.08, -g.rx * 0.15, g.ry * 1.05, -g.rx * 0.62, g.ry * 0.82);
    p.bezierCurveTo(-g.rx * 1.02, g.ry * 0.62, -g.rx * 0.98, g.ry * 0.2, -g.rx * 0.92, -g.ry * 0.1); p.closePath();
    ctx.fillStyle = rGrad(ctx, -g.rx * 0.22, -g.ry * 0.25, 4, 0, 0, g.rx * 1.1, [[0, 'rgba(154,84,34,.96)'], [0.6, 'rgba(98,48,16,.94)'], [1, 'rgba(56,24,8,.94)']]);
    ctx.fill(p); ctx.strokeStyle = 'rgba(240,174,90,.88)'; ctx.lineWidth = 2.6; ctx.stroke(p);
    oval(ctx, -g.rx * 0.34, -g.ry * 0.34, g.rx * 0.24, g.ry * 0.18, -0.22, 'rgba(255,232,180,.48)');
    dot(ctx, g.rx * 0.18, -g.ry * 0.14, 3.5 + Math.sin(time * 5 + g.x) * 1.5, null, 'rgba(255,222,158,.7)', 1.5);
    ctx.strokeStyle = 'rgba(255,244,218,.44)'; ctx.lineWidth = 1.6;
    for (const s of [-1, 1]) { const sy = (time * 18 + s * 7) % 14; ctx.beginPath(); ctx.moveTo(s * 16, -4 - sy); ctx.quadraticCurveTo(s * 16 + Math.sin(time * 4 + s) * 5, -12 - sy, s * 16, -20 - sy); ctx.stroke(); }
    ctx.font = 'bold 9.5px Consolas, monospace'; ctx.fillStyle = 'rgba(255,240,204,.94)'; ctx.textAlign = 'center'; ctx.fillText('GRAVY SLOW', 0, 5); ctx.restore();
  }

  drawObstacle(ctx, ob, time = 0) {
    ctx.save(); const x0 = ob.x - ob.w * 0.5, y0 = ob.y - ob.h * 0.5;
    if (ob.kind === 'counter') {
      rrect(ctx, x0 + 9, y0 + 16, ob.w, ob.h + 4, 8, 'rgba(18,8,3,.44)');
      rrect(ctx, x0 + 2, y0 + 10, ob.w - 4, ob.h + 2, 6, vGrad(ctx, y0 + ob.h - 16, y0 + ob.h + 12, [[0, '#6e381a'], [1, '#3a1a0a']]), '#240f05', 2.4);
      for (const dx of [x0 + 24, ob.x + 12]) { rrect(ctx, dx, y0 + ob.h - 5, 42, 11, 2, '#542912', '#2b1206', 1.2); rrect(ctx, dx + 14, y0 + ob.h - 1, 14, 3.5, 1.5, '#ffd05c'); }
      rrect(ctx, x0, y0 - 2, ob.w, ob.h - 6, 7, vGrad(ctx, y0 - 2, y0 + ob.h - 8, [[0, '#f8d8a2'], [0.55, '#e6b672'], [1, '#c88d48']]), '#361808', 2.6);
      ctx.strokeStyle = 'rgba(118,66,26,.24)'; ctx.lineWidth = 1.1; for (let bx = x0 + 14; bx < x0 + ob.w - 10; bx += 14) { ctx.beginPath(); ctx.moveTo(bx, y0 + 1); ctx.lineTo(bx, y0 + ob.h - 10); ctx.stroke(); }
      rrect(ctx, x0 + 10, y0 + ob.h - 14, 24, 20, 2, '#fff7e8', '#421d0c', 1.2);
      ctx.fillStyle = '#cf3226'; ctx.fillRect(x0 + 11, y0 + ob.h - 13, 11, 6); ctx.fillRect(x0 + 22, y0 + ob.h - 7, 11, 6); ctx.fillRect(x0 + 11, y0 + ob.h - 1, 11, 6);
      dot(ctx, ob.x - 36, ob.y - 7, 16.5, '#e4a44a', '#7a4412', 1.7); dot(ctx, ob.x - 36, ob.y - 7, 12.2, '#da5e1c'); dot(ctx, ob.x - 36, ob.y - 7, 4.4, '#fffaf0');
      if (Math.round(ob.x / 100) % 2 === 1) {
        rrect(ctx, ob.x - 4, ob.y - 22, 62, 29, 7, vGrad(ctx, ob.y - 22, ob.y + 7, [[0, '#f4f9fc'], [0.5, '#c6d5e0'], [1, '#8c9eae']]), '#384652', 1.8);
        rrect(ctx, ob.x + 3, ob.y - 16, 48, 17, 4, '#9eb0bf', '#5c6d7d', 1.2);
        oval(ctx, ob.x + 16, ob.y - 7, 7, 3.2, -0.3, '#f2781d'); oval(ctx, ob.x + 30, ob.y - 9, 6.5, 3, 0.25, '#f2781d'); oval(ctx, ob.x + 41, ob.y - 7, 7, 3.2, -0.45, '#468a2e');
        seg(ctx, [ob.x - 6, ob.y - 12, ob.x - 6, ob.y - 3, ob.x + 60, ob.y - 12, ob.x + 60, ob.y - 3], '#ffd05c', 2.4);
      } else {
        dot(ctx, ob.x + 6, ob.y - 7, 11, '#fff5e6', '#5e2c12', 1.4); dot(ctx, ob.x + 6, ob.y - 7, 7.5, '#cc1c3c');
        dot(ctx, ob.x + 38, ob.y - 8, 15.5, rGrad(ctx, ob.x + 34, ob.y - 12, 2, ob.x + 38, ob.y - 8, 16, [[0, '#ffe8b4'], [0.58, '#d47430'], [1, '#783412']]), '#4a1d08', 1.8); dot(ctx, ob.x + 38, ob.y - 8, 11, '#cf6a22');
        ctx.strokeStyle = 'rgba(255,250,235,.72)'; ctx.lineWidth = 1.8; const st = (time * 14) % 10; ctx.beginPath(); ctx.moveTo(ob.x + 34, ob.y - 13 - st); ctx.quadraticCurveTo(ob.x + 40, ob.y - 22 - st, ob.x + 34, ob.y - 30 - st); ctx.stroke();
      }
    } else if (ob.kind === 'cornrow') {
      rrect(ctx, x0 + 6, y0 + 11, ob.w, ob.h, 16, 'rgba(26,14,4,.42)'); rrect(ctx, x0 + 4, y0 + 5, ob.w - 8, ob.h - 8, 14, '#4e3a10', '#2d1f07', 2.2);
      for (let py = y0 + 14; py <= y0 + ob.h - 10; py += 21) for (let px = x0 + 14; px <= x0 + ob.w - 10; px += 21) {
        const jx = ((px * 7 + py * 11) % 9) - 4, jy = ((px * 13 + py * 5) % 7) - 3;
        dot(ctx, px + jx, py + jy, 15.5, (px + py) % 2 === 0 ? '#6d8a22' : '#8da82c', '#2e420e', 1.5);
        oval(ctx, px + jx - 6, py + jy + 2, 11, 4.4, -0.52, '#4d731a'); oval(ctx, px + jx + 6, py + jy - 2, 10.5, 4.2, 0.45, '#deb032'); oval(ctx, px + jx + 1, py + jy - 1, 7.6, 4.2, 0.3, '#ffe052', '#7d5410', 1.2);
      }
      drawPumpkin(ctx, x0 + ob.w - 11, y0 + ob.h - 10, 12.5, false);
    } else if (ob.kind === 'fence') {
      rrect(ctx, x0 + 6, y0 + 9, ob.w, ob.h, 6, 'rgba(20,10,3,.36)');
      if (ob.w >= ob.h) {
        for (const ry of [y0 + 6, y0 + ob.h - 16]) { rrect(ctx, x0 + 2, ry, ob.w - 4, 10, 3, vGrad(ctx, ry, ry + 10, [[0, '#c28246'], [1, '#6e3e19']]), '#361b08', 1.8); ctx.fillStyle = 'rgba(255,226,168,.42)'; ctx.fillRect(x0 + 5, ry + 1.5, ob.w - 10, 2.2); }
        for (const px of [x0 + 8, ob.x - 8, x0 + ob.w - 24]) { rrect(ctx, px, y0 - 2, 16, ob.h + 4, 4, vGrad(ctx, y0, y0 + ob.h, [[0, '#ae6f36'], [1, '#592f12']]), '#2b1306', 2); ctx.fillStyle = '#e6aa66'; ctx.fillRect(px + 2.5, y0, 11, 4); dot(ctx, px + 8, y0 + 11, 1.8, '#2b221e'); dot(ctx, px + 8, y0 + ob.h - 11, 1.8, '#2b221e'); }
      } else {
        for (const rx of [x0 + 6, x0 + ob.w - 16]) rrect(ctx, rx, y0 + 2, 10, ob.h - 4, 3, vGrad(ctx, y0, y0 + ob.h, [[0, '#c28246'], [1, '#6e3e19']]), '#361b08', 1.8);
        for (const py of [y0 + 6, ob.y - 8, y0 + ob.h - 22]) { rrect(ctx, x0 - 2, py, ob.w + 4, 16, 4, vGrad(ctx, py, py + 16, [[0, '#ae6f36'], [1, '#592f12']]), '#2b1306', 2); ctx.fillStyle = '#e6aa66'; ctx.fillRect(x0, py + 2, ob.w, 3.5); dot(ctx, x0 + 10, py + 8, 1.8, '#2b221e'); dot(ctx, x0 + ob.w - 10, py + 8, 1.8, '#2b221e'); }
      }
    } else {
      rrect(ctx, x0 + 8, y0 + 12, ob.w, ob.h, 8, 'rgba(20,9,3,.38)');
      rrect(ctx, x0, y0, ob.w, ob.h, 5, vGrad(ctx, y0, y0 + ob.h, [[0, ob.kind === 'pumpkin-cart' ? '#ad5926' : '#9c602e'], [1, ob.kind === 'pumpkin-cart' ? '#6b3011' : '#5e3415']]));
      ctx.strokeStyle = 'rgba(42,18,6,.45)'; ctx.lineWidth = 1.6;
      if (ob.w >= ob.h) { for (let py = y0 + 12; py < y0 + ob.h - 4; py += 12) { ctx.beginPath(); ctx.moveTo(x0 + 2, py); ctx.lineTo(x0 + ob.w - 2, py); ctx.stroke(); } }
      else { for (let px = x0 + 14; px < x0 + ob.w - 4; px += 14) { ctx.beginPath(); ctx.moveTo(px, y0 + 2); ctx.lineTo(px, y0 + ob.h - 2); ctx.stroke(); } }
      seg(ctx, [x0 + 3, y0 + 3, x0 + ob.w - 3, y0 + 3], 'rgba(255,206,134,.32)', 2); rrect(ctx, x0, y0, ob.w, ob.h, 5, null, '#331908', 2.6);
      if (ob.kind === 'pumpkin-cart') { drawPumpkin(ctx, ob.x - 26, ob.y - 2, 14, false); drawPumpkin(ctx, ob.x + 19, ob.y, 15, false); }
      else if (ob.kind === 'wagon') { ctx.strokeStyle = '#ffcb52'; ctx.lineWidth = 2; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(ob.x + i * 16 - 5, ob.y - 4); ctx.lineTo(ob.x + i * 16 + 7, ob.y + 5); ctx.stroke(); } }
    }
    ctx.restore();
  }

  drawHidingSpot(ctx, sp, turkey, time) {
    const occ = turkey.hiddenIn === sp, near = turkey.nearHideSpot === sp; ctx.save();
    oval(ctx, sp.x + 6, sp.y + 18, sp.r * 1.08, sp.r * 0.62, 0, 'rgba(18,10,4,.36)');
    if (sp.kind === 'haystack') {
      dot(ctx, sp.x, sp.y, sp.r, rGrad(ctx, sp.x - 10, sp.y - 12, 4, sp.x, sp.y, sp.r, [[0, '#ffef96'], [0.55, '#f0ae30'], [1, '#a86414']]), '#6e3f0b', 2.8);
      dot(ctx, sp.x - 5, sp.y - 7, sp.r * 0.62, '#ffdc6a'); ctx.setLineDash([7, 4]); dot(ctx, sp.x, sp.y, sp.r * 0.78, null, '#7d4916', 3); ctx.setLineDash([]);
      ctx.strokeStyle = '#c47d19'; ctx.lineWidth = 2.2;
      for (let a = 0; a < 14; a++) { const ang = (a / 14) * TAU + (occ ? Math.sin(time * 12 + a) * 0.04 : 0), r0 = sp.r - 10, r1 = sp.r + 8 + (a % 2) * 3; ctx.beginPath(); ctx.moveTo(sp.x + Math.cos(ang) * r0, sp.y + Math.sin(ang) * r0); ctx.lineTo(sp.x + Math.cos(ang + 0.1) * r1, sp.y + Math.sin(ang + 0.1) * r1); ctx.stroke(); }
    } else if (sp.kind === 'barrel') {
      dot(ctx, sp.x, sp.y, sp.r * 0.88, rGrad(ctx, sp.x - 10, sp.y - 10, 4, sp.x, sp.y, sp.r * 0.9, [[0, '#ba7238'], [0.65, '#7c451c'], [1, '#4a250c']]));
      ctx.strokeStyle = 'rgba(42,18,6,.45)'; ctx.lineWidth = 1.6; for (let dx = -16; dx <= 16; dx += 11) { ctx.beginPath(); ctx.moveTo(sp.x + dx, sp.y - 26); ctx.lineTo(sp.x + dx, sp.y + 26); ctx.stroke(); }
      dot(ctx, sp.x, sp.y, sp.r * 0.88, null, '#333942', 5);
    } else {
      const s = 35; rrect(ctx, sp.x - s, sp.y - s, s * 2, s * 2, 6, '#592e10');
      rrect(ctx, sp.x - s + 3, sp.y - s + 3, s * 2 - 6, s * 2 - 16, 4, vGrad(ctx, sp.y - s, sp.y + s - 12, [[0, '#e3a55c'], [1, '#a86426']]));
      for (const dy of [-18, -5, 8]) seg(ctx, [sp.x - s + 8, sp.y + dy, sp.x + s - 8, sp.y + dy], 'rgba(62,31,10,.46)', 1.8);
      seg(ctx, [sp.x - s + 9, sp.y - s + 9, sp.x + s - 9, sp.y + s - 20], '#ba7634', 8);
      oval(ctx, sp.x + 18, sp.y - 22, 7, 4, -0.4, '#4e9632', '#204514', 1.2); oval(ctx, sp.x + 22, sp.y - 18, 6, 3.2, 0.3, '#f2781d', '#6e2e06', 1.1);
      rrect(ctx, sp.x - s, sp.y - s, s * 2, s * 2, 6, null, '#291206', 2.6);
      for (const cx of [-s + 6, s - 6]) for (const cy of [-s + 6, s - 16, s - 5]) dot(ctx, sp.x + cx, sp.y + cy, 2.3, '#39404a');
    }
    if (occ) {
      oval(ctx, sp.x, sp.y - 1, 24, 12, 0, 'rgba(18,9,3,.95)'); const g = Math.sin(time * 3.5) * 1.6;
      dot(ctx, sp.x - 8, sp.y - 2, 6.8, '#fff'); dot(ctx, sp.x + 8, sp.y - 2, 6.8, '#fff'); dot(ctx, sp.x - 6.5 + g, sp.y - 2, 2.9, '#140c08'); dot(ctx, sp.x + 9.5 + g, sp.y - 2, 2.9, '#140c08');
      dot(ctx, sp.x - 8.5, sp.y - 4.2, 1.5, '#fff'); dot(ctx, sp.x + 7.5, sp.y - 4.2, 1.5, '#fff');
      poly(ctx, [sp.x - 4.5, sp.y + 4.5, sp.x + 4.5, sp.y + 4.5, sp.x, sp.y + 11.5], '#ffd43b'); drawPillTag(ctx, sp.x, sp.y - sp.r - 15, 'HIDDEN! [E]', '#47d97a', '#052110');
    } else if (near) drawPillTag(ctx, sp.x, sp.y - sp.r - 15, '[E] HIDE', '#ffbe3d', '#241307');
    ctx.restore();
  }

  drawPickup(ctx, p, time) {
    const bob = Math.sin(time * 4.5 + p.x * 0.03) * 4; ctx.save(); oval(ctx, p.x, p.y + 18, 12, 5, 0, 'rgba(0,0,0,.22)'); ctx.translate(p.x, p.y + bob);
    if (p.kind === 'corn') {
      oval(ctx, -7, 5, 10, 14, -0.45, '#3f7d29', '#234a16', 1.6); oval(ctx, 7, 5, 10, 14, 0.45, '#3f7d29', '#234a16', 1.6);
      oval(ctx, 0, -2, 9.5, 16, 0, rGrad(ctx, -3, -6, 2, 0, -2, 16, [[0, '#fff4a8'], [0.55, '#ffd036'], [1, '#cc8414']]), '#8c550b', 1.8);
      for (let ky = -10; ky <= 6; ky += 5) for (let kx = -4; kx <= 4; kx += 4) dot(ctx, kx, ky, 1.1, 'rgba(168,98,12,.42)');
    } else {
      ctx.shadowColor = '#ff385c'; ctx.shadowBlur = 14;
      for (const [cx, cy, cr] of [[-6.5, 2.5, 8], [6.5, 2.5, 8], [0, -7, 8.6]]) dot(ctx, cx, cy, cr, rGrad(ctx, cx - 2.5, cy - 2.5, 1, cx, cy, cr, [[0, '#ff8aa0'], [0.45, '#e02046'], [1, '#820e25']]));
      ctx.shadowBlur = 0; dot(ctx, -2.5, -9.5, 2.3, '#ffe5eb'); dot(ctx, -8.5, 0, 1.9, '#ffe5eb'); dot(ctx, 4.5, 0, 1.9, '#ffe5eb'); oval(ctx, 4, -15, 6, 3, -0.4, '#4e9632');
    }
    ctx.restore();
  }

  drawPineTree(ctx, x, bY, hw, h) {
    for (let t = 0; t < 3; t++) { const ty = bY - t * (h * 0.27), tw = hw * (1 - t * 0.22); poly(ctx, [x, ty - h * 0.44, x - tw, ty, x + tw, ty], ctx.fillStyle); }
  }

  drawFlockAndCages(ctx, flock, turkey, time) {
    if (!flock) return;
    ctx.save();
    for (const c of flock.cages) {
      if (!c.freed) {
        const near = Math.hypot(turkey.x - c.x, turkey.y - c.y) <= 82, bob = Math.sin(time * 6 + c.id) * 2;
        oval(ctx, c.x, c.y + 23, 30, 10, 0, 'rgba(0,0,0,.34)'); rrect(ctx, c.x - 26, c.y - 24, 52, 44, 6, '#70431e', '#2d1608', 2.4);
        dot(ctx, c.x, c.y + 2 + bob, 12, '#be5a24', '#2b1206', 1.8); dot(ctx, c.x - 4.5, c.y - 1 + bob, 3.2, '#fff'); dot(ctx, c.x + 4.5, c.y - 1 + bob, 3.2, '#fff');
        dot(ctx, c.x - 3.8, c.y - 1 + bob, 1.5, '#140c08'); dot(ctx, c.x + 5.2, c.y - 1 + bob, 1.5, '#140c08');
        poly(ctx, [c.x - 3.2, c.y + 3 + bob, c.x + 3.2, c.y + 3 + bob, c.x, c.y + 8 + bob], '#ffbe3d');
        ctx.strokeStyle = '#cf944c'; ctx.lineWidth = 3.2; for (let bx = c.x - 16; bx <= c.x + 16; bx += 8) { ctx.beginPath(); ctx.moveTo(bx, c.y - 22); ctx.lineTo(bx, c.y + 18); ctx.stroke(); }
        rrect(ctx, c.x + 13, c.y - 2, 11, 12, 2.5, '#ffd046', '#4d2b06', 1.5);
        drawPillTag(ctx, c.x, c.y - 36, near ? `[E] FREE ${c.name.toUpperCase()}!` : `CAGED ${c.name.toUpperCase()} [E]`, near ? '#52e087' : '#ffbe3d', '#1c1006');
      } else {
        const fy = c.py - Math.abs(Math.sin(c.hopPhase + time * 4)) * 9; oval(ctx, c.px, c.py + 15, 14, 5.5, 0, 'rgba(0,0,0,.28)');
        for (let i = -2; i <= 2; i++) oval(ctx, c.px - 11, fy - 2 + i * 3.1, 10, 4, i * 0.28 - 0.15, i % 2 === 0 ? '#e67824' : '#ffbe3d', '#3a1608', 1.3);
        dot(ctx, c.px, fy, 13, '#b54c1e', '#2b1006', 2); dot(ctx, c.px + 9, fy - 8, 7.6, '#cf5b24', '#2b1006', 1.8);
        dot(ctx, c.px + 11.5, fy - 9, 2.8, '#fff'); dot(ctx, c.px + 12.2, fy - 9, 1.4, '#120a06');
        poly(ctx, [c.px + 15, fy - 8, c.px + 22, fy - 5.5, c.px + 15, fy - 3], '#ffd036'); dot(ctx, c.px + 14.5, fy - 2, 2.6, '#e03131');
      }
    }
    ctx.restore();
  }
}
