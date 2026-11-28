// Painterly 2.5D storybook biome backdrops using procedural surface textures:
// Autumn Barnyard (Red Barn + Windmill), Sunset Scarecrow Cornfield (Jack-o'-Lanterns),
// Harvest Timber Barn, and warm Provençal Farmhouse Kitchen with pendant lamps & copper racks.

import { WORLD_HEIGHT as WH } from '../levels/stages.js';
import { dot, oval, rrect, poly, seg, lGrad, vGrad, rGrad, drawPumpkin } from './canvas-kit.js';
import { ProceduralTextureAtlas } from './textures.js';

export class BiomeBackdropRenderer {
  constructor() {
    this.atlas = new ProceduralTextureAtlas();
    this.leaves = Array.from({ length: 34 }, (_, i) => ({
      x: (i * 197 + 64) % 1400, y: (i * 89 + 46) % WH,
      vx: -28 - (i % 5) * 9, vy: 15 + (i % 4) * 7, rot: i * 0.7,
      size: 6.5 + (i % 4) * 2.2, color: ['#d94726', '#f28c28', '#ffbe3d', '#b83227'][i % 4],
    }));
  }

  updateLeaves(dt) {
    for (const l of this.leaves) {
      l.x += l.vx * dt; l.y += l.vy * dt + Math.sin(l.rot * 2) * 12 * dt; l.rot += dt * 1.6;
      if (l.x < -20) l.x = 1320; if (l.y > WH + 20) l.y = -20;
    }
  }

  drawBackground(ctx, stage, camX, viewW, viewH, time) {
    if (stage.theme === 'farmyard') this.drawFarmyardBackdrop(ctx, stage, camX, viewW, viewH, time);
    else if (stage.theme === 'cornfield') this.drawCornfieldBackdrop(ctx, stage, camX, viewW, viewH, time);
    else if (stage.theme === 'barn') this.drawBarnBackdrop(ctx, stage, camX, viewW, viewH);
    else this.drawKitchenBackdrop(ctx, stage, camX, viewW, viewH, time);
    ctx.fillStyle = this.atlas.get(ctx, 'paper'); ctx.fillRect(0, 0, viewW, viewH);
  }

