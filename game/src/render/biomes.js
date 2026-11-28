// Hand-illustrated 2.5D storybook biome backdrops: Autumn Barnyard (with red timber barn & silo),
// Sunset Scarecrow Cornfield, Harvest Timber Barn, warm Provençal Farmhouse Kitchen flagstones,
// plus drifting autumn maple leaves and dynamic wind/scent ribbons.

import { WORLD_HEIGHT } from '../levels/stages.js';
import { dot, oval, rrect, vGrad, rGrad } from './canvas-kit.js';

export class BiomeBackdropRenderer {
  constructor() {
    this.leaves = Array.from({ length: 34 }, (_, i) => ({
      x: (i * 197) % 1400, y: (i * 89) % WORLD_HEIGHT,
      vx: -28 - (i % 5) * 9, vy: 15 + (i % 4) * 7, rot: i * 0.7,
      size: 6.5 + (i % 4) * 2.2, color: ['#d94726', '#f28c28', '#ffbe3d', '#b83227'][i % 4],
    }));
  }

  updateLeaves(dt) {
    for (const l of this.leaves) {
      l.x += l.vx * dt; l.y += l.vy * dt + Math.sin(l.rot * 2) * 12 * dt; l.rot += dt * 1.6;
      if (l.x < -20) l.x = 1320;
      if (l.y > WORLD_HEIGHT + 20) l.y = -20;
    }
  }

  drawBackground(ctx, stage, camX, viewW, viewH, time) {
    if (stage.theme === 'farmyard') this.drawFarmyardBackdrop(ctx, stage, camX, viewW, viewH);
    else if (stage.theme === 'cornfield') this.drawCornfieldBackdrop(ctx, stage, camX, viewW, viewH, time);
    else if (stage.theme === 'barn') this.drawBarnBackdrop(ctx, stage, camX, viewW, viewH);
    else this.drawKitchenBackdrop(ctx, stage, camX, viewW, viewH, time);
  }

