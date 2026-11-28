// Interactive world prop renderer: Cast-Iron 450°F Roasting Ranges & Brick Smokehouses with
// sculpted volumetric flames, gourmet Thanksgiving butcher islands (silver turkey roasting pan,
// pumpkin pie, copper pot), hiding spots, gravy spills, Acorn Decoys, Flock Cages, and Freedom Window.

import { WORLD_HEIGHT } from '../levels/stages.js';
import { TAU, dot, oval, rrect, vGrad, rGrad, drawPillTag } from './canvas-kit.js';

export class WorldPropRenderer {
  drawWorldProps(ctx, stage, hazards, turkey, time) {
    for (const g of stage.gravySpills) this.drawGravySpill(ctx, g, time);
    for (const ob of stage.obstacles) this.drawObstacle(ctx, ob, time);
    for (const spot of stage.hidingSpots) this.drawHidingSpot(ctx, spot, turkey, time);
    for (const oven of hazards.ovens) this.drawOven(ctx, oven, stage.theme, time);
    for (const p of hazards.pickups) { if (!p.collected) this.drawPickup(ctx, p, time); }
    this.drawEscapeGoal(ctx, stage, time);
  }

  drawAcornLures(ctx, lures, time) {
    for (const lure of lures) {
      ctx.save();
      if (!lure.landed) {
        ctx.strokeStyle = 'rgba(255,224,128,0.6)'; ctx.lineWidth = 2.2; ctx.setLineDash([5, 5]);
        ctx.beginPath(); ctx.moveTo(lure.startX, lure.startY); ctx.lineTo(lure.targetX, lure.targetY); ctx.stroke(); ctx.setLineDash([]);
      } else {
        const pulseBase = (lure.ringAge * 0.95) % 1;
        for (let r = 0; r < 3; r++) {
          const frac = (pulseBase + r * 0.33) % 1, rad = 26 + frac * (lure.noiseRadius * 0.72);
          ctx.setLineDash(r === 2 ? [10, 6] : []);
          oval(ctx, lure.x, lure.y, rad, rad * 0.62, 0, null, `rgba(255,220,86,${Math.max(0.12, (1 - frac) * 0.85).toFixed(3)})`, 3.6 - frac * 1.4);
        }
        ctx.setLineDash([]);
      }
      oval(ctx, lure.x, lure.y + 8, 13, 5.5, 0, 'rgba(20,10,4,0.36)');
      ctx.translate(lure.x, lure.y - (lure.z || 0)); ctx.rotate(lure.landed ? 0.25 : time * 10);
      oval(ctx, 0, 3, 10.5, 12.5, 0, rGrad(ctx, -3, 0, 2, 0, 2, 14, [[0, '#f7b552'], [0.6, '#b05e1c'], [1, '#5e2c0b']]), '#2d1205', 2.2);
      ctx.fillStyle = '#633414'; ctx.strokeStyle = '#2d1205'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.ellipse(0, -6.5, 12.5, 6, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#3d1d08'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(2, -17); ctx.stroke();
      ctx.restore();
      if (lure.landed && lure.ringAge < 2.6) drawPillTag(ctx, lure.x, lure.y - 28, '*CLACK!* DECOY', '#ffbe3d', '#241205');
    }
  }

  drawGravySpill(ctx, g, time) {
    ctx.save(); ctx.translate(g.x, g.y);
    const p = new Path2D();
    p.moveTo(-g.rx * 0.92, -g.ry * 0.1);
    p.bezierCurveTo(-g.rx * 1.05, -g.ry * 0.95, -g.rx * 0.2, -g.ry * 1.12, g.rx * 0.25, -g.ry * 0.88);
    p.bezierCurveTo(g.rx * 0.88, -g.ry * 1.02, g.rx * 1.12, -g.ry * 0.15, g.rx * 0.92, g.ry * 0.45);
    p.bezierCurveTo(g.rx * 0.72, g.ry * 1.08, -g.rx * 0.15, g.ry * 1.05, -g.rx * 0.62, g.ry * 0.82);
    p.bezierCurveTo(-g.rx * 1.02, g.ry * 0.62, -g.rx * 0.98, g.ry * 0.2, -g.rx * 0.92, -g.ry * 0.1);
    p.closePath();
    ctx.fillStyle = rGrad(ctx, -g.rx * 0.22, -g.ry * 0.25, 4, 0, 0, g.rx * 1.1, [[0, 'rgba(148,80,32,0.96)'], [0.6, 'rgba(96,46,16,0.94)'], [1, 'rgba(56,24,8,0.94)']]);
    ctx.fill(p); ctx.strokeStyle = 'rgba(235,168,86,0.86)'; ctx.lineWidth = 2.6; ctx.stroke(p);
    oval(ctx, -g.rx * 0.34, -g.ry * 0.34, g.rx * 0.24, g.ry * 0.18, -0.22, 'rgba(255,228,176,0.46)');
    dot(ctx, g.rx * 0.18, -g.ry * 0.14, 3.5 + Math.sin(time * 5 + g.x) * 1.5, null, 'rgba(255,222,158,0.7)', 1.5);
    ctx.strokeStyle = 'rgba(255,244,218,0.42)'; ctx.lineWidth = 1.6;
    for (const s of [-1, 1]) {
      const sy = (time * 18 + s * 7) % 14;
      ctx.beginPath(); ctx.moveTo(s * 16, -4 - sy); ctx.quadraticCurveTo(s * 16 + Math.sin(time * 4 + s) * 5, -12 - sy, s * 16, -20 - sy); ctx.stroke();
    }
    ctx.font = 'bold 9.5px Consolas, monospace'; ctx.fillStyle = 'rgba(255,240,204,0.94)'; ctx.textAlign = 'center'; ctx.fillText('GRAVY SLOW', 0, 5);
    ctx.restore();
  }

  drawObstacle(ctx, ob, time = 0) {
    ctx.save();
    const x0 = ob.x - ob.w * 0.5, y0 = ob.y - ob.h * 0.5;
    rrect(ctx, x0 + 8, y0 + 12, ob.w, ob.h, 8, 'rgba(20,9,3,0.38)');

    if (ob.kind === 'counter') {
      rrect(ctx, x0, y0, ob.w, ob.h, 7, '#4d2511');
      rrect(ctx, x0 + 4, y0 + 4, ob.w - 8, ob.h - 14, 5, vGrad(ctx, y0, y0 + ob.h - 10, [[0, '#f4cf96'], [0.55, '#e2b26e'], [1, '#c9904c']]));
      ctx.strokeStyle = 'rgba(118,66,26,0.24)'; ctx.lineWidth = 1.1;
      for (let bx = x0 + 16; bx < x0 + ob.w - 10; bx += 14) { ctx.beginPath(); ctx.moveTo(bx, y0 + 5); ctx.lineTo(bx, y0 + ob.h - 11); ctx.stroke(); }
      rrect(ctx, x0 + 12, y0 + ob.h - 15, 24, 15, 2, '#fff7e8', '#421d0c', 1.2);
      ctx.fillStyle = '#cf3226'; ctx.fillRect(x0 + 13, y0 + ob.h - 14, 11, 6); ctx.fillRect(x0 + 24, y0 + ob.h - 8, 11, 7);

      dot(ctx, ob.x - 36, ob.y - 6, 16, '#e0a04a', '#7a4412', 1.7);
      dot(ctx, ob.x - 36, ob.y - 6, 12, '#d85c1c'); dot(ctx, ob.x - 36, ob.y - 6, 4.4, '#fffaf0');
      if (Math.round(ob.x / 100) % 2 === 1) {
        rrect(ctx, ob.x - 4, ob.y - 20, 62, 29, 7, vGrad(ctx, ob.y - 20, ob.y + 9, [[0, '#eef5fa'], [0.5, '#c2d0dc'], [1, '#8c9eae']]), '#384652', 1.8);
        rrect(ctx, ob.x + 3, ob.y - 14, 48, 17, 4, '#9eb0bf', '#5c6d7d', 1.2);
        oval(ctx, ob.x + 16, ob.y - 5, 7, 3.2, -0.3, '#f2781d'); oval(ctx, ob.x + 30, ob.y - 7, 6.5, 3, 0.25, '#f2781d'); oval(ctx, ob.x + 41, ob.y - 5, 7, 3.2, -0.45, '#468a2e');
        ctx.strokeStyle = '#ffd05c'; ctx.lineWidth = 2.4; ctx.beginPath();
        ctx.moveTo(ob.x - 6, ob.y - 10); ctx.lineTo(ob.x - 6, ob.y - 1); ctx.moveTo(ob.x + 60, ob.y - 10); ctx.lineTo(ob.x + 60, ob.y - 1); ctx.stroke();
      } else {
        dot(ctx, ob.x + 6, ob.y - 5, 11, '#fff5e6', '#5e2c12', 1.4); dot(ctx, ob.x + 6, ob.y - 5, 7.5, '#cc1c3c');
        dot(ctx, ob.x + 38, ob.y - 6, 15.5, rGrad(ctx, ob.x + 34, ob.y - 10, 2, ob.x + 38, ob.y - 6, 16, [[0, '#ffe4ab'], [0.58, '#d47430'], [1, '#783412']]), '#4a1d08', 1.8);
        dot(ctx, ob.x + 38, ob.y - 6, 11, '#cf6a22');
        ctx.strokeStyle = 'rgba(255,250,235,0.68)'; ctx.lineWidth = 1.8; const st = (time * 14) % 10;
        ctx.beginPath(); ctx.moveTo(ob.x + 34, ob.y - 11 - st); ctx.quadraticCurveTo(ob.x + 40, ob.y - 20 - st, ob.x + 34, ob.y - 28 - st); ctx.stroke();
      }
      rrect(ctx, x0, y0, ob.w, ob.h, 7, null, '#291206', 2.8);
    } else if (ob.kind === 'cornrow') {
      rrect(ctx, x0, y0, ob.w, ob.h, 9, vGrad(ctx, y0, y0 + ob.h, [[0, '#d4a634'], [0.52, '#926f1d'], [1, '#584110']]), '#382809', 2.8);
      for (let py = y0 + 18; py < y0 + ob.h - 10; py += 24) {
        for (let px = x0 + 16; px < x0 + ob.w - 10; px += 26) {
          oval(ctx, px - 5, py + 3, 9, 4.5, -0.45, '#4c7c22'); oval(ctx, px + 4, py - 1, 8, 4.8, 0.35, '#ffd442', '#7d5410', 1.2);
        }
      }
      this.drawMiniPumpkin(ctx, x0 + ob.w - 14, y0 + ob.h - 12, 11);
    } else {
      rrect(ctx, x0, y0, ob.w, ob.h, 5, vGrad(ctx, y0, y0 + ob.h, [[0, ob.kind === 'pumpkin-cart' ? '#ad5926' : '#9c602e'], [1, ob.kind === 'pumpkin-cart' ? '#6b3011' : '#5e3415']]));
      ctx.strokeStyle = 'rgba(42,18,6,0.45)'; ctx.lineWidth = 1.6;
      if (ob.w >= ob.h) { for (let py = y0 + 12; py < y0 + ob.h - 4; py += 12) { ctx.beginPath(); ctx.moveTo(x0 + 2, py); ctx.lineTo(x0 + ob.w - 2, py); ctx.stroke(); } }
      else { for (let px = x0 + 14; px < x0 + ob.w - 4; px += 14) { ctx.beginPath(); ctx.moveTo(px, y0 + 2); ctx.lineTo(px, y0 + ob.h - 2); ctx.stroke(); } }
      ctx.strokeStyle = 'rgba(255,206,134,0.32)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0 + 3, y0 + 3); ctx.lineTo(x0 + ob.w - 3, y0 + 3); ctx.stroke();
      rrect(ctx, x0, y0, ob.w, ob.h, 5, null, '#331908', 2.6);
      if (ob.kind === 'pumpkin-cart') { this.drawMiniPumpkin(ctx, ob.x - 26, ob.y - 2, 14); this.drawMiniPumpkin(ctx, ob.x + 19, ob.y, 15); }
      else if (ob.kind === 'wagon') {
        ctx.strokeStyle = '#ffcb52'; ctx.lineWidth = 2;
        for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(ob.x + i * 16 - 5, ob.y - 4); ctx.lineTo(ob.x + i * 16 + 7, ob.y + 5); ctx.stroke(); }
      }
    }
    ctx.restore();
  }