  drawFarmyardBackdrop(ctx, stage, camX, viewW, viewH, time) {
    ctx.save(); ctx.translate(-camX, 0);
    ctx.fillStyle = this.atlas.get(ctx, 'meadowGrass'); ctx.fillRect(camX - 20, 110, viewW + 40, viewH - 110);
    ctx.fillStyle = vGrad(ctx, 110, viewH, [[0, 'rgba(32,48,14,.34)'], [0.35, 'rgba(182,196,74,.08)'], [0.85, 'rgba(42,60,18,.22)'], [1, 'rgba(20,30,10,.52)']]);
    ctx.fillRect(camX - 20, 110, viewW + 40, viewH - 110);
    ctx.fillStyle = vGrad(ctx, 0, 126, [[0, '#b84b1e'], [0.48, '#f0a644'], [0.82, '#ffd67a'], [1, '#7a8a32']]); ctx.fillRect(camX - 20, 0, viewW + 40, 124);
    dot(ctx, camX + viewW * 0.5, 86, 120, rGrad(ctx, camX + viewW * 0.5, 86, 10, camX + viewW * 0.5, 86, 120, [[0, 'rgba(255,248,196,.68)'], [0.5, 'rgba(255,204,96,.24)'], [1, 'rgba(255,180,68,0)']]));
    ctx.fillStyle = '#5a7026'; ctx.beginPath(); ctx.moveTo(camX - 40, 124);
    for (let x = Math.floor(camX / 160) * 160 - 160; x <= camX + viewW + 200; x += 160) ctx.quadraticCurveTo(x + 80, 64 + Math.sin(x * 0.005) * 16, x + 160, 108);
    ctx.lineTo(camX + viewW + 240, 124); ctx.closePath(); ctx.fill();
    for (let bx = 260; bx < stage.length; bx += 860) { this.drawDistantRedBarn(ctx, bx, 115); this.drawWindmill(ctx, bx + 128, 114, time); }
    ctx.fillStyle = vGrad(ctx, 255, 515, [[0, '#cfa264'], [0.48, '#e8c488'], [1, '#b88548']]);
    ctx.beginPath(); ctx.moveTo(0, 290);
    for (let x = 0; x <= stage.length + 200; x += 100) ctx.lineTo(x, 286 + Math.sin(x * 0.0035) * 38);
    for (let x = stage.length + 200; x >= 0; x -= 100) ctx.lineTo(x, 476 + Math.sin(x * 0.0035) * 38);
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(116,78,34,.54)'; ctx.lineWidth = 8; ctx.stroke();
    ctx.strokeStyle = 'rgba(136,92,42,.25)'; ctx.lineWidth = 10;
    for (const off of [336, 424]) { ctx.beginPath(); for (let x = 0; x <= stage.length + 200; x += 80) { const py = off + Math.sin(x * 0.0035) * 38; x === 0 ? ctx.moveTo(x, py) : ctx.lineTo(x, py); } ctx.stroke(); }
    const sB = Math.max(0, Math.floor(camX / 68) * 68 - 68), eB = Math.min(stage.length + 180, camX + viewW + 140);
    for (let x = sB; x < eB; x += 68) {
      const h = (x * 13 + 7) % 100, rm = 381 + Math.sin(x * 0.0035) * 38;
      oval(ctx, x + (h % 35), rm - 52 + (h % 104), 4.2, 2.4, 0.3, h % 2 === 0 ? 'rgba(116,82,42,.34)' : 'rgba(248,232,190,.36)');
      this.drawGrassTuft(ctx, x + 12, 170 + (h % 78)); this.drawGrassTuft(ctx, x + 38, 526 + (h % 94));
      if (h % 3 === 0) { dot(ctx, x + 24, 184 + (h % 68), 3.3, h % 2 === 0 ? '#ffd85c' : '#fff6dc'); dot(ctx, x + 24, 184 + (h % 68), 1.3, '#c45b16'); }
      if (h % 4 === 1) { dot(ctx, x + 18, 545 + (h % 80), 3.2, '#ffb84d'); dot(ctx, x + 18, 545 + (h % 80), 1.3, '#b84210'); }
    }
    for (let x = 65; x < stage.length + 120; x += 175) {
      if (Math.abs((x % 860) - 260) < 110 || Math.abs((x % 860) - 388) < 55) continue;
      this.drawAutumnTree(ctx, x, 62, 54, x % 350 === 0 ? '#cf4320' : '#e68622', x % 350 === 0 ? '#ffa83e' : '#ffd858');
      this.drawAutumnTree(ctx, x + 78, WH - 26, 48, x % 350 === 0 ? '#e89b24' : '#bf311f', '#ffd85c');
    }
    this.drawFenceStrip(ctx, 0, 122, stage.length); this.drawFenceStrip(ctx, 0, WH - 78, stage.length);
    for (let x = 165; x < stage.length - 160; x += 245) { drawPumpkin(ctx, x, 148, 17.5); drawPumpkin(ctx, x + 29, 156, 12.5); drawPumpkin(ctx, x + 115, WH - 96, 17); drawPumpkin(ctx, x + 143, WH - 90, 12); }
    ctx.restore();
  }