  drawFarmyardBackdrop(ctx, stage, camX, viewW, viewH) {
    ctx.fillStyle = vGrad(ctx, 0, viewH, [[0, '#446224'], [0.18, '#66802e'], [0.48, '#828b39'], [0.8, '#5f762b'], [1, '#3b511e']]);
    ctx.fillRect(0, 0, viewW, viewH);
    ctx.save(); ctx.translate(-camX, 0);

    // Distant warm sunset horizon, rolling hills & classic Red Timber Barns
    ctx.fillStyle = vGrad(ctx, 0, 124, [[0, '#d67c32'], [0.55, '#f2b857'], [1, '#708432']]);
    ctx.fillRect(camX - 20, 0, viewW + 40, 120);
    ctx.fillStyle = '#5c722a'; ctx.beginPath(); ctx.moveTo(camX - 40, 124);
    for (let x = Math.floor(camX / 160) * 160 - 160; x <= camX + viewW + 200; x += 160) ctx.quadraticCurveTo(x + 80, 62 + Math.sin(x * 0.005) * 18, x + 160, 108);
    ctx.lineTo(camX + viewW + 240, 124); ctx.closePath(); ctx.fill();
    for (let bx = 260; bx < stage.length; bx += 920) this.drawDistantRedBarn(ctx, bx, 114);
    const startBand = Math.max(0, Math.floor(camX / 140) * 140 - 140), endBand = Math.min(stage.length + 200, camX + viewW + 220);
    for (let x = startBand; x < endBand; x += 140) {
      const idx = Math.floor(x / 140);
      oval(ctx, x + 30, 182 + ((idx * 53) % 72), 62, 22, 0.1, 'rgba(196,210,92,0.16)');
      oval(ctx, x + 80, 526 + ((idx * 37) % 80), 66, 24, -0.1, 'rgba(196,210,92,0.16)');
    }
    ctx.fillStyle = vGrad(ctx, 255, 515, [[0, '#cfa56a'], [0.5, '#e2be84'], [1, '#bd8e52']]);
    ctx.beginPath(); ctx.moveTo(0, 292);
    for (let x = 0; x <= stage.length + 200; x += 100) ctx.lineTo(x, 288 + Math.sin(x * 0.0035) * 38);
    for (let x = stage.length + 200; x >= 0; x -= 100) ctx.lineTo(x, 474 + Math.sin(x * 0.0035) * 38);
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(126,88,42,0.5)'; ctx.lineWidth = 7; ctx.stroke();
    ctx.strokeStyle = 'rgba(136,94,46,0.24)'; ctx.lineWidth = 9;
    for (const off of [336, 424]) { ctx.beginPath(); for (let x = 0; x <= stage.length + 200; x += 80) { const py = off + Math.sin(x * 0.0035) * 38; if (x === 0) ctx.moveTo(x, py); else ctx.lineTo(x, py); } ctx.stroke(); }
    for (let x = startBand; x < endBand; x += 68) {
      const h = (x * 13 + 7) % 100, roadMid = 381 + Math.sin(x * 0.0035) * 38;
      oval(ctx, x + (h % 35), roadMid - 52 + (h % 104), 4.2, 2.4, 0.3, h % 2 === 0 ? 'rgba(116,82,42,0.34)' : 'rgba(248,232,190,0.34)');
      this.drawGrassTuft(ctx, x + 12, 170 + (h % 78)); this.drawGrassTuft(ctx, x + 38, 526 + (h % 94));
      if (h % 3 === 0) this.drawMeadowFlower(ctx, x + 24, 184 + (h % 68), h % 2 === 0 ? '#ffd85c' : '#fff6dc');
      if (h % 4 === 1) this.drawMeadowFlower(ctx, x + 18, 545 + (h % 80), '#ffb84d');
    }
    for (let x = 65; x < stage.length + 120; x += 175) {
      if (Math.abs((x % 920) - 260) < 95) continue;
      this.drawAutumnTree(ctx, x, 64, 52, x % 350 === 0 ? '#cf4320' : '#e68622', x % 350 === 0 ? '#ff9f38' : '#ffd14d');
      this.drawAutumnTree(ctx, x + 78, WORLD_HEIGHT - 28, 48, x % 350 === 0 ? '#e89b24' : '#bf311f', '#ffd85c');
    }
    this.drawFenceStrip(ctx, 0, 122, stage.length); this.drawFenceStrip(ctx, 0, WORLD_HEIGHT - 78, stage.length);
    for (let x = 165; x < stage.length - 160; x += 245) {
      this.drawPumpkin(ctx, x, 148, 17); this.drawPumpkin(ctx, x + 29, 156, 12.5);
      this.drawPumpkin(ctx, x + 115, WORLD_HEIGHT - 96, 17); this.drawPumpkin(ctx, x + 143, WORLD_HEIGHT - 90, 12);
    }
    ctx.restore();
  }
  drawDistantRedBarn(ctx, x, baseY) {
    ctx.save();
    rrect(ctx, x + 56, baseY - 74, 28, 74, 4, '#c9b392', '#4a2b16', 2);
    ctx.fillStyle = '#73828f'; ctx.beginPath(); ctx.arc(x + 70, baseY - 74, 15, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#36414a'; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.fillStyle = '#a82c20'; ctx.strokeStyle = '#3d100a'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(x - 54, baseY); ctx.lineTo(x - 54, baseY - 46); ctx.lineTo(x - 36, baseY - 76); ctx.lineTo(x + 2, baseY - 92); ctx.lineTo(x + 40, baseY - 76); ctx.lineTo(x + 58, baseY - 46); ctx.lineTo(x + 58, baseY); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#fff5e0'; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(x - 58, baseY - 44); ctx.lineTo(x - 37, baseY - 77); ctx.lineTo(x + 2, baseY - 94); ctx.lineTo(x + 41, baseY - 77); ctx.lineTo(x + 62, baseY - 44); ctx.stroke();
    rrect(ctx, x - 18, baseY - 38, 40, 38, 2, '#7d1e15', '#fff5e0', 2.4);
    ctx.strokeStyle = '#fff5e0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 17, baseY - 37); ctx.lineTo(x + 21, baseY - 1); ctx.moveTo(x + 21, baseY - 37); ctx.lineTo(x - 17, baseY - 1); ctx.stroke();
    rrect(ctx, x - 8, baseY - 68, 20, 18, 2, '#2d140a', '#fff5e0', 2);
    ctx.restore();
  }

  drawCornfieldBackdrop(ctx, stage, camX, viewW, viewH, time) {
    ctx.fillStyle = vGrad(ctx, 0, viewH, [[0, '#5e3c14'], [0.16, '#8f6224'], [0.48, '#b58438'], [0.82, '#82571e'], [1, '#4c2f0f']]);
    ctx.fillRect(0, 0, viewW, viewH); ctx.save(); ctx.translate(-camX, 0);
    ctx.fillStyle = vGrad(ctx, 0, 118, [[0, '#b5441c'], [0.55, '#f29f38'], [1, '#9c6c28']]); ctx.fillRect(camX - 20, 0, viewW + 40, 118);
    dot(ctx, camX + viewW * 0.24, 72, 64, rGrad(ctx, camX + viewW * 0.24, 72, 6, camX + viewW * 0.24, 72, 64, [[0, 'rgba(255,244,178,0.88)'], [0.45, 'rgba(255,190,74,0.42)'], [1, 'rgba(255,156,42,0)']]));
    ctx.strokeStyle = 'rgba(72,42,12,0.22)'; ctx.lineWidth = 5;
    for (let y = 158; y < WORLD_HEIGHT - 96; y += 34) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(stage.length + 180, y); ctx.stroke(); }
    ctx.fillStyle = vGrad(ctx, 290, 520, [[0, '#cfa052'], [0.5, '#e8bf72'], [1, '#be8d42']]);
    ctx.beginPath(); ctx.moveTo(0, 308);
    for (let x = 0; x <= stage.length + 200; x += 100) ctx.lineTo(x, 302 + Math.sin(x * 0.004) * 34);
    for (let x = stage.length + 200; x >= 0; x -= 100) ctx.lineTo(x, 492 + Math.sin(x * 0.004) * 34);
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(130,84,28,0.42)'; ctx.lineWidth = 6; ctx.stroke();
    const startX = Math.max(0, Math.floor(camX / 48) * 48 - 48), endX = Math.min(stage.length + 160, camX + viewW + 120);
    ctx.strokeStyle = 'rgba(255,214,104,0.42)'; ctx.lineWidth = 2;
    for (let x = startX; x < endX; x += 64) { const h = (x * 19 + 11) % 90; ctx.beginPath(); ctx.moveTo(x + 8, 176 + h); ctx.lineTo(x + 22, 181 + h); ctx.moveTo(x + 26, 524 + h); ctx.lineTo(x + 40, 519 + h); ctx.stroke(); }
    for (let x = startX; x < endX; x += 42) { const sway = Math.sin(time * 2.1 + x * 0.04) * 4; this.drawCornStalkCluster(ctx, x, 114, sway, 1.04); this.drawCornStalkCluster(ctx, x + 21, WORLD_HEIGHT - 18, -sway, 0.94); }
    for (let x = 320; x < stage.length - 160; x += 380) { this.drawScarecrow(ctx, x, 116, Math.sin(time * 1.8 + x) * 0.05); this.drawPumpkin(ctx, x + 78, 146, 16); this.drawPumpkin(ctx, x - 65, WORLD_HEIGHT - 96, 17); }
    ctx.restore();
  }
  drawCornStalkCluster(ctx, x, baseY, sway, scale) {
    ctx.save(); ctx.translate(x, baseY); ctx.scale(scale, scale); ctx.strokeStyle = '#627d24'; ctx.lineWidth = 4.6;
    for (const dx of [-12, 0, 12]) { ctx.beginPath(); ctx.moveTo(dx, 10); ctx.quadraticCurveTo(dx + sway * 0.5, -26, dx + sway, -62); ctx.stroke(); }
    oval(ctx, -11 + sway * 0.4, -22, 16, 5.5, -0.45, '#d4a62a'); oval(ctx, 12 + sway * 0.4, -30, 16, 5.5, 0.42, '#d4a62a'); oval(ctx, 3 + sway * 0.4, -24, 6, 12, 0.25, '#ffd43b', '#87550a', 1.2);
    ctx.strokeStyle = '#f2c152'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(sway, -62); ctx.lineTo(sway - 8, -73); ctx.moveTo(sway, -62); ctx.lineTo(sway + 7, -72); ctx.stroke(); ctx.restore();
  }
  drawScarecrow(ctx, x, y, tilt) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.fillStyle = '#5c3314'; ctx.fillRect(-4.5, -64, 9, 76); ctx.fillRect(-38, -40, 76, 8);
    ctx.strokeStyle = '#ffd452'; ctx.lineWidth = 2.4;
    for (const sx of [-38, 38]) { ctx.beginPath(); ctx.moveTo(sx, -36); ctx.lineTo(sx + Math.sign(sx) * 9, -41); ctx.moveTo(sx, -36); ctx.lineTo(sx + Math.sign(sx) * 10, -33); ctx.stroke(); }
    rrect(ctx, -16, -42, 32, 34, 5, '#c94320', '#3d1908', 2); ctx.fillStyle = '#e0aa3e'; ctx.fillRect(-16, -18, 32, 4.5); rrect(ctx, 3, -34, 9, 9, 2, '#5a8030', '#2e1608', 1.2);
    dot(ctx, 0, -56, 13.5, '#e2bc7d', '#3d1908', 2); dot(ctx, -4.5, -58, 2.3, '#241206'); dot(ctx, 4.5, -58, 2.3, '#241206');
    ctx.strokeStyle = '#3d1908'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(0, -54, 6, 0.25, Math.PI - 0.25); ctx.stroke();
    oval(ctx, 0, -68, 24, 6, -0.08, '#6e4219', '#2b1608', 1.8);
    ctx.fillStyle = '#6e4219'; ctx.beginPath(); ctx.moveTo(-13, -69); ctx.lineTo(4, -90); ctx.lineTo(13, -69); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  }
  drawBarnBackdrop(ctx, stage, camX, viewW, viewH) {
    ctx.fillStyle = '#5e381d'; ctx.fillRect(0, 0, viewW, viewH); ctx.save(); ctx.translate(-camX, 0);
    const plankH = 42;
    for (let row = 0; row < 15; row++) {
      const y = 120 + row * plankH;
      ctx.fillStyle = vGrad(ctx, y, y + plankH, [[0, row % 2 === 0 ? '#8c5a34' : '#7f502d'], [1, row % 2 === 0 ? '#794c2a' : '#704424']]);
      ctx.fillRect(0, y, stage.length + 180, plankH - 1); ctx.strokeStyle = 'rgba(34,17,7,0.42)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(stage.length + 180, y); ctx.stroke();
      for (let x = (row % 3) * 95; x < stage.length + 120; x += 260) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + plankH); ctx.stroke(); dot(ctx, x + 8, y + 9, 2, '#381e0e'); dot(ctx, x + 8, y + plankH - 9, 2, '#381e0e'); }
    }
    ctx.fillStyle = '#6c2019'; ctx.fillRect(0, 0, stage.length + 200, 122); ctx.fillRect(0, WORLD_HEIGHT - 76, stage.length + 200, 80);
    ctx.strokeStyle = 'rgba(42,10,8,0.35)'; ctx.lineWidth = 2; for (let x = 0; x < stage.length + 200; x += 48) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 114); ctx.moveTo(x, WORLD_HEIGHT - 70); ctx.lineTo(x, WORLD_HEIGHT); ctx.stroke(); }
    ctx.fillStyle = '#3e1e0f'; ctx.fillRect(0, 112, stage.length + 200, 14); ctx.fillRect(0, WORLD_HEIGHT - 82, stage.length + 200, 12);
    ctx.fillStyle = 'rgba(255,224,136,0.12)'; for (let x = 180; x < stage.length; x += 370) { ctx.beginPath(); ctx.moveTo(x, 122); ctx.lineTo(x + 115, 122); ctx.lineTo(x + 225, WORLD_HEIGHT - 82); ctx.lineTo(x + 85, WORLD_HEIGHT - 82); ctx.closePath(); ctx.fill(); }
    ctx.restore();
  }

  drawKitchenBackdrop(ctx, stage, camX, viewW, viewH, time) {
    ctx.fillStyle = '#2a150b'; ctx.fillRect(0, 0, viewW, viewH);
    ctx.save(); ctx.translate(-camX, 0);

    const tile = 64, startCol = Math.max(0, Math.floor(camX / tile) - 1), endCol = Math.ceil((camX + viewW) / tile) + 2;
    ctx.fillStyle = '#9c7d5c'; ctx.fillRect(startCol * tile, 118, (endCol - startCol + 1) * tile, WORLD_HEIGHT - 194);
    for (let r = 2; r < 11; r++) {
      const y = r * tile - 6; if (y > WORLD_HEIGHT - 78) break;
      for (let c = startCol; c <= endCol; c++) {
        const tx = c * tile, isCream = (r + c) % 2 === 0, hash = Math.abs((r * 29 + c * 19) % 13), tg = ctx.createLinearGradient(tx, y, tx + tile, y + tile);
        tg.addColorStop(0, isCream ? (hash % 3 === 0 ? '#e8d7b8' : '#e2cfa9') : (hash % 3 === 0 ? '#d2b48d' : '#c9aa82')); tg.addColorStop(1, isCream ? '#d6be96' : '#bc9a70');
        ctx.fillStyle = tg; ctx.fillRect(tx + 1.5, y + 1.5, tile - 3, tile - 3);
        ctx.strokeStyle = isCream ? 'rgba(255,250,236,0.36)' : 'rgba(255,232,202,0.22)'; ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.moveTo(tx + 2.5, y + tile - 3); ctx.lineTo(tx + 2.5, y + 2.5); ctx.lineTo(tx + tile - 3, y + 2.5); ctx.stroke();
        if (hash < 4) dot(ctx, tx + 16 + hash * 9, y + 18 + ((hash * 11) % 26), 1.6, 'rgba(110,74,42,0.12)');
      }
    }
    const rugY = 326, rugH = 148;
    ctx.fillStyle = 'rgba(128,36,24,0.28)'; ctx.fillRect(camX - 20, rugY, viewW + 40, rugH);
    ctx.fillStyle = 'rgba(164,52,32,0.22)'; ctx.fillRect(camX - 20, rugY + 14, viewW + 40, rugH - 28);
    ctx.strokeStyle = 'rgba(246,196,94,0.44)'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(camX - 20, rugY + 8); ctx.lineTo(camX + viewW + 20, rugY + 8); ctx.moveTo(camX - 20, rugY + rugH - 8); ctx.lineTo(camX + viewW + 20, rugY + rugH - 8); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,212,118,0.20)'; ctx.lineWidth = 1.6;
    for (let rx = Math.floor(camX / 96) * 96 - 48; rx < camX + viewW + 96; rx += 96) { const cy = rugY + rugH * 0.5; ctx.beginPath(); ctx.moveTo(rx, cy - 22); ctx.lineTo(rx + 28, cy); ctx.lineTo(rx, cy + 22); ctx.lineTo(rx - 28, cy); ctx.closePath(); ctx.stroke(); }
    ctx.fillStyle = vGrad(ctx, 120, 166, [[0, 'rgba(28,12,5,0.46)'], [1, 'rgba(28,12,5,0)']]); ctx.fillRect(camX - 20, 120, viewW + 40, 46);
    ctx.fillStyle = vGrad(ctx, WORLD_HEIGHT - 120, WORLD_HEIGHT - 78, [[0, 'rgba(28,12,5,0)'], [1, 'rgba(28,12,5,0.48)']]); ctx.fillRect(camX - 20, WORLD_HEIGHT - 120, viewW + 40, 42);
    ctx.fillStyle = vGrad(ctx, 0, 118, [[0, '#3a1a0d'], [0.68, '#5a2d18'], [1, '#34160a']]); ctx.fillRect(0, 0, stage.length + 260, 118);
    ctx.strokeStyle = 'rgba(255,204,132,0.16)'; ctx.lineWidth = 1.5; for (let x = startCol * tile; x < endCol * tile; x += 128) ctx.strokeRect(x + 12, 16, 104, 76);
    ctx.fillStyle = vGrad(ctx, 100, 124, [[0, '#b56d3b'], [0.5, '#824822'], [1, '#3b1c0c']]); ctx.fillRect(0, 100, stage.length + 260, 24);
    ctx.fillStyle = '#2d1409'; ctx.fillRect(0, WORLD_HEIGHT - 78, stage.length + 260, 82);
    ctx.fillStyle = vGrad(ctx, WORLD_HEIGHT - 86, WORLD_HEIGHT - 72, [[0, '#bd7540'], [1, '#5e3217']]); ctx.fillRect(0, WORLD_HEIGHT - 86, stage.length + 260, 14);
    ctx.fillStyle = '#dea044'; ctx.fillRect(0, 58, stage.length + 200, 4);
    for (let x = 190; x < stage.length - 160; x += 285) {
      if (Math.abs(x - 2940) < 175 || Math.abs(x - 1680) < 175 || Math.abs(x - 480) < 175) continue;
      this.drawCopperSkillet(ctx, x, 86, 15.5); this.drawCopperSkillet(ctx, x + 46, 89, 12.5); this.drawHangingHerbs(ctx, x + 114, 62);
      dot(ctx, x - 48, 78, 30, rGrad(ctx, x - 48, 78, 2, x - 48, 78, 30, [[0, 'rgba(255,228,136,0.52)'], [1, 'rgba(255,176,56,0)']]));
      dot(ctx, x - 48, 78, 5.5, '#ffec9e', '#9c621c', 1.5);
      oval(ctx, x - 48, 156, 78, 36, 0, rGrad(ctx, x - 48, 156, 4, x - 48, 156, 78, [[0, 'rgba(255,214,124,0.16)'], [1, 'rgba(255,180,72,0)']]));
    }
    for (const bx of [480, 1680, 2940]) this.drawMenuChalkboard(ctx, bx, 58);
    ctx.fillStyle = `rgba(255,172,68,${0.03 + Math.sin(time * 3.8) * 0.012})`; ctx.fillRect(camX, 122, viewW, WORLD_HEIGHT - 200);
    ctx.restore();
  }

  drawMenuChalkboard(ctx, cx, topY) {
    const w = 276, h = 48, x0 = cx - w * 0.5;
    rrect(ctx, x0, topY, w, h, 5, '#192620', '#d48942', 3.4);
    ctx.strokeStyle = '#3b1c0b'; ctx.lineWidth = 1.4; ctx.strokeRect(x0 - 2, topY - 2, w + 4, h + 4);
    ctx.textAlign = 'center';
    ctx.font = '900 11.5px Consolas, monospace'; ctx.fillStyle = '#ffd45e'; ctx.fillText('THANKSGIVING MENU', cx, topY + 17);
    ctx.font = 'bold 12px Consolas, monospace'; ctx.fillStyle = '#fff9ec'; ctx.fillText('1. ROAST TURKEY (450°F) · 2. PIE', cx, topY + 36);
  }
  drawCopperSkillet(ctx, x, y, r) {
    ctx.fillStyle = '#26140b'; ctx.fillRect(x - 2.5, 58, 5, Math.max(4, y - r - 56));
    dot(ctx, x, 60, 3, '#ffcb77'); dot(ctx, x + 3, y + 4, r + 1, 'rgba(0,0,0,0.34)');
    dot(ctx, x, y, r, rGrad(ctx, x - r * 0.3, y - r * 0.3, 2, x, y, r, [[0, '#ffe8ba'], [0.45, '#e0823a'], [1, '#7a3514']]), '#ffd28c', 2);
    dot(ctx, x, y, r * 0.72, null, 'rgba(72,26,8,0.45)', 1.5);
  }
  drawHangingHerbs(ctx, x, y) {
    ctx.strokeStyle = '#d6a960'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, 58); ctx.lineTo(x, y + 18); ctx.stroke();
    oval(ctx, x - 6, y + 24, 5, 11, -0.35, '#587d39'); oval(ctx, x + 6, y + 24, 5, 11, 0.35, '#587d39');
    dot(ctx, x, y + 18, 6, '#f2e6cf'); oval(ctx, x, y + 32, 3.5, 8, 0.1, '#d63229');
  }
  drawGrassTuft(ctx, x, y) {
    ctx.strokeStyle = 'rgba(54,84,26,0.58)'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.beginPath();
    ctx.moveTo(x, y); ctx.quadraticCurveTo(x - 5, y - 9, x - 8, y - 13);
    ctx.moveTo(x, y); ctx.quadraticCurveTo(x, y - 10, x + 1, y - 15);
    ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 5, y - 8, x + 8, y - 11); ctx.stroke();
  }
  drawMeadowFlower(ctx, x, y, color) { dot(ctx, x, y, 3.2, color); dot(ctx, x, y, 1.3, '#c45b16'); }
  drawAutumnTree(ctx, x, y, r, canopyColor, highlightColor) {
    oval(ctx, x + 8, y + 28, r, r * 0.42, 0, 'rgba(18,22,8,0.26)');
    ctx.fillStyle = '#523018'; ctx.fillRect(x - 8, y + r * 0.35, 16, 28);
    dot(ctx, x + 5, y + 10, r * 0.94, 'rgba(92,24,12,0.58)');
    for (const [lx, ly, lr] of [[0, 0, r * 0.92], [-r * 0.54, 10, r * 0.62], [r * 0.54, 8, r * 0.62], [-r * 0.28, -r * 0.34, r * 0.54], [r * 0.28, -r * 0.26, r * 0.52]]) dot(ctx, x + lx, y + ly, lr, canopyColor);
    ctx.globalAlpha = 0.45; dot(ctx, x - r * 0.24, y - r * 0.28, r * 0.44, highlightColor); dot(ctx, x + r * 0.14, y - r * 0.18, r * 0.32, highlightColor); ctx.globalAlpha = 1;
  }
  drawFenceStrip(ctx, x0, y, len) {
    ctx.fillStyle = 'rgba(20,12,5,0.25)'; ctx.fillRect(x0, y + 5, len + 120, 7);
    ctx.fillStyle = vGrad(ctx, y - 6, y + 5, [[0, '#a66c38'], [1, '#683b18']]); ctx.fillRect(x0, y - 6, len + 120, 10);
    ctx.strokeStyle = '#3d200b'; ctx.lineWidth = 1.5; ctx.strokeRect(x0, y - 6, len + 120, 10);
    for (let x = x0; x < len + 120; x += 84) {
      const pg = ctx.createLinearGradient(x, 0, x + 14, 0); pg.addColorStop(0, '#965c2e'); pg.addColorStop(1, '#542e12');
      rrect(ctx, x, y - 17, 14, 29, 3, pg, '#341a09', 1.6); ctx.fillStyle = '#cc8e50'; ctx.fillRect(x + 2, y - 15, 10, 3);
    }
  }
  drawPumpkin(ctx, x, y, r) {
    oval(ctx, x + 2, y + r * 0.72, r * 1.15, r * 0.45, 0, 'rgba(0,0,0,0.24)');
    oval(ctx, x, y, r * 1.16, r * 0.88, 0, rGrad(ctx, x - r * 0.3, y - r * 0.3, 2, x, y, r * 1.3, [[0, '#ffa93b'], [0.55, '#eb6b1c'], [1, '#a83d0d']]), '#7d2c08', 1.6);
    oval(ctx, x, y, r * 0.56, r * 0.86, 0, null, 'rgba(132,46,10,0.55)', 1.6);
    ctx.strokeStyle = '#4f7d28'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 2, y - r * 0.85); ctx.quadraticCurveTo(x + 11, y - r * 1.25, x + 15, y - r * 0.7); ctx.stroke();
    ctx.fillStyle = '#486e25'; ctx.beginPath(); ctx.moveTo(x - 3, y - r * 0.78); ctx.lineTo(x + 3, y - r * 0.78); ctx.lineTo(x + 5, y - r * 1.25); ctx.lineTo(x - 2, y - r * 1.2); ctx.closePath(); ctx.fill();
  }
  drawFallingLeaves(ctx) {
    ctx.save();
    for (const l of this.leaves) {
      ctx.save(); ctx.translate(l.x, l.y); ctx.rotate(l.rot); ctx.fillStyle = l.color; ctx.globalAlpha = 0.78;
      ctx.beginPath(); ctx.moveTo(0, -l.size); ctx.quadraticCurveTo(l.size * 0.85, -l.size * 0.3, l.size * 0.65, l.size * 0.45);
      ctx.lineTo(0, l.size * 0.85); ctx.lineTo(-l.size * 0.65, l.size * 0.45); ctx.quadraticCurveTo(-l.size * 0.85, -l.size * 0.3, 0, -l.size);
      ctx.closePath(); ctx.fill(); ctx.restore();
    }
    ctx.restore();
  }
  drawWindScent(ctx, windScent, camX, viewW, viewH, time) {
    if (!windScent) return;
    ctx.save(); ctx.strokeStyle = 'rgba(255,246,214,0.28)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    const dir = windScent.windX;
    for (let i = 0; i < 6; i++) {
      const rx = ((i * 255 + time * dir * (95 + i * 14) - camX * 0.6) % (viewW + 180) + (viewW + 180)) % (viewW + 180) - 90;
      const ry = 175 + ((i * 93) % (viewH - 290)), len = 58 + (i % 3) * 24;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.quadraticCurveTo(rx + dir * len * 0.5, ry - 9, rx + dir * len, ry + 2); ctx.stroke();
    }
    ctx.restore(); ctx.save(); ctx.translate(-camX, 0);
    for (const p of windScent.scentPuffs) { ctx.strokeStyle = `rgba(255,224,150,${(Math.max(0, 1 - p.age / p.maxAge) * 0.28).toFixed(3)})`; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0.2, Math.PI * 1.45); ctx.stroke(); }
    ctx.restore();
  }
}