  drawMiniPumpkin(ctx, x, y, r) {
    oval(ctx, x, y, r * 1.15, r * 0.88, 0, rGrad(ctx, x - r * 0.3, y - r * 0.3, 2, x, y, r * 1.25, [[0, '#ffa93b'], [0.55, '#eb6b1c'], [1, '#a83d0d']]), '#7d2c08', 1.5);
    oval(ctx, x, y, r * 0.55, r * 0.84, 0, null, 'rgba(132,46,10,0.52)', 1.4);
    ctx.fillStyle = '#486e25'; ctx.fillRect(x - 2, y - r * 1.15, 4, r * 0.45);
  }

  drawHidingSpot(ctx, spot, turkey, time) {
    const isOccupied = turkey.hiddenIn === spot, isNear = turkey.nearHideSpot === spot;
    ctx.save();
    oval(ctx, spot.x + 6, spot.y + 18, spot.r * 1.08, spot.r * 0.62, 0, 'rgba(18,10,4,0.34)');

    if (spot.kind === 'haystack') {
      dot(ctx, spot.x, spot.y, spot.r, rGrad(ctx, spot.x - 10, spot.y - 12, 4, spot.x, spot.y, spot.r, [[0, '#ffea85'], [0.55, '#eca92e'], [1, '#a86414']]), '#6e3f0b', 2.8);
      dot(ctx, spot.x - 5, spot.y - 7, spot.r * 0.62, '#ffd862'); ctx.setLineDash([7, 4]); dot(ctx, spot.x, spot.y, spot.r * 0.78, null, '#7d4916', 3); ctx.setLineDash([]);
      ctx.strokeStyle = '#c47d19'; ctx.lineWidth = 2.2;
      for (let a = 0; a < 14; a++) { const ang = (a / 14) * TAU + (isOccupied ? Math.sin(time * 12 + a) * 0.04 : 0), r0 = spot.r - 10, r1 = spot.r + 8 + (a % 2) * 3; ctx.beginPath(); ctx.moveTo(spot.x + Math.cos(ang) * r0, spot.y + Math.sin(ang) * r0); ctx.lineTo(spot.x + Math.cos(ang + 0.1) * r1, spot.y + Math.sin(ang + 0.1) * r1); ctx.stroke(); }
    } else if (spot.kind === 'barrel') {
      dot(ctx, spot.x, spot.y, spot.r * 0.88, rGrad(ctx, spot.x - 10, spot.y - 10, 4, spot.x, spot.y, spot.r * 0.9, [[0, '#ba7238'], [0.65, '#7c451c'], [1, '#4a250c']]));
      ctx.strokeStyle = 'rgba(42,18,6,0.45)'; ctx.lineWidth = 1.6;
      for (let dx = -16; dx <= 16; dx += 11) { ctx.beginPath(); ctx.moveTo(spot.x + dx, spot.y - 26); ctx.lineTo(spot.x + dx, spot.y + 26); ctx.stroke(); }
      dot(ctx, spot.x, spot.y, spot.r * 0.88, null, '#333942', 5);
    } else {
      const s = 35, cg = ctx.createLinearGradient(spot.x - s, spot.y - s, spot.x + s, spot.y + s); cg.addColorStop(0, '#cf8d48'); cg.addColorStop(1, '#854d1d');
      rrect(ctx, spot.x - s, spot.y - s, s * 2, s * 2, 5, cg);
      ctx.strokeStyle = 'rgba(62,31,10,0.48)'; ctx.lineWidth = 1.8; for (const dy of [-14, 0, 14]) { ctx.beginPath(); ctx.moveTo(spot.x - s + 8, spot.y + dy); ctx.lineTo(spot.x + s - 8, spot.y + dy); ctx.stroke(); }
      ctx.strokeStyle = '#a8682e'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(spot.x - s + 8, spot.y - s + 8); ctx.lineTo(spot.x + s - 8, spot.y + s - 8); ctx.stroke();
      ctx.strokeStyle = '#5c3111'; ctx.lineWidth = 7; ctx.strokeRect(spot.x - s + 3.5, spot.y - s + 3.5, s * 2 - 7, s * 2 - 7);
      rrect(ctx, spot.x - s, spot.y - s, s * 2, s * 2, 5, null, '#2e1607', 2.5);
      for (const cx of [-s + 6, s - 6]) for (const cy of [-s + 6, s - 6]) dot(ctx, spot.x + cx, spot.y + cy, 2.4, '#292d33');
    }

    if (isOccupied) {
      oval(ctx, spot.x, spot.y - 1, 23, 11, 0, 'rgba(18,9,3,0.94)');
      const g = Math.sin(time * 3.5) * 1.6;
      dot(ctx, spot.x - 8, spot.y - 2, 6.4, '#fff'); dot(ctx, spot.x + 8, spot.y - 2, 6.4, '#fff');
      dot(ctx, spot.x - 6.5 + g, spot.y - 2, 2.8, '#140c08'); dot(ctx, spot.x + 9.5 + g, spot.y - 2, 2.8, '#140c08');
      dot(ctx, spot.x - 8.5, spot.y - 4.2, 1.4, '#fff'); dot(ctx, spot.x + 7.5, spot.y - 4.2, 1.4, '#fff');
      ctx.fillStyle = '#ffd43b'; ctx.beginPath(); ctx.moveTo(spot.x - 4.5, spot.y + 4.5); ctx.lineTo(spot.x + 4.5, spot.y + 4.5); ctx.lineTo(spot.x, spot.y + 11); ctx.closePath(); ctx.fill();
      drawPillTag(ctx, spot.x, spot.y - spot.r - 15, 'HIDDEN! [E]', '#47d97a', '#052110');
    } else if (isNear) {
      drawPillTag(ctx, spot.x, spot.y - spot.r - 15, '[E] HIDE', '#ffbe3d', '#241307');
    }
    ctx.restore();
  }