  drawDistantRedBarn(ctx, x, bY) {
    ctx.save();
    rrect(ctx, x + 56, bY - 76, 28, 76, 4, lGrad(ctx, x + 56, 0, x + 84, 0, [[0, '#dec8a6'], [1, '#9e8462']]), '#4a2b16', 2);
    ctx.fillStyle = '#7c8d9c'; ctx.beginPath(); ctx.arc(x + 70, bY - 76, 15, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#36414a'; ctx.lineWidth = 1.8; ctx.stroke();
    poly(ctx, [x - 54, bY, x - 54, bY - 46, x - 36, bY - 76, x + 2, bY - 94, x + 40, bY - 76, x + 58, bY - 46, x + 58, bY], lGrad(ctx, x - 54, bY - 90, x + 58, bY, [[0, '#c23626'], [1, '#851f15']]), '#3d100a', 2.2);
    ctx.strokeStyle = '#fff5e0'; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(x - 58, bY - 44); ctx.lineTo(x - 37, bY - 77); ctx.lineTo(x + 2, bY - 96); ctx.lineTo(x + 41, bY - 77); ctx.lineTo(x + 62, bY - 44); ctx.stroke();
    rrect(ctx, x - 18, bY - 38, 40, 38, 2, '#7d1e15', '#fff5e0', 2.4);
    seg(ctx, [x - 17, bY - 37, x + 21, bY - 1, x + 21, bY - 37, x - 17, bY - 1], '#fff5e0', 2);
    rrect(ctx, x - 8, bY - 68, 20, 18, 2, '#2d140a', '#fff5e0', 2); ctx.restore();
  }

  drawWindmill(ctx, x, bY, time) {
    ctx.save();
    seg(ctx, [x - 14, bY, x - 4, bY - 74, x + 14, bY, x + 4, bY - 74, x - 10, bY - 24, x + 10, bY - 24, x - 7, bY - 48, x + 7, bY - 48], '#5c361a', 2.4);
    ctx.translate(x, bY - 76); ctx.rotate(time * 0.55);
    for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI * 0.5); rrect(ctx, -3, -28, 6, 26, 2, '#e8cfa0', '#4f2d12', 1.4); }
    dot(ctx, 0, 0, 5, '#c94324', '#3b1608', 1.6); ctx.restore();
  }

  drawCornfieldBackdrop(ctx, stage, camX, viewW, viewH, time) {
    ctx.save(); ctx.translate(-camX, 0);
    ctx.fillStyle = this.atlas.get(ctx, 'cornSoil'); ctx.fillRect(camX - 20, 114, viewW + 40, viewH - 114);
    ctx.fillStyle = vGrad(ctx, 114, viewH, [[0, 'rgba(64,28,8,.42)'], [0.4, 'rgba(240,168,54,.12)'], [0.85, 'rgba(72,38,12,.28)'], [1, 'rgba(34,16,6,.58)']]);
    ctx.fillRect(camX - 20, 114, viewW + 40, viewH - 114);
    ctx.fillStyle = vGrad(ctx, 0, 120, [[0, '#782224'], [0.45, '#d95d22'], [0.82, '#ffbe4a'], [1, '#8c5a20']]); ctx.fillRect(camX - 20, 0, viewW + 40, 120);
    const sx = camX + viewW * 0.25;
    dot(ctx, sx, 74, 88, rGrad(ctx, sx, 74, 8, sx, 74, 88, [[0, 'rgba(255,250,196,.95)'], [0.35, 'rgba(255,198,74,.52)'], [1, 'rgba(255,140,36,0)']])); dot(ctx, sx, 74, 24, '#fff4b8');
    ctx.fillStyle = vGrad(ctx, 290, 520, [[0, '#cfa052'], [0.5, '#ebc476'], [1, '#b8853c']]);
    ctx.beginPath(); ctx.moveTo(0, 308);
    for (let x = 0; x <= stage.length + 200; x += 100) ctx.lineTo(x, 302 + Math.sin(x * 0.004) * 34);
    for (let x = stage.length + 200; x >= 0; x -= 100) ctx.lineTo(x, 492 + Math.sin(x * 0.004) * 34);
    ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(116,72,22,.48)'; ctx.lineWidth = 7; ctx.stroke();
    const sX = Math.max(0, Math.floor(camX / 42) * 42 - 42), eX = Math.min(stage.length + 160, camX + viewW + 120);
    for (let x = sX; x < eX; x += 42) { const sw = Math.sin(time * 2.1 + x * 0.04) * 4; this.drawCornStalkCluster(ctx, x, 114, sw, 1.06); this.drawCornStalkCluster(ctx, x + 21, WH - 16, -sw, 0.96); }
    for (let x = 320; x < stage.length - 160; x += 380) { this.drawScarecrow(ctx, x, 116, Math.sin(time * 1.8 + x) * 0.05); this.drawJackOLantern(ctx, x + 84, 152, 18, time); this.drawJackOLantern(ctx, x - 65, WH - 98, 19, time + 1.1); }
    ctx.restore();
  }

  drawJackOLantern(ctx, x, y, r, time) {
    const fl = 0.85 + Math.sin(time * 9 + x) * 0.15;
    dot(ctx, x, y + 4, r * 2.7, rGrad(ctx, x, y + 4, 2, x, y + 4, r * 2.7, [[0, `rgba(255,196,62,${(0.38 * fl).toFixed(3)})`], [1, 'rgba(255,140,28,0)']]));
    drawPumpkin(ctx, x, y, r);
    poly(ctx, [x - 7, y - 4, x - 2, y - 4, x - 4.5, y - 9], '#fff59c'); poly(ctx, [x + 2, y - 4, x + 7, y - 4, x + 4.5, y - 9], '#fff59c');
    ctx.fillStyle = '#fff59c'; ctx.beginPath(); ctx.arc(x, y + 2, 7, 0.15, Math.PI - 0.15); ctx.closePath(); ctx.fill();
  }

  drawCornStalkCluster(ctx, x, bY, sw, sc) {
    ctx.save(); ctx.translate(x, bY); ctx.scale(sc, sc); ctx.strokeStyle = '#627d24'; ctx.lineWidth = 4.6;
    for (const dx of [-12, 0, 12]) { ctx.beginPath(); ctx.moveTo(dx, 10); ctx.quadraticCurveTo(dx + sw * 0.5, -26, dx + sw, -62); ctx.stroke(); }
    oval(ctx, -11 + sw * 0.4, -22, 16, 5.5, -0.45, '#d4a62a'); oval(ctx, 12 + sw * 0.4, -30, 16, 5.5, 0.42, '#d4a62a'); oval(ctx, 3 + sw * 0.4, -24, 6, 12, 0.25, '#ffd43b', '#87550a', 1.2);
    seg(ctx, [sw, -62, sw - 8, -73, sw, -62, sw + 7, -72], '#f2c152', 2.2); ctx.restore();
  }

  drawScarecrow(ctx, x, y, tilt) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.fillStyle = '#5c3314'; ctx.fillRect(-4.5, -64, 9, 76); ctx.fillRect(-38, -40, 76, 8);
    seg(ctx, [-38, -36, -47, -41, -38, -36, -48, -33, 38, -36, 47, -41, 38, -36, 48, -33], '#ffd452', 2.4);
    rrect(ctx, -16, -42, 32, 34, 5, '#c94320', '#3d1908', 2); ctx.fillStyle = '#e0aa3e'; ctx.fillRect(-16, -18, 32, 4.5); rrect(ctx, 3, -34, 9, 9, 2, '#5a8030', '#2e1608', 1.2);
    dot(ctx, 0, -56, 13.5, '#e2bc7d', '#3d1908', 2); dot(ctx, -4.5, -58, 2.3, '#241206'); dot(ctx, 4.5, -58, 2.3, '#241206');
    ctx.strokeStyle = '#3d1908'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(0, -54, 6, 0.25, Math.PI - 0.25); ctx.stroke();
    oval(ctx, 0, -68, 24, 6, -0.08, '#6e4219', '#2b1608', 1.8); poly(ctx, [-13, -69, 4, -90, 13, -69], '#6e4219', '#2b1608', 1.8); ctx.restore();
  }

  drawBarnBackdrop(ctx, stage, camX, viewW, viewH) {
    ctx.fillStyle = '#5e381d'; ctx.fillRect(0, 0, viewW, viewH); ctx.save(); ctx.translate(-camX, 0);
    for (let r = 0; r < 15; r++) {
      const y = 120 + r * 42;
      ctx.fillStyle = vGrad(ctx, y, y + 42, [[0, r % 2 === 0 ? '#8c5a34' : '#7f502d'], [1, r % 2 === 0 ? '#794c2a' : '#704424']]);
      ctx.fillRect(0, y, stage.length + 180, 41); seg(ctx, [0, y, stage.length + 180, y], 'rgba(34,17,7,.42)', 2);
      for (let x = (r % 3) * 95; x < stage.length + 120; x += 260) { seg(ctx, [x, y, x, y + 42], 'rgba(34,17,7,.42)', 2); dot(ctx, x + 8, y + 9, 2, '#381e0e'); dot(ctx, x + 8, y + 33, 2, '#381e0e'); }
    }
    ctx.fillStyle = '#6c2019'; ctx.fillRect(0, 0, stage.length + 200, 122); ctx.fillRect(0, WH - 76, stage.length + 200, 80);
    ctx.strokeStyle = 'rgba(42,10,8,.35)'; ctx.lineWidth = 2; for (let x = 0; x < stage.length + 200; x += 48) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 114); ctx.moveTo(x, WH - 70); ctx.lineTo(x, WH); ctx.stroke(); }
    ctx.fillStyle = '#3e1e0f'; ctx.fillRect(0, 112, stage.length + 200, 14); ctx.fillRect(0, WH - 82, stage.length + 200, 12);
    for (let x = 180; x < stage.length; x += 370) poly(ctx, [x, 122, x + 115, 122, x + 225, WH - 82, x + 85, WH - 82], 'rgba(255,224,136,.14)');
    ctx.restore();
  }

  drawKitchenBackdrop(ctx, stage, camX, viewW, viewH, time) {
    ctx.fillStyle = '#241108'; ctx.fillRect(0, 0, viewW, viewH); ctx.save(); ctx.translate(-camX, 0);
    ctx.fillStyle = this.atlas.get(ctx, 'kitchenStone'); ctx.fillRect(camX - 20, 122, viewW + 40, WH - 200);
    ctx.fillStyle = vGrad(ctx, 122, WH - 78, [[0, 'rgba(34,14,5,.46)'], [0.1, 'rgba(255,196,112,.06)'], [0.5, 'rgba(255,186,96,.11)'], [0.9, 'rgba(255,176,84,.05)'], [1, 'rgba(28,11,4,.52)']]);
    ctx.fillRect(camX - 20, 122, viewW + 40, WH - 200);
    const rY = 324, rH = 152;
    ctx.fillStyle = 'rgba(136,34,22,.34)'; ctx.fillRect(camX - 20, rY, viewW + 40, rH);
    ctx.fillStyle = 'rgba(174,54,30,.24)'; ctx.fillRect(camX - 20, rY + 15, viewW + 40, rH - 30);
    seg(ctx, [camX - 20, rY + 8, camX + viewW + 20, rY + 8, camX - 20, rY + rH - 8, camX + viewW + 20, rY + rH - 8], 'rgba(250,204,104,.52)', 2.8);
    for (let rx = Math.floor(camX / 96) * 96 - 48; rx < camX + viewW + 96; rx += 96) poly(ctx, [rx, rY + 52, rx + 30, rY + 76, rx, rY + 100, rx - 30, rY + 76], null, 'rgba(255,220,132,.24)', 1.6);
    ctx.fillStyle = vGrad(ctx, 0, 118, [[0, '#36170b'], [0.46, '#6e3a1f'], [0.82, '#4c2411'], [1, '#2b1208']]); ctx.fillRect(0, 0, stage.length + 260, 118);
    const sP = Math.max(0, Math.floor(camX / 128) * 128 - 128), eP = Math.min(stage.length + 260, camX + viewW + 192);
    for (let x = sP; x < eP; x += 128) { rrect(ctx, x + 10, 48, 108, 52, 5, vGrad(ctx, 48, 100, [[0, '#8a5534'], [1, '#5c311a']]), '#291106', 2); ctx.fillStyle = '#33150a'; ctx.fillRect(x - 4, 0, 12, 118); }
    ctx.fillStyle = vGrad(ctx, 100, 125, [[0, '#d48a4c'], [0.45, '#965426'], [1, '#3d1c0c']]); ctx.fillRect(0, 100, stage.length + 260, 25);
    ctx.fillStyle = '#291208'; ctx.fillRect(0, WH - 78, stage.length + 260, 82);
    ctx.fillStyle = vGrad(ctx, WH - 86, WH - 72, [[0, '#cf8448'], [1, '#5e3217']]); ctx.fillRect(0, WH - 86, stage.length + 260, 14);
    ctx.fillStyle = '#e8aa46'; ctx.fillRect(0, 56, stage.length + 200, 4.5);
    for (let x = 190; x < stage.length - 160; x += 285) {
      if (Math.abs(x - 2940) < 175 || Math.abs(x - 1680) < 175 || Math.abs(x - 480) < 175) continue;
      const lx = x - 52;
      poly(ctx, [lx - 14, 78, lx - 66, 210, lx + 66, 210, lx + 14, 78], vGrad(ctx, 76, 210, [[0, 'rgba(255,226,132,.28)'], [1, 'rgba(255,180,68,0)']]));
      dot(ctx, lx, 78, 34, rGrad(ctx, lx, 78, 2, lx, 78, 34, [[0, 'rgba(255,238,156,.72)'], [1, 'rgba(255,176,56,0)']]));
      ctx.fillStyle = '#b86c22'; ctx.beginPath(); ctx.arc(lx, 74, 12, Math.PI, 0); ctx.closePath(); ctx.fill(); dot(ctx, lx, 79, 5.2, '#fff5b8', '#b87220', 1.4);
      this.drawCopperSkillet(ctx, x, 85, 16); this.drawCopperSkillet(ctx, x + 46, 88, 12.5); this.drawHangingHerbs(ctx, x + 112, 60);
      ctx.strokeStyle = '#5a7828'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 70, 102); ctx.quadraticCurveTo(x + 22, 118, x + 116, 102); ctx.stroke();
      for (const [gx, gy, gc] of [[-24, 109, '#e05822'], [22, 111, '#ffbe3d'], [68, 109, '#c93022']]) dot(ctx, x + gx, gy, 4.2, gc, '#3a1608', 1);
    }
    for (const bx of [480, 1680, 2940]) this.drawMenuChalkboard(ctx, bx, 55);
    ctx.fillStyle = `rgba(255,172,68,${0.03 + Math.sin(time * 3.8) * 0.012})`; ctx.fillRect(camX, 122, viewW, WH - 200); ctx.restore();
  }

  drawMenuChalkboard(ctx, cx, tY) {
    const x0 = cx - 140; rrect(ctx, x0 + 3, tY + 4, 280, 48, 5, 'rgba(12,5,2,.52)'); rrect(ctx, x0, tY, 280, 48, 5, '#192620', '#de9448', 3.4);
    ctx.textAlign = 'center'; ctx.font = '900 11.5px Consolas, monospace'; ctx.fillStyle = '#ffd45e'; ctx.fillText('THANKSGIVING MENU', cx, tY + 17);
    ctx.font = 'bold 12px Consolas, monospace'; ctx.fillStyle = '#fff9ec'; ctx.fillText('1. ROAST TURKEY (450°F) · 2. PIE', cx, tY + 36);
  }
  drawCopperSkillet(ctx, x, y, r) {
    ctx.fillStyle = '#26140b'; ctx.fillRect(x - 2.5, 56, 5, Math.max(4, y - r - 54)); dot(ctx, x, 58, 3, '#ffcb77'); dot(ctx, x + 3, y + 4, r + 1, 'rgba(0,0,0,.34)');
    dot(ctx, x, y, r, rGrad(ctx, x - r * 0.3, y - r * 0.3, 2, x, y, r, [[0, '#fff0c8'], [0.45, '#e8883a'], [1, '#7a3514']]), '#ffd694', 2); dot(ctx, x, y, r * 0.7, null, 'rgba(72,26,8,.45)', 1.5);
  }
  drawHangingHerbs(ctx, x, y) {
    seg(ctx, [x, 56, x, y + 18], '#d6a960', 2); oval(ctx, x - 6, y + 24, 5, 11, -0.35, '#587d39'); oval(ctx, x + 6, y + 24, 5, 11, 0.35, '#587d39'); dot(ctx, x, y + 18, 6, '#f2e6cf'); oval(ctx, x, y + 32, 3.5, 8, 0.1, '#d63229');
  }
  drawGrassTuft(ctx, x, y) {
    ctx.strokeStyle = 'rgba(48,76,22,.58)'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.beginPath();
    ctx.moveTo(x, y); ctx.quadraticCurveTo(x - 5, y - 9, x - 8, y - 13); ctx.moveTo(x, y); ctx.quadraticCurveTo(x, y - 10, x + 1, y - 15); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 5, y - 8, x + 8, y - 11); ctx.stroke();
  }
  drawAutumnTree(ctx, x, y, r, c, hi) {
    oval(ctx, x + 8, y + 28, r, r * 0.42, 0, 'rgba(18,22,8,.28)'); ctx.fillStyle = '#523018'; ctx.fillRect(x - 8, y + r * 0.35, 16, 28); dot(ctx, x + 5, y + 10, r * 0.94, 'rgba(92,24,12,.58)');
    for (const [lx, ly, lr] of [[0, 0, r * 0.92], [-r * 0.54, 10, r * 0.62], [r * 0.54, 8, r * 0.62], [-r * 0.28, -r * 0.34, r * 0.54], [r * 0.28, -r * 0.26, r * 0.52]]) dot(ctx, x + lx, y + ly, lr, c);
    ctx.globalAlpha = 0.48; dot(ctx, x - r * 0.24, y - r * 0.28, r * 0.44, hi); dot(ctx, x + r * 0.14, y - r * 0.18, r * 0.32, hi); ctx.globalAlpha = 1;
  }
  drawFenceStrip(ctx, x0, y, len) {
    ctx.fillStyle = 'rgba(20,12,5,.26)'; ctx.fillRect(x0, y + 5, len + 120, 7); ctx.fillStyle = vGrad(ctx, y - 6, y + 5, [[0, '#b0743c'], [1, '#683b18']]); ctx.fillRect(x0, y - 6, len + 120, 10);
    ctx.strokeStyle = '#3d200b'; ctx.lineWidth = 1.5; ctx.strokeRect(x0, y - 6, len + 120, 10);
    for (let x = x0; x < len + 120; x += 84) { rrect(ctx, x, y - 17, 14, 29, 3, lGrad(ctx, x, 0, x + 14, 0, [[0, '#9e6232'], [1, '#542e12']]), '#341a09', 1.6); ctx.fillStyle = '#d49656'; ctx.fillRect(x + 2, y - 15, 10, 3); }
  }
  drawFallingLeaves(ctx) {
    ctx.save();
    for (const l of this.leaves) {
      ctx.save(); ctx.translate(l.x, l.y); ctx.rotate(l.rot); ctx.fillStyle = l.color; ctx.globalAlpha = 0.8;
      ctx.beginPath(); ctx.moveTo(0, -l.size); ctx.quadraticCurveTo(l.size * 0.85, -l.size * 0.3, l.size * 0.65, l.size * 0.45);
      ctx.lineTo(0, l.size * 0.85); ctx.lineTo(-l.size * 0.65, l.size * 0.45); ctx.quadraticCurveTo(-l.size * 0.85, -l.size * 0.3, 0, -l.size); ctx.closePath(); ctx.fill(); ctx.restore();
    }
    ctx.restore();
  }
  drawWindScent(ctx, ws, camX, vW, vH, time) {
    if (!ws) return;
    ctx.save(); ctx.strokeStyle = 'rgba(255,246,214,.3)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    const dir = ws.windX;
    for (let i = 0; i < 6; i++) {
      const rx = ((i * 255 + time * dir * (95 + i * 14) - camX * 0.6) % (vW + 180) + (vW + 180)) % (vW + 180) - 90;
      const ry = 175 + ((i * 93) % (vH - 290)), len = 58 + (i % 3) * 24;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.quadraticCurveTo(rx + dir * len * 0.5, ry - 9, rx + dir * len, ry + 2); ctx.stroke();
    }
    ctx.restore(); ctx.save(); ctx.translate(-camX, 0);
    for (const p of ws.scentPuffs) { ctx.strokeStyle = `rgba(255,224,150,${(Math.max(0, 1 - p.age / p.maxAge) * 0.28).toFixed(3)})`; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0.2, Math.PI * 1.45); ctx.stroke(); }
    ctx.restore();
  }
}