  drawOven(ctx, oven, theme, time) {
    const dir = oven.dir === 'down' ? 1 : -1, isBrick = theme !== 'kitchen', hot = oven.blastState !== 'idle', bx = oven.x - 62, by = oven.y - 40, bw = 124, bh = 80;
    ctx.save(); rrect(ctx, bx + 6, by + 9, bw, bh, 11, 'rgba(12,5,2,0.46)');
    if (hot) dot(ctx, oven.x, oven.y + dir * 24, 96, rGrad(ctx, oven.x, oven.y + dir * 24, 10, oven.x, oven.y + dir * 24, 96, [[0, 'rgba(255,146,38,0.44)'], [1, 'rgba(255,80,18,0)']]));
    if (isBrick) {
      rrect(ctx, bx, by, bw, bh, 9, vGrad(ctx, by, by + bh, [[0, '#a8422a'], [0.55, '#82311e'], [1, '#541e12']]), '#301009', 3);
      ctx.strokeStyle = 'rgba(244,218,184,0.28)'; ctx.lineWidth = 1.4;
      for (let ry = by + 15; ry < by + bh - 6; ry += 15) {
        ctx.beginPath(); ctx.moveTo(bx + 3, ry); ctx.lineTo(bx + bw - 3, ry); ctx.stroke();
        const off = Math.round((ry - by) / 15) % 2 === 0 ? 0 : 12;
        for (let rx = bx + 18 + off; rx < bx + bw - 8; rx += 24) { ctx.beginPath(); ctx.moveTo(rx, ry - 15); ctx.lineTo(rx, ry); ctx.stroke(); }
      }
      rrect(ctx, bx - 5, oven.dir === 'down' ? by - 5 : by + bh - 7, bw + 10, 13, 4, '#7d7367', '#2b2520', 2);
    } else {
      rrect(ctx, bx, by, bw, bh, 10, vGrad(ctx, by, by + bh, [[0, '#555e6e'], [0.42, '#343b47'], [1, '#1c2028']]), '#8a97ad', 3);
      const hoodY = oven.dir === 'down' ? by + 3 : by + bh - 13, knobY = oven.dir === 'down' ? by + 68 : by + 12;
      rrect(ctx, bx + 6, hoodY, bw - 12, 10, 4, vGrad(ctx, hoodY, hoodY + 10, [[0, '#f2b866'], [0.5, '#c9742c'], [1, '#753912']]), '#421e08', 1.4);
      for (const rx of [bx + 9, bx + bw - 9]) { dot(ctx, rx, by + 16, 2.4, '#a2b0c6'); dot(ctx, rx, by + bh - 16, 2.4, '#a2b0c6'); }
      for (const kx of [bx + 15, bx + bw - 15]) { dot(ctx, kx, knobY, 5.2, '#d93829', '#ffdf88', 1.5); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(kx, knobY); ctx.lineTo(kx + 3, knobY - 2); ctx.stroke(); }
    }
    const fx = bx + 18, fy = by + 18, fw = bw - 36, fh = 42, plaqueY = oven.dir === 'down' ? by - 10 : by + bh - 12, mouthY = oven.y + dir * 40;
    const stops = oven.blastState === 'fire' ? [[0, '#fffce0'], [0.38, '#ff9824'], [0.82, '#d92f16'], [1, '#781308']] : oven.blastState === 'warn' ? [[0, '#ffd466'], [0.6, '#d94e16'], [1, '#701908']] : [[0, '#5e2414'], [1, '#260d07']];
    rrect(ctx, fx, fy, fw, fh, 7, vGrad(ctx, fy, fy + fh, stops));
    if (hot) oval(ctx, oven.x, fy + (dir > 0 ? fh - 8 : 8), fw * 0.36, 7, 0, 'rgba(255,252,210,0.88)');
    ctx.strokeStyle = '#181b21'; ctx.lineWidth = 3.4;
    for (let gx = fx + 12; gx < fx + fw - 4; gx += 12) { ctx.beginPath(); ctx.moveTo(gx, fy); ctx.lineTo(gx, fy + fh); ctx.stroke(); }
    rrect(ctx, fx, fy, fw, fh, 7, null, '#7a8699', 2.2);
    rrect(ctx, bx + 32, oven.dir === 'down' ? by + 64 : by + 9, bw - 64, 6.5, 3, '#f7cc64', '#6b420c', 1.4);
    rrect(ctx, bx + 5, plaqueY, bw - 10, 22, 6, hot ? '#d92921' : '#2a303b', '#ffd462', 2);
    ctx.fillStyle = '#fff9eb'; ctx.font = '900 10.5px Consolas, monospace'; ctx.textAlign = 'center'; ctx.fillText(oven.label, oven.x, plaqueY + 15);
    if (oven.blastState === 'warn') {
      const pulse = 0.28 + Math.sin(time * 24) * 0.14;
      ctx.fillStyle = vGrad(ctx, mouthY, mouthY + dir * 212, [[0, `rgba(255,136,32,${(pulse + 0.18).toFixed(3)})`], [1, 'rgba(255,70,20,0.04)']]);
      ctx.fillRect(oven.x - 48, dir > 0 ? mouthY : mouthY - 212, 96, 212);
      drawPillTag(ctx, oven.x, mouthY + dir * 60, 'HEAT BLAST!', '#ffbe3d', '#291105');
    } else if (oven.blastState === 'fire') {
      const len = 226 + Math.sin(time * 28 + oven.x) * 12, sway = Math.sin(time * 19 + oven.x) * 8;
      ctx.fillStyle = vGrad(ctx, mouthY, mouthY + dir * (len + 28), [[0, 'rgba(255,142,26,0.92)'], [0.48, 'rgba(232,46,18,0.78)'], [0.85, 'rgba(186,20,10,0.34)'], [1, 'rgba(186,20,10,0)']]);
      ctx.beginPath(); ctx.moveTo(oven.x - 46, mouthY);
      ctx.bezierCurveTo(oven.x - 76, mouthY + dir * len * 0.28, oven.x - 66 + sway * 0.6, mouthY + dir * len * 0.68, oven.x - 36 + sway * 0.4, mouthY + dir * len * 0.86);
      ctx.quadraticCurveTo(oven.x - 18, mouthY + dir * len * 0.72, oven.x + sway * 0.7, mouthY + dir * (len + 28));
      ctx.quadraticCurveTo(oven.x + 18, mouthY + dir * len * 0.72, oven.x + 36 + sway * 0.4, mouthY + dir * len * 0.86);
      ctx.bezierCurveTo(oven.x + 66 + sway * 0.6, mouthY + dir * len * 0.68, oven.x + 76, mouthY + dir * len * 0.28, oven.x + 46, mouthY); ctx.closePath(); ctx.fill();
      ctx.fillStyle = vGrad(ctx, mouthY, mouthY + dir * len, [[0, 'rgba(255,250,176,0.98)'], [0.46, 'rgba(255,152,28,0.96)'], [0.88, 'rgba(230,52,18,0.76)'], [1, 'rgba(230,52,18,0)']]);
      ctx.beginPath(); ctx.moveTo(oven.x - 36, mouthY); ctx.quadraticCurveTo(oven.x - 52, mouthY + dir * len * 0.34, oven.x - 30 + sway * 0.5, mouthY + dir * len * 0.64);
      ctx.quadraticCurveTo(oven.x - 14, mouthY + dir * len * 0.52, oven.x + sway * 0.65, mouthY + dir * (len + 6));
      ctx.quadraticCurveTo(oven.x + 14, mouthY + dir * len * 0.52, oven.x + 30 + sway * 0.5, mouthY + dir * len * 0.64);
      ctx.quadraticCurveTo(oven.x + 52, mouthY + dir * len * 0.34, oven.x + 36, mouthY); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,254,230,0.96)'; ctx.beginPath(); ctx.moveTo(oven.x - 20, mouthY);
      ctx.quadraticCurveTo(oven.x - 26, mouthY + dir * len * 0.32, oven.x + sway * 0.3, mouthY + dir * len * 0.6);
      ctx.quadraticCurveTo(oven.x + 26, mouthY + dir * len * 0.32, oven.x + 20, mouthY); ctx.closePath(); ctx.fill();
      for (const ox of [-26, 24]) dot(ctx, oven.x + ox + sway * 0.5, mouthY + dir * (len * 0.88), 11, 'rgba(54,26,14,0.18)');
    }
    ctx.restore();
  }

  drawPickup(ctx, p, time) {
    const bob = Math.sin(time * 4.5 + p.x * 0.03) * 4;
    ctx.save(); oval(ctx, p.x, p.y + 18, 12, 5, 0, 'rgba(0,0,0,0.22)'); ctx.translate(p.x, p.y + bob);
    if (p.kind === 'corn') {
      oval(ctx, -7, 5, 10, 14, -0.45, '#3f7d29', '#234a16', 1.6); oval(ctx, 7, 5, 10, 14, 0.45, '#3f7d29', '#234a16', 1.6);
      oval(ctx, 0, -2, 9.5, 16, 0, rGrad(ctx, -3, -6, 2, 0, -2, 16, [[0, '#fff4a8'], [0.55, '#ffd036'], [1, '#cc8414']]), '#8c550b', 1.8);
      for (let ky = -10; ky <= 6; ky += 5) for (let kx = -4; kx <= 4; kx += 4) dot(ctx, kx, ky, 1.1, 'rgba(168,98,12,0.42)');
    } else {
      ctx.shadowColor = '#ff385c'; ctx.shadowBlur = 14;
      for (const [cx, cy, cr] of [[-6.5, 2.5, 8], [6.5, 2.5, 8], [0, -7, 8.6]]) dot(ctx, cx, cy, cr, rGrad(ctx, cx - 2.5, cy - 2.5, 1, cx, cy, cr, [[0, '#ff8aa0'], [0.45, '#e02046'], [1, '#820e25']]));
      ctx.shadowBlur = 0; dot(ctx, -2.5, -9.5, 2.3, '#ffe5eb'); dot(ctx, -8.5, 0, 1.9, '#ffe5eb'); dot(ctx, 4.5, 0, 1.9, '#ffe5eb'); oval(ctx, 4, -15, 6, 3, -0.4, '#4e9632');
    }
    ctx.restore();
  }

  drawEscapeGoal(ctx, stage, time) {
    const gx = stage.length - 36, gy = WORLD_HEIGHT * 0.52;
    ctx.save();
    const glow = ctx.createLinearGradient(gx + 36, gy, gx - 340, gy);
    glow.addColorStop(0, 'rgba(136,255,204,0.72)'); glow.addColorStop(0.38, 'rgba(104,220,255,0.32)'); glow.addColorStop(1, 'rgba(104,220,255,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.moveTo(gx - 10, gy - 104); ctx.lineTo(gx - 340, gy - 196); ctx.lineTo(gx - 340, gy + 196); ctx.lineTo(gx - 10, gy + 104); ctx.closePath(); ctx.fill();

    rrect(ctx, gx - 14, gy - 104, 60, 208, 7, vGrad(ctx, gy - 104, gy + 104, [[0, '#071a2e'], [0.6, '#123a54'], [1, '#1a4f42']]));
    ctx.save(); ctx.beginPath(); ctx.roundRect(gx - 12, gy - 102, 56, 204, 5); ctx.clip();
    for (const [sx, sy, sr] of [[2, -80, 1.9], [26, -86, 1.5], [-2, -52, 1.6], [14, -44, 1.3], [30, -34, 1.2]]) dot(ctx, gx + sx, gy + sy, sr, '#fff6cf');
    dot(ctx, gx + 22, gy - 62, 32, rGrad(ctx, gx + 22, gy - 62, 4, gx + 22, gy - 62, 32, [[0, 'rgba(255,248,188,0.98)'], [0.45, 'rgba(255,232,148,0.38)'], [1, 'rgba(255,232,148,0)']]));
    dot(ctx, gx + 22, gy - 62, 12.5, '#fff6be');
    ctx.fillStyle = '#134436'; this.drawPineTree(ctx, gx + 2, gy + 45, 22, 74);
    ctx.fillStyle = '#1f6e4c'; this.drawPineTree(ctx, gx + 22, gy + 66, 26, 88);
    ctx.fillStyle = '#0e362b'; this.drawPineTree(ctx, gx + 6, gy + 100, 30, 72);
    ctx.fillStyle = '#fff5e4'; ctx.fillRect(gx - 12, gy - 102, 56, 16);
    ctx.fillStyle = '#cc3828'; for (let cx = gx - 12; cx < gx + 44; cx += 12) { ctx.fillRect(cx, gy - 102, 6, 8); ctx.fillRect(cx + 6, gy - 94, 6, 8); }
    ctx.restore();
    rrect(ctx, gx - 14, gy - 104, 60, 208, 7, null, '#6cf2a1', 4.8);
    drawPillTag(ctx, gx - 60 + Math.sin(time * 5) * 4, gy - 122, `${stage.exitLabel} >>`, '#52e087', '#052212');
    ctx.restore();
  }
  drawPineTree(ctx, x, baseY, halfW, h) {
    for (let t = 0; t < 3; t++) { const ty = baseY - t * (h * 0.27), tw = halfW * (1 - t * 0.22); ctx.beginPath(); ctx.moveTo(x, ty - h * 0.44); ctx.lineTo(x - tw, ty); ctx.lineTo(x + tw, ty); ctx.closePath(); ctx.fill(); }
  }
  drawFlockAndCages(ctx, flock, turkey, time) {
    if (!flock) return;
    ctx.save();
    for (const c of flock.cages) {
      if (!c.freed) {
        const near = Math.hypot(turkey.x - c.x, turkey.y - c.y) <= 82, bob = Math.sin(time * 6 + c.id) * 2;
        oval(ctx, c.x, c.y + 23, 30, 10, 0, 'rgba(0,0,0,0.32)');
        rrect(ctx, c.x - 26, c.y - 24, 52, 44, 6, '#70431e', '#2d1608', 2.4);
        dot(ctx, c.x, c.y + 2 + bob, 12, '#be5a24', '#2b1206', 1.8);
        dot(ctx, c.x - 4.5, c.y - 1 + bob, 3.2, '#fff'); dot(ctx, c.x + 4.5, c.y - 1 + bob, 3.2, '#fff');
        dot(ctx, c.x - 3.8, c.y - 1 + bob, 1.5, '#140c08'); dot(ctx, c.x + 5.2, c.y - 1 + bob, 1.5, '#140c08');
        ctx.fillStyle = '#ffbe3d'; ctx.beginPath(); ctx.moveTo(c.x - 3.2, c.y + 3 + bob); ctx.lineTo(c.x + 3.2, c.y + 3 + bob); ctx.lineTo(c.x, c.y + 8 + bob); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#cf944c'; ctx.lineWidth = 3.2;
        for (let bx = c.x - 16; bx <= c.x + 16; bx += 8) { ctx.beginPath(); ctx.moveTo(bx, c.y - 22); ctx.lineTo(bx, c.y + 18); ctx.stroke(); }
        rrect(ctx, c.x + 13, c.y - 2, 11, 12, 2.5, '#ffd046', '#4d2b06', 1.5);
        drawPillTag(ctx, c.x, c.y - 36, near ? `[E] FREE ${c.name.toUpperCase()}!` : `CAGED ${c.name.toUpperCase()} [E]`, near ? '#52e087' : '#ffbe3d', '#1c1006');
      } else {
        const fy = c.py - Math.abs(Math.sin(c.hopPhase + time * 4)) * 9;
        oval(ctx, c.px, c.py + 15, 14, 5.5, 0, 'rgba(0,0,0,0.28)');
        for (let i = -2; i <= 2; i++) oval(ctx, c.px - 11, fy - 2 + i * 3.1, 10, 4, i * 0.28 - 0.15, i % 2 === 0 ? '#e67824' : '#ffbe3d', '#3a1608', 1.3);
        dot(ctx, c.px, fy, 13, '#b54c1e', '#2b1006', 2); dot(ctx, c.px + 9, fy - 8, 7.6, '#cf5b24', '#2b1006', 1.8);
        dot(ctx, c.px + 11.5, fy - 9, 2.8, '#fff'); dot(ctx, c.px + 12.2, fy - 9, 1.4, '#120a06');
        ctx.fillStyle = '#ffd036'; ctx.beginPath(); ctx.moveTo(c.px + 15, fy - 8); ctx.lineTo(c.px + 22, fy - 5.5); ctx.lineTo(c.px + 15, fy - 3); ctx.closePath(); ctx.fill();
        dot(ctx, c.px + 14.5, fy - 2, 2.6, '#e03131');
      }
    }
    ctx.restore();
  }
}
