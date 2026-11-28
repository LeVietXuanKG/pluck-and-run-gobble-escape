// Hand-illustrated 2.5D storybook autumn renderer: sunlit barnyard meadow, sunset scarecrow cornfield,
// warm timber barn, Tuscan farmhouse Thanksgiving kitchen, vintage cast-iron 450F ovens, woven haystacks,
// butcher-block counters with pumpkin pies, bubbling gravy spills, Acorn Decoys, and moonlit Freedom Window.

import { WORLD_HEIGHT } from '../levels/stages.js';

const TAU = Math.PI * 2;

function dot(ctx, x, y, r, fill, stroke, lw = 1.6) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

function oval(ctx, x, y, rx, ry, rot = 0, fill = null, stroke = null, lw = 1.6) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, TAU);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

function rrect(ctx, x, y, w, h, rad, fill = null, stroke = null, lw = 2) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, rad);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

function vGrad(ctx, y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [t, c] of stops) g.addColorStop(t, c);
  return g;
}

function rGrad(ctx, x0, y0, r0, x1, y1, r1, stops) {
  const g = ctx.createRadialGradient(x0, y0, r0, x1, y1, r1);
  for (const [t, c] of stops) g.addColorStop(t, c);
  return g;
}

export class AutumnSceneRenderer {
  constructor() {
    this.leaves = Array.from({ length: 38 }, (_, i) => ({
      x: (i * 197) % 1400,
      y: (i * 89) % WORLD_HEIGHT,
      vx: -30 - (i % 5) * 9,
      vy: 16 + (i % 4) * 7,
      rot: i * 0.7,
      size: 6.5 + (i % 4) * 2.4,
      color: ['#d94726', '#f28c28', '#ffbe3d', '#b83227'][i % 4],
    }));
  }

  updateLeaves(dt) {
    for (const leaf of this.leaves) {
      leaf.x += leaf.vx * dt;
      leaf.y += leaf.vy * dt + Math.sin(leaf.rot * 2) * 12 * dt;
      leaf.rot += dt * 1.6;
      if (leaf.x < -20) leaf.x = 1320;
      if (leaf.y > WORLD_HEIGHT + 20) leaf.y = -20;
    }
  }

  drawBackground(ctx, stage, camX, viewW, viewH, time) {
    if (stage.theme === 'farmyard') {
      this.drawFarmyardBackdrop(ctx, stage, camX, viewW, viewH);
    } else if (stage.theme === 'cornfield') {
      this.drawCornfieldBackdrop(ctx, stage, camX, viewW, viewH, time);
    } else if (stage.theme === 'barn') {
      this.drawBarnBackdrop(ctx, stage, camX, viewW, viewH);
    } else {
      this.drawKitchenBackdrop(ctx, stage, camX, viewW, viewH, time);
    }
  }

  drawFarmyardBackdrop(ctx, stage, camX, viewW, viewH) {
    ctx.fillStyle = vGrad(ctx, 0, viewH, [
      [0, '#4f6b2c'], [0.22, '#6f8435'], [0.5, '#8c8a3c'], [0.8, '#667a31'], [1, '#445924'],
    ]);
    ctx.fillRect(0, 0, viewW, viewH);

    ctx.save();
    ctx.translate(-camX, 0);

    const startBand = Math.max(0, Math.floor(camX / 140) * 140 - 140);
    const endBand = Math.min(stage.length + 200, camX + viewW + 220);
    for (let x = startBand; x < endBand; x += 140) {
      const idx = Math.floor(x / 140);
      oval(ctx, x + 30, 175 + ((idx * 53) % 80), 56, 22, 0.1, 'rgba(176, 194, 78, 0.16)');
      oval(ctx, x + 80, 520 + ((idx * 37) % 85), 62, 24, -0.1, 'rgba(176, 194, 78, 0.16)');
    }

    // Winding warm packed-earth barnyard wagon lane
    ctx.fillStyle = vGrad(ctx, 250, 520, [[0, '#c89e64'], [0.5, '#d6b076'], [1, '#b88b50']]);
    ctx.beginPath();
    ctx.moveTo(0, 290);
    for (let x = 0; x <= stage.length + 200; x += 100) ctx.lineTo(x, 286 + Math.sin(x * 0.0035) * 42);
    for (let x = stage.length + 200; x >= 0; x -= 100) ctx.lineTo(x, 476 + Math.sin(x * 0.0035) * 42);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(130, 92, 46, 0.52)';
    ctx.lineWidth = 8;
    ctx.stroke();

    // Twin wagon-wheel ruts
    ctx.strokeStyle = 'rgba(138, 96, 48, 0.28)';
    ctx.lineWidth = 10;
    for (const offset of [336, 426]) {
      ctx.beginPath();
      for (let x = 0; x <= stage.length + 200; x += 80) {
        const py = offset + Math.sin(x * 0.0035) * 42;
        if (x === 0) ctx.moveTo(x, py); else ctx.lineTo(x, py);
      }
      ctx.stroke();
    }

    // Scattered road pebbles, meadow grass tufts & autumn clover blossoms
    for (let x = startBand; x < endBand; x += 68) {
      const h = (x * 13 + 7) % 100;
      const roadMid = 381 + Math.sin(x * 0.0035) * 42;
      oval(
        ctx,
        x + (h % 35),
        roadMid - 55 + (h % 110),
        4.5,
        2.6,
        0.3,
        h % 2 === 0 ? 'rgba(116, 82, 42, 0.36)' : 'rgba(244, 224, 180, 0.32)',
      );
      this.drawGrassTuft(ctx, x + 12, 168 + (h % 82));
      this.drawGrassTuft(ctx, x + 38, 526 + (h % 98));
      if (h % 3 === 0) this.drawMeadowFlower(ctx, x + 24, 184 + (h % 72), h % 2 === 0 ? '#ffd85c' : '#fff6dc');
      if (h % 4 === 1) this.drawMeadowFlower(ctx, x + 18, 545 + (h % 84), '#ffb84d');
    }

    // Layered autumn maple canopies & split-rail fences along top and bottom
    for (let x = 60; x < stage.length + 120; x += 165) {
      this.drawAutumnTree(ctx, x, 66, 56, x % 330 === 0 ? '#cf4320' : '#e68622', x % 330 === 0 ? '#ff9f38' : '#ffd14d');
      this.drawAutumnTree(ctx, x + 78, WORLD_HEIGHT - 30, 50, x % 330 === 0 ? '#e89b24' : '#bf311f', '#ffd85c');
    }
    this.drawFenceStrip(ctx, 0, 122, stage.length);
    this.drawFenceStrip(ctx, 0, WORLD_HEIGHT - 80, stage.length);

    for (let x = 180; x < stage.length - 180; x += 255) {
      this.drawPumpkin(ctx, x, 149, 17);
      this.drawPumpkin(ctx, x + 29, 157, 13);
      this.drawPumpkin(ctx, x + 115, WORLD_HEIGHT - 100, 18);
      this.drawPumpkin(ctx, x + 143, WORLD_HEIGHT - 94, 12);
    }
    ctx.restore();
  }

  drawCornfieldBackdrop(ctx, stage, camX, viewW, viewH, time) {
    ctx.fillStyle = vGrad(ctx, 0, viewH, [
      [0, '#5a3d18'], [0.24, '#8a6225'], [0.52, '#a3752d'], [0.8, '#7a541f'], [1, '#4d3312'],
    ]);
    ctx.fillRect(0, 0, viewW, viewH);

    ctx.save();
    ctx.translate(-camX, 0);

    ctx.strokeStyle = 'rgba(66, 40, 12, 0.24)';
    ctx.lineWidth = 6;
    for (let y = 155; y < WORLD_HEIGHT - 95; y += 34) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(stage.length + 180, y);
      ctx.stroke();
    }

    ctx.fillStyle = vGrad(ctx, 290, 520, [[0, '#c89b52'], [0.5, '#dab068'], [1, '#b68740']]);
    ctx.beginPath();
    ctx.moveTo(0, 310);
    for (let x = 0; x <= stage.length + 200; x += 100) ctx.lineTo(x, 305 + Math.sin(x * 0.004) * 38);
    for (let x = stage.length + 200; x >= 0; x -= 100) ctx.lineTo(x, 495 + Math.sin(x * 0.004) * 38);
    ctx.closePath();
    ctx.fill();

    const startX = Math.max(0, Math.floor(camX / 44) * 44 - 44);
    const endX = Math.min(stage.length + 160, camX + viewW + 120);
    for (let x = startX; x < endX; x += 44) {
      const sway = Math.sin(time * 2.2 + x * 0.04) * 4;
      this.drawCornStalkCluster(ctx, x, 108, sway, 1);
      this.drawCornStalkCluster(ctx, x + 22, WORLD_HEIGHT - 22, -sway, 0.9);
    }

    for (let x = 360; x < stage.length - 200; x += 460) {
      this.drawScarecrow(ctx, x, 104, Math.sin(time * 1.8 + x) * 0.04);
    }
    ctx.restore();
  }

  drawCornStalkCluster(ctx, x, baseY, sway, scale) {
    ctx.save();
    ctx.translate(x, baseY);
    ctx.scale(scale, scale);
    ctx.strokeStyle = '#6c7d29';
    ctx.lineWidth = 4.5;
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath();
      ctx.moveTo(dx, 10);
      ctx.quadraticCurveTo(dx + sway * 0.5, -24, dx + sway, -58);
      ctx.stroke();
    }
    oval(ctx, -10 + sway * 0.4, -22, 16, 5.5, -0.45, '#c89b2c');
    oval(ctx, 12 + sway * 0.4, -30, 16, 5.5, 0.42, '#c89b2c');
    oval(ctx, 3 + sway * 0.4, -24, 5.5, 11, 0.25, '#ffd036');
    ctx.strokeStyle = '#e8b44c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sway, -58); ctx.lineTo(sway - 7, -69);
    ctx.moveTo(sway, -58); ctx.lineTo(sway + 6, -68);
    ctx.stroke();
    ctx.restore();
  }

  drawScarecrow(ctx, x, y, tilt) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    ctx.fillStyle = '#5c3314';
    ctx.fillRect(-4, -56, 8, 66);
    ctx.fillRect(-30, -34, 60, 7);
    rrect(ctx, -14, -36, 28, 30, 5, '#b84220', '#3d1908', 1.8);
    dot(ctx, 0, -48, 12, '#d9b478', '#3d1908', 1.8);
    dot(ctx, -4, -50, 2, '#291508');
    dot(ctx, 4, -50, 2, '#291508');
    oval(ctx, 0, -58, 20, 5.5, 0, '#633c18');
    ctx.fillStyle = '#633c18';
    ctx.beginPath();
    ctx.moveTo(-12, -59); ctx.lineTo(3, -78); ctx.lineTo(12, -59); ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawBarnBackdrop(ctx, stage, camX, viewW, viewH) {
    ctx.fillStyle = '#5e381d';
    ctx.fillRect(0, 0, viewW, viewH);

    ctx.save();
    ctx.translate(-camX, 0);
    const plankH = 42;
    for (let row = 0; row < 15; row++) {
      const y = 120 + row * plankH;
      ctx.fillStyle = vGrad(ctx, y, y + plankH, [
        [0, row % 2 === 0 ? '#8a5832' : '#7d4e2b'],
        [1, row % 2 === 0 ? '#774a28' : '#6e4323'],
      ]);
      ctx.fillRect(0, y, stage.length + 180, plankH - 1);
      ctx.strokeStyle = 'rgba(34, 17, 7, 0.42)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, y); ctx.lineTo(stage.length + 180, y);
      ctx.stroke();

      const offset = (row % 3) * 95;
      for (let x = offset; x < stage.length + 120; x += 260) {
        ctx.beginPath();
        ctx.moveTo(x, y); ctx.lineTo(x, y + plankH);
        ctx.stroke();
        dot(ctx, x + 8, y + 9, 2, '#381e0e');
        dot(ctx, x + 8, y + plankH - 9, 2, '#381e0e');
      }
    }

    ctx.fillStyle = '#6c2019';
    ctx.fillRect(0, 0, stage.length + 200, 122);
    ctx.fillRect(0, WORLD_HEIGHT - 76, stage.length + 200, 80);
    ctx.strokeStyle = 'rgba(42, 10, 8, 0.35)';
    ctx.lineWidth = 2;
    for (let x = 0; x < stage.length + 200; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0); ctx.lineTo(x, 114);
      ctx.moveTo(x, WORLD_HEIGHT - 70); ctx.lineTo(x, WORLD_HEIGHT);
      ctx.stroke();
    }
    ctx.fillStyle = '#3e1e0f';
    ctx.fillRect(0, 112, stage.length + 200, 14);
    ctx.fillRect(0, WORLD_HEIGHT - 82, stage.length + 200, 12);

    ctx.fillStyle = 'rgba(255, 224, 136, 0.11)';
    for (let x = 180; x < stage.length; x += 370) {
      ctx.beginPath();
      ctx.moveTo(x, 122);
      ctx.lineTo(x + 115, 122);
      ctx.lineTo(x + 225, WORLD_HEIGHT - 82);
      ctx.lineTo(x + 85, WORLD_HEIGHT - 82);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  drawKitchenBackdrop(ctx, stage, camX, viewW, viewH, time) {
    ctx.fillStyle = '#331c11';
    ctx.fillRect(0, 0, viewW, viewH);

    ctx.save();
    ctx.translate(-camX, 0);

    // Warm Tuscan terracotta & travertine tiles with subtle bevels & mortar
    const tile = 54;
    const startCol = Math.max(0, Math.floor(camX / tile) - 1);
    const endCol = Math.ceil((camX + viewW) / tile) + 2;
    ctx.fillStyle = '#6b4228';
    ctx.fillRect(startCol * tile, 120, (endCol - startCol + 1) * tile, WORLD_HEIGHT - 196);

    for (let r = 2; r < 13; r++) {
      const y = r * tile + 14;
      if (y > WORLD_HEIGHT - 80) break;
      for (let c = startCol; c <= endCol; c++) {
        const tx = c * tile;
        const isCream = (r + c) % 2 === 0;
        const hash = Math.abs((r * 31 + c * 17) % 11);
        const tg = ctx.createLinearGradient(tx, y, tx + tile, y + tile);
        if (isCream) {
          tg.addColorStop(0, hash % 3 === 0 ? '#f4e5c8' : '#efe0c0');
          tg.addColorStop(1, '#dec69e');
        } else {
          tg.addColorStop(0, hash % 3 === 0 ? '#b25937' : '#a7502f');
          tg.addColorStop(1, '#8c3f23');
        }
        ctx.fillStyle = tg;
        ctx.fillRect(tx + 1.5, y + 1.5, tile - 3, tile - 3);

        ctx.strokeStyle = isCream ? 'rgba(255, 252, 240, 0.55)' : 'rgba(255, 198, 152, 0.22)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(tx + 2.5, y + tile - 3);
        ctx.lineTo(tx + 2.5, y + 2.5);
        ctx.lineTo(tx + tile - 3, y + 2.5);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(48, 20, 9, 0.22)';
        ctx.beginPath();
        ctx.moveTo(tx + tile - 2.5, y + 3);
        ctx.lineTo(tx + tile - 2.5, y + tile - 2.5);
        ctx.lineTo(tx + 3, y + tile - 2.5);
        ctx.stroke();

        if (hash < 4) {
          dot(
            ctx,
            tx + 14 + hash * 7,
            y + 18 + ((hash * 9) % 22),
            1.8,
            isCream ? 'rgba(130, 92, 52, 0.14)' : 'rgba(58, 22, 10, 0.18)',
          );
        }
      }
    }

    // Baseboard shadows & paneled walnut walls
    ctx.fillStyle = vGrad(ctx, 122, 152, [[0, 'rgba(32, 14, 6, 0.42)'], [1, 'rgba(32, 14, 6, 0)']]);
    ctx.fillRect(camX - 20, 122, viewW + 40, 30);
    ctx.fillStyle = vGrad(ctx, WORLD_HEIGHT - 108, WORLD_HEIGHT - 78, [[0, 'rgba(32, 14, 6, 0)'], [1, 'rgba(32, 14, 6, 0.44)']]);
    ctx.fillRect(camX - 20, WORLD_HEIGHT - 108, viewW + 40, 30);

    ctx.fillStyle = vGrad(ctx, 0, 118, [[0, '#442213'], [0.7, '#5c301a'], [1, '#3d1e10']]);
    ctx.fillRect(0, 0, stage.length + 260, 118);
    ctx.strokeStyle = 'rgba(255, 198, 128, 0.14)';
    ctx.lineWidth = 1.5;
    for (let x = startCol * tile; x < endCol * tile; x += 108) ctx.strokeRect(x + 8, 16, 92, 74);

    ctx.fillStyle = vGrad(ctx, 100, 124, [[0, '#a66335'], [0.5, '#7e4621'], [1, '#3b1d0d']]);
    ctx.fillRect(0, 100, stage.length + 260, 24);
    ctx.fillStyle = '#3d1e10';
    ctx.fillRect(0, WORLD_HEIGHT - 78, stage.length + 260, 82);
    ctx.fillStyle = vGrad(ctx, WORLD_HEIGHT - 86, WORLD_HEIGHT - 72, [[0, '#b56e3b'], [1, '#5e3217']]);
    ctx.fillRect(0, WORLD_HEIGHT - 86, stage.length + 260, 14);

    // Brass hanging pot-rack bar with copper skillets, herbs & framed Thanksgiving Menu chalkboard
    ctx.fillStyle = '#c88d3a';
    ctx.fillRect(0, 58, stage.length + 200, 4);
    for (let x = 200; x < stage.length - 160; x += 290) {
      if (Math.abs(x - 2940) < 165 || Math.abs(x - 1680) < 165 || Math.abs(x - 480) < 165) continue;
      this.drawCopperSkillet(ctx, x, 86, 15);
      this.drawCopperSkillet(ctx, x + 46, 89, 12);
      this.drawHangingHerbs(ctx, x + 115, 62);
    }
    for (const bx of [480, 1680, 2940]) this.drawMenuChalkboard(ctx, bx, 62);

    ctx.fillStyle = `rgba(255, 174, 72, ${0.045 + Math.sin(time * 3.8) * 0.015})`;
    ctx.fillRect(camX, 122, viewW, WORLD_HEIGHT - 200);
    ctx.restore();
  }

  drawMenuChalkboard(ctx, cx, topY) {
    ctx.save();
    const w = 236;
    const h = 42;
    const x0 = cx - w * 0.5;
    rrect(ctx, x0, topY, w, h, 5, '#202b24', '#c27b3c', 3.2);
    ctx.strokeStyle = '#3b1c0b';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(x0 - 2, topY - 2, w + 4, h + 4);
    ctx.textAlign = 'center';
    ctx.font = 'bold 10px Consolas, monospace';
    ctx.fillStyle = '#ffcf5c';
    ctx.fillText('THANKSGIVING MENU', cx, topY + 14);
    ctx.font = 'bold 10.5px Consolas, monospace';
    ctx.fillStyle = '#f8f2e2';
    ctx.fillText('1. ROAST TURKEY (450°F)  2. PIE', cx, topY + 31);
    ctx.restore();
  }

  drawCopperSkillet(ctx, x, y, r) {
    ctx.fillStyle = '#26140b';
    ctx.fillRect(x - 2.5, 58, 5, Math.max(4, y - r - 56));
    dot(ctx, x, 60, 3, '#ffcb77');
    dot(ctx, x + 3, y + 4, r + 1, 'rgba(0, 0, 0, 0.34)');
    const pg = rGrad(ctx, x - r * 0.3, y - r * 0.3, 2, x, y, r, [[0, '#ffdfa3'], [0.45, '#d97b36'], [1, '#7a3514']]);
    dot(ctx, x, y, r, pg, '#ffcf86', 2);
    dot(ctx, x, y, r * 0.72, null, 'rgba(72, 26, 8, 0.45)', 1.5);
  }

  drawHangingHerbs(ctx, x, y) {
    ctx.strokeStyle = '#d6a960';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, 58); ctx.lineTo(x, y + 18);
    ctx.stroke();
    oval(ctx, x - 6, y + 24, 5, 11, -0.35, '#587d39');
    oval(ctx, x + 6, y + 24, 5, 11, 0.35, '#587d39');
    dot(ctx, x, y + 18, 6, '#f2e6cf');
    oval(ctx, x, y + 32, 3.5, 8, 0.1, '#d63229');
  }

  drawGrassTuft(ctx, x, y) {
    ctx.strokeStyle = 'rgba(58, 86, 28, 0.62)';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.quadraticCurveTo(x - 5, y - 9, x - 8, y - 13);
    ctx.moveTo(x, y); ctx.quadraticCurveTo(x, y - 10, x + 1, y - 15);
    ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 5, y - 8, x + 8, y - 11);
    ctx.stroke();
  }

  drawMeadowFlower(ctx, x, y, color) {
    dot(ctx, x, y, 3.2, color);
    dot(ctx, x, y, 1.3, '#c45b16');
  }

  drawAutumnTree(ctx, x, y, r, canopyColor, highlightColor) {
    oval(ctx, x + 8, y + 30, r * 1.02, r * 0.44, 0, 'rgba(18, 22, 8, 0.28)');
    ctx.fillStyle = '#523018';
    ctx.fillRect(x - 8, y + r * 0.35, 16, 30);
    dot(ctx, x + 5, y + 11, r * 0.96, 'rgba(92, 24, 12, 0.62)');
    for (const [lx, ly, lr] of [
      [0, 0, r * 0.94], [-r * 0.56, 10, r * 0.64], [r * 0.56, 8, r * 0.64],
      [-r * 0.28, -r * 0.34, r * 0.56], [r * 0.28, -r * 0.26, r * 0.54],
    ]) {
      dot(ctx, x + lx, y + ly, lr, canopyColor);
    }
    ctx.globalAlpha = 0.45;
    dot(ctx, x - r * 0.24, y - r * 0.28, r * 0.44, highlightColor);
    dot(ctx, x + r * 0.14, y - r * 0.18, r * 0.32, highlightColor);
    ctx.globalAlpha = 1;
  }

  drawFenceStrip(ctx, x0, y, len) {
    ctx.fillStyle = 'rgba(20, 12, 5, 0.25)';
    ctx.fillRect(x0, y + 5, len + 120, 7);
    ctx.fillStyle = vGrad(ctx, y - 6, y + 5, [[0, '#9c6434'], [1, '#633818']]);
    ctx.fillRect(x0, y - 6, len + 120, 10);
    ctx.strokeStyle = '#3d200b';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x0, y - 6, len + 120, 10);

    for (let x = x0; x < len + 120; x += 84) {
      const pg = ctx.createLinearGradient(x, 0, x + 14, 0);
      pg.addColorStop(0, '#8f572b');
      pg.addColorStop(1, '#522c12');
      rrect(ctx, x, y - 17, 14, 29, 3, pg, '#341a09', 1.6);
      ctx.fillStyle = '#c4864b';
      ctx.fillRect(x + 2, y - 15, 10, 3);
    }
  }

  drawPumpkin(ctx, x, y, r) {
    ctx.save();
    oval(ctx, x + 2, y + r * 0.72, r * 1.15, r * 0.45, 0, 'rgba(0, 0, 0, 0.24)');
    const pg = rGrad(ctx, x - r * 0.3, y - r * 0.3, 2, x, y, r * 1.3, [
      [0, '#ffa93b'], [0.55, '#eb6b1c'], [1, '#a83d0d'],
    ]);
    oval(ctx, x, y, r * 1.16, r * 0.88, 0, pg, '#7d2c08', 1.6);
    oval(ctx, x, y, r * 0.56, r * 0.86, 0, null, 'rgba(132, 46, 10, 0.55)', 1.6);

    ctx.strokeStyle = '#4f7d28';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 2, y - r * 0.85);
    ctx.quadraticCurveTo(x + 11, y - r * 1.25, x + 15, y - r * 0.7);
    ctx.stroke();

    ctx.fillStyle = '#486e25';
    ctx.beginPath();
    ctx.moveTo(x - 3, y - r * 0.78); ctx.lineTo(x + 3, y - r * 0.78);
    ctx.lineTo(x + 5, y - r * 1.25); ctx.lineTo(x - 2, y - r * 1.2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawWorldProps(ctx, stage, hazards, turkey, time) {
    for (const g of stage.gravySpills) this.drawGravySpill(ctx, g, time);
    for (const ob of stage.obstacles) this.drawObstacle(ctx, ob);
    for (const spot of stage.hidingSpots) this.drawHidingSpot(ctx, spot, turkey, time);
    for (const oven of hazards.ovens) this.drawOven(ctx, oven, time);
    for (const p of hazards.pickups) { if (!p.collected) this.drawPickup(ctx, p, time); }
    this.drawEscapeGoal(ctx, stage, time);
  }

  drawAcornLures(ctx, lures, time) {
    for (const lure of lures) {
      ctx.save();
      if (!lure.landed) {
        ctx.strokeStyle = 'rgba(255, 224, 128, 0.55)';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(lure.startX, lure.startY);
        ctx.lineTo(lure.targetX, lure.targetY);
        ctx.stroke();
        ctx.setLineDash([]);
      } else {
        const pulseBase = (lure.ringAge * 0.95) % 1;
        for (let r = 0; r < 3; r++) {
          const frac = (pulseBase + r * 0.33) % 1;
          const rad = 24 + frac * (lure.noiseRadius * 0.72);
          const alpha = Math.max(0.08, (1 - frac) * 0.72);
          ctx.setLineDash(r === 2 ? [9, 6] : []);
          oval(ctx, lure.x, lure.y, rad, rad * 0.62, 0, null, `rgba(255, 216, 88, ${alpha.toFixed(3)})`, 3 - frac * 1.4);
        }
        ctx.setLineDash([]);
      }

      const ay = lure.y - (lure.z || 0);
      oval(ctx, lure.x, lure.y + 8, 12, 5, 0, 'rgba(20, 10, 4, 0.32)');
      ctx.translate(lure.x, ay);
      ctx.rotate(lure.landed ? 0.25 : time * 10);
      const ag = rGrad(ctx, -3, 0, 2, 0, 2, 13, [[0, '#f2aa4c'], [0.6, '#a85a1c'], [1, '#5e2c0b']]);
      oval(ctx, 0, 3, 9.5, 11.5, 0, ag, '#2d1205', 2);

      ctx.fillStyle = '#633414';
      ctx.strokeStyle = '#2d1205';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, -6, 11.5, 5.5, 0, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#3d1d08';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(0, -11); ctx.lineTo(2, -16);
      ctx.stroke();
      ctx.restore();

      if (lure.landed && lure.ringAge < 2.6) {
        this.drawPillTag(ctx, lure.x, lure.y - 26, '*CLACK!* DECOY', '#ffbe3d', '#241205');
      }
    }
  }

  drawGravySpill(ctx, g, time) {
    ctx.save();
    ctx.translate(g.x, g.y);
    const path = new Path2D();
    path.moveTo(-g.rx * 0.92, -g.ry * 0.1);
    path.bezierCurveTo(-g.rx * 1.05, -g.ry * 0.95, -g.rx * 0.2, -g.ry * 1.12, g.rx * 0.25, -g.ry * 0.88);
    path.bezierCurveTo(g.rx * 0.88, -g.ry * 1.02, g.rx * 1.12, -g.ry * 0.15, g.rx * 0.92, g.ry * 0.45);
    path.bezierCurveTo(g.rx * 0.72, g.ry * 1.08, -g.rx * 0.15, g.ry * 1.05, -g.rx * 0.62, g.ry * 0.82);
    path.bezierCurveTo(-g.rx * 1.02, g.ry * 0.62, -g.rx * 0.98, g.ry * 0.2, -g.rx * 0.92, -g.ry * 0.1);
    path.closePath();

    ctx.fillStyle = rGrad(ctx, -g.rx * 0.22, -g.ry * 0.25, 4, 0, 0, g.rx * 1.1, [
      [0, 'rgba(138, 76, 32, 0.94)'], [0.6, 'rgba(92, 46, 17, 0.92)'], [1, 'rgba(58, 26, 9, 0.90)'],
    ]);
    ctx.fill(path);
    ctx.strokeStyle = 'rgba(222, 152, 74, 0.78)';
    ctx.lineWidth = 2.6;
    ctx.stroke(path);

    oval(ctx, -g.rx * 0.34, -g.ry * 0.34, g.rx * 0.24, g.ry * 0.18, -0.22, 'rgba(255, 224, 168, 0.42)');
    oval(ctx, g.rx * 0.32, g.ry * 0.24, g.rx * 0.12, g.ry * 0.1, 0.2, 'rgba(255, 224, 168, 0.42)');
    dot(ctx, g.rx * 0.16, -g.ry * 0.14, 3.5 + Math.sin(time * 5 + g.x) * 1.5, null, 'rgba(255, 222, 158, 0.65)', 1.4);
    dot(ctx, -g.rx * 0.15, g.ry * 0.26, 2.6 + Math.cos(time * 6 + g.y) * 1.2, null, 'rgba(255, 222, 158, 0.65)', 1.4);

    ctx.strokeStyle = 'rgba(255, 240, 212, 0.36)';
    ctx.lineWidth = 1.6;
    for (const s of [-1, 1]) {
      const sy = (time * 18 + s * 7) % 14;
      ctx.beginPath();
      ctx.moveTo(s * 16, -4 - sy);
      ctx.quadraticCurveTo(s * 16 + Math.sin(time * 4 + s) * 5, -12 - sy, s * 16, -20 - sy);
      ctx.stroke();
    }

    ctx.font = 'bold 9.5px Consolas, monospace';
    ctx.fillStyle = 'rgba(255, 232, 186, 0.88)';
    ctx.textAlign = 'center';
    ctx.fillText('GRAVY SLOW', 0, 5);
    ctx.restore();
  }

  drawObstacle(ctx, ob) {
    ctx.save();
    const x0 = ob.x - ob.w * 0.5;
    const y0 = ob.y - ob.h * 0.5;
    rrect(ctx, x0 + 6, y0 + 10, ob.w, ob.h, 7, 'rgba(20, 10, 4, 0.34)');

    if (ob.kind === 'counter') {
      rrect(ctx, x0, y0, ob.w, ob.h, 6, '#4c2612');
      rrect(ctx, x0 + 4, y0 + 4, ob.w - 8, ob.h - 12, 4, vGrad(ctx, y0, y0 + ob.h - 10, [[0, '#e8bc7e'], [1, '#c99352']]));
      ctx.strokeStyle = 'rgba(118, 66, 26, 0.25)';
      ctx.lineWidth = 1;
      for (let bx = x0 + 16; bx < x0 + ob.w - 10; bx += 14) {
        ctx.beginPath(); ctx.moveTo(bx, y0 + 5); ctx.lineTo(bx, y0 + ob.h - 9); ctx.stroke();
      }
      // Checkered dish towel
      ctx.fillStyle = '#fff5e4';
      ctx.fillRect(x0 + 12, y0 + ob.h - 12, 22, 13);
      ctx.fillStyle = '#c83428';
      ctx.fillRect(x0 + 12, y0 + ob.h - 12, 11, 6);
      ctx.fillRect(x0 + 23, y0 + ob.h - 6, 11, 7);

      // Thanksgiving Pumpkin Pie with fluted crust & cream rosette
      dot(ctx, ob.x - 24, ob.y - 4, 15, '#d99a4a', '#8c5218', 1.6);
      dot(ctx, ob.x - 24, ob.y - 4, 11.5, '#d45a1e');
      dot(ctx, ob.x - 24, ob.y - 4, 4, '#fff9eb');

      // Wooden chopping board with sliced carrots & fresh sage
      rrect(ctx, ob.x + 8, ob.y - 16, 46, 24, 4, '#9c622d', '#5c3211', 1.4);
      dot(ctx, ob.x + 20, ob.y - 4, 4.5, '#f2781d');
      dot(ctx, ob.x + 30, ob.y - 7, 4, '#f2781d');
      oval(ctx, ob.x + 42, ob.y - 4, 6, 3.5, -0.4, '#4e9133');
      oval(ctx, ob.x + 44, ob.y - 9, 5, 3, 0.5, '#4e9133');
      rrect(ctx, x0, y0, ob.w, ob.h, 6, null, '#2d1407', 2.6);
    } else if (ob.kind === 'cornrow') {
      const cg = vGrad(ctx, y0, y0 + ob.h, [[0, '#c89b32'], [0.55, '#8c691d'], [1, '#584110']]);
      rrect(ctx, x0, y0, ob.w, ob.h, 8, cg, '#3f2e0a', 2.6);
      for (let py = y0 + 18; py < y0 + ob.h - 10; py += 26) {
        for (let px = x0 + 16; px < x0 + ob.w - 10; px += 28) {
          oval(ctx, px - 5, py + 3, 8, 4, -0.4, '#4f7a24');
          oval(ctx, px + 3, py - 1, 7.5, 4.5, 0.35, '#f0c446', '#7d5410', 1.2);
        }
      }
      this.drawPumpkin(ctx, x0 + ob.w - 14, y0 + ob.h - 12, 11);
    } else {
      const wg = vGrad(ctx, y0, y0 + ob.h, [
        [0, ob.kind === 'pumpkin-cart' ? '#a65424' : '#945b2c'],
        [1, ob.kind === 'pumpkin-cart' ? '#6b3011' : '#5e3415'],
      ]);
      rrect(ctx, x0, y0, ob.w, ob.h, 5, wg);
      ctx.strokeStyle = 'rgba(42, 18, 6, 0.45)';
      ctx.lineWidth = 1.6;
      if (ob.w >= ob.h) {
        for (let py = y0 + 12; py < y0 + ob.h - 4; py += 12) {
          ctx.beginPath(); ctx.moveTo(x0 + 2, py); ctx.lineTo(x0 + ob.w - 2, py); ctx.stroke();
        }
      } else {
        for (let px = x0 + 14; px < x0 + ob.w - 4; px += 14) {
          ctx.beginPath(); ctx.moveTo(px, y0 + 2); ctx.lineTo(px, y0 + ob.h - 2); ctx.stroke();
        }
      }
      ctx.strokeStyle = 'rgba(255, 206, 134, 0.28)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x0 + 3, y0 + 3); ctx.lineTo(x0 + ob.w - 3, y0 + 3); ctx.stroke();
      rrect(ctx, x0, y0, ob.w, ob.h, 5, null, '#331908', 2.6);

      if (ob.kind === 'pumpkin-cart') {
        this.drawPumpkin(ctx, ob.x - 26, ob.y - 2, 14);
        this.drawPumpkin(ctx, ob.x + 19, ob.y, 15);
      } else if (ob.kind === 'wagon') {
        ctx.strokeStyle = '#ffcb52';
        ctx.lineWidth = 2;
        for (let i = -3; i <= 3; i++) {
          ctx.beginPath();
          ctx.moveTo(ob.x + i * 16 - 5, ob.y - 4);
          ctx.lineTo(ob.x + i * 16 + 7, ob.y + 5);
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  drawHidingSpot(ctx, spot, turkey, time) {
    const isOccupied = turkey.hiddenIn === spot;
    const isNear = turkey.nearHideSpot === spot;
    ctx.save();
    oval(ctx, spot.x + 6, spot.y + 18, spot.r * 1.08, spot.r * 0.62, 0, 'rgba(18, 10, 4, 0.34)');

    if (spot.kind === 'haystack') {
      const hg = rGrad(ctx, spot.x - 10, spot.y - 12, 4, spot.x, spot.y, spot.r, [
        [0, '#ffe47a'], [0.55, '#e8a62e'], [1, '#a86414'],
      ]);
      dot(ctx, spot.x, spot.y, spot.r, hg, '#6e3f0b', 2.6);
      dot(ctx, spot.x - 5, spot.y - 7, spot.r * 0.62, '#ffd55e');
      ctx.setLineDash([7, 4]);
      dot(ctx, spot.x, spot.y, spot.r * 0.78, null, '#7d4916', 3);
      ctx.setLineDash([]);

      ctx.strokeStyle = '#c47d19';
      ctx.lineWidth = 2;
      for (let a = 0; a < 14; a++) {
        const ang = (a / 14) * TAU + (isOccupied ? Math.sin(time * 12 + a) * 0.04 : 0);
        const r0 = spot.r - 10;
        const r1 = spot.r + 7 + (a % 2) * 3;
        ctx.beginPath();
        ctx.moveTo(spot.x + Math.cos(ang) * r0, spot.y + Math.sin(ang) * r0);
        ctx.lineTo(spot.x + Math.cos(ang + 0.1) * r1, spot.y + Math.sin(ang + 0.1) * r1);
        ctx.stroke();
      }
    } else if (spot.kind === 'barrel') {
      const bg = rGrad(ctx, spot.x - 10, spot.y - 10, 4, spot.x, spot.y, spot.r * 0.9, [
        [0, '#b56e35'], [0.65, '#7c451c'], [1, '#4a250c'],
      ]);
      dot(ctx, spot.x, spot.y, spot.r * 0.88, bg);
      ctx.strokeStyle = 'rgba(42, 18, 6, 0.45)';
      ctx.lineWidth = 1.6;
      for (let dx = -16; dx <= 16; dx += 11) {
        ctx.beginPath(); ctx.moveTo(spot.x + dx, spot.y - 26); ctx.lineTo(spot.x + dx, spot.y + 26); ctx.stroke();
      }
      dot(ctx, spot.x, spot.y, spot.r * 0.88, null, '#333942', 5);
    } else {
      const s = 35;
      const cg = ctx.createLinearGradient(spot.x - s, spot.y - s, spot.x + s, spot.y + s);
      cg.addColorStop(0, '#c78542');
      cg.addColorStop(1, '#854d1d');
      rrect(ctx, spot.x - s, spot.y - s, s * 2, s * 2, 5, cg);

      ctx.strokeStyle = 'rgba(62, 31, 10, 0.48)';
      ctx.lineWidth = 1.8;
      for (const dy of [-14, 0, 14]) {
        ctx.beginPath(); ctx.moveTo(spot.x - s + 8, spot.y + dy); ctx.lineTo(spot.x + s - 8, spot.y + dy); ctx.stroke();
      }
      ctx.strokeStyle = '#a6662c';
      ctx.lineWidth = 9;
      ctx.beginPath(); ctx.moveTo(spot.x - s + 8, spot.y - s + 8); ctx.lineTo(spot.x + s - 8, spot.y + s - 8); ctx.stroke();
      ctx.strokeStyle = '#5c3111';
      ctx.lineWidth = 7;
      ctx.strokeRect(spot.x - s + 3.5, spot.y - s + 3.5, s * 2 - 7, s * 2 - 7);
      rrect(ctx, spot.x - s, spot.y - s, s * 2, s * 2, 5, null, '#2e1607', 2.5);
      for (const cx of [-s + 6, s - 6]) {
        for (const cy of [-s + 6, s - 6]) dot(ctx, spot.x + cx, spot.y + cy, 2.4, '#292d33');
      }
    }

    if (isOccupied) {
      oval(ctx, spot.x, spot.y - 1, 21, 10, 0, 'rgba(20, 10, 4, 0.92)');
      const glance = Math.sin(time * 3.5) * 1.6;
      dot(ctx, spot.x - 7.5, spot.y - 2, 5.8, '#ffffff');
      dot(ctx, spot.x + 7.5, spot.y - 2, 5.8, '#ffffff');
      dot(ctx, spot.x - 6 + glance, spot.y - 2, 2.6, '#140c08');
      dot(ctx, spot.x + 9 + glance, spot.y - 2, 2.6, '#140c08');
      dot(ctx, spot.x - 8, spot.y - 4, 1.3, '#ffffff');
      dot(ctx, spot.x + 7, spot.y - 4, 1.3, '#ffffff');
      ctx.fillStyle = '#ffd43b';
      ctx.beginPath();
      ctx.moveTo(spot.x - 4, spot.y + 4); ctx.lineTo(spot.x + 4, spot.y + 4); ctx.lineTo(spot.x, spot.y + 10);
      ctx.closePath();
      ctx.fill();
      this.drawPillTag(ctx, spot.x, spot.y - spot.r - 14, 'HIDDEN! [E]', '#47c974', '#062111');
    } else if (isNear) {
      this.drawPillTag(ctx, spot.x, spot.y - spot.r - 14, '[E] HIDE', '#ffbe3d', '#241307');
    }
    ctx.restore();
  }

  drawOven(ctx, oven, time) {
    const dir = oven.dir === 'down' ? 1 : -1;
    ctx.save();
    const bx = oven.x - 54;
    const by = oven.y - 38;
    const hot = oven.blastState !== 'idle';

    rrect(ctx, bx + 4, by + 6, 108, 76, 10, 'rgba(0, 0, 0, 0.38)');
    rrect(ctx, bx, by, 108, 76, 9, vGrad(ctx, by, by + 76, [[0, '#444b57'], [0.5, '#2b3038'], [1, '#1b1e24']]), '#6c7687', 2.6);
    for (const rx of [bx + 7, bx + 101]) {
      for (const ry of [by + 7, by + 69]) dot(ctx, rx, ry, 2.2, '#7d8899');
    }

    const fx = bx + 15;
    const fy = by + 16;
    const fw = 78;
    const fh = 38;
    const stops = oven.blastState === 'fire'
      ? [[0, '#fff3a8'], [0.45, '#ff801f'], [1, '#c92a14']]
      : oven.blastState === 'warn'
        ? [[0, '#ffb444'], [1, '#9e260e']]
        : [[0, '#592112'], [1, '#2c1008']];
    rrect(ctx, fx, fy, fw, fh, 5, vGrad(ctx, fy, fy + fh, stops));

    ctx.strokeStyle = '#181a1f';
    ctx.lineWidth = 3.2;
    for (let gx = fx + 13; gx < fx + fw - 4; gx += 13) {
      ctx.beginPath(); ctx.moveTo(gx, fy); ctx.lineTo(gx, fy + fh); ctx.stroke();
    }
    rrect(ctx, fx, fy, fw, fh, 5, null, '#5c6573', 2);
    rrect(ctx, bx + 24, oven.dir === 'down' ? by + 60 : by + 8, 60, 6, 3, '#e8b654', '#734b12', 1.2);

    // Enameled thermometer plaque seated cleanly on oven brow (ZERO HUD / footer overlap)
    const plaqueY = oven.dir === 'down' ? by - 6 : by + 64;
    rrect(ctx, bx + 2, plaqueY, 104, 21, 5, hot ? '#d92e26' : '#2a303b', '#ffcb57', 1.6);
    ctx.fillStyle = '#fff8e3';
    ctx.font = 'bold 10px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(oven.label, oven.x, plaqueY + 14);

    // Danger Telegraph or Roaring Organic Multi-Layer Flame Jet
    const mouthY = oven.y + dir * 38;
    if (oven.blastState === 'warn') {
      const pulse = 0.24 + Math.sin(time * 24) * 0.14;
      ctx.fillStyle = vGrad(ctx, mouthY, mouthY + dir * 210, [[0, `rgba(255, 130, 32, ${pulse + 0.14})`], [1, 'rgba(255, 70, 20, 0.04)']]);
      ctx.fillRect(oven.x - 46, dir > 0 ? mouthY : mouthY - 210, 92, 210);
      this.drawPillTag(ctx, oven.x, mouthY + dir * 56, 'HEAT BLAST!', '#ffbe3d', '#291105');
    } else if (oven.blastState === 'fire') {
      const len = 218 + Math.sin(time * 28 + oven.x) * 14;
      const sway = Math.sin(time * 19 + oven.x) * 9;

      ctx.fillStyle = vGrad(ctx, mouthY, mouthY + dir * (len + 26), [
        [0, 'rgba(255, 165, 36, 0.78)'], [0.55, 'rgba(236, 58, 22, 0.56)'], [1, 'rgba(210, 26, 12, 0)'],
      ]);
      ctx.beginPath();
      ctx.moveTo(oven.x - 42, mouthY);
      ctx.bezierCurveTo(oven.x - 66, mouthY + dir * len * 0.4, oven.x - 56 + sway, mouthY + dir * len * 0.84, oven.x + sway * 0.6, mouthY + dir * (len + 26));
      ctx.bezierCurveTo(oven.x + 56 + sway, mouthY + dir * len * 0.84, oven.x + 66, mouthY + dir * len * 0.4, oven.x + 42, mouthY);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = vGrad(ctx, mouthY, mouthY + dir * len, [
        [0, 'rgba(255, 244, 152, 0.96)'], [0.45, 'rgba(255, 134, 24, 0.92)'],
        [0.88, 'rgba(226, 46, 20, 0.68)'], [1, 'rgba(226, 46, 20, 0)'],
      ]);
      ctx.beginPath();
      ctx.moveTo(oven.x - 34, mouthY);
      ctx.quadraticCurveTo(oven.x - 48, mouthY + dir * len * 0.38, oven.x - 30 + sway * 0.5, mouthY + dir * len * 0.68);
      ctx.quadraticCurveTo(oven.x - 16, mouthY + dir * len * 0.58, oven.x + sway * 0.7, mouthY + dir * (len + 6));
      ctx.quadraticCurveTo(oven.x + 16, mouthY + dir * len * 0.58, oven.x + 30 + sway * 0.5, mouthY + dir * len * 0.68);
      ctx.quadraticCurveTo(oven.x + 48, mouthY + dir * len * 0.38, oven.x + 34, mouthY);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 252, 212, 0.9)';
      ctx.beginPath();
      ctx.moveTo(oven.x - 17, mouthY);
      ctx.quadraticCurveTo(oven.x - 24, mouthY + dir * len * 0.34, oven.x + sway * 0.35, mouthY + dir * len * 0.64);
      ctx.quadraticCurveTo(oven.x + 24, mouthY + dir * len * 0.34, oven.x + 17, mouthY);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  drawPickup(ctx, p, time) {
    const bob = Math.sin(time * 4.5 + p.x * 0.03) * 4;
    ctx.save();
    oval(ctx, p.x, p.y + 18, 12, 5, 0, 'rgba(0, 0, 0, 0.22)');
    ctx.translate(p.x, p.y + bob);

    if (p.kind === 'corn') {
      oval(ctx, -7, 5, 10, 14, -0.45, '#3f7d29', '#234a16', 1.6);
      oval(ctx, 7, 5, 10, 14, 0.45, '#3f7d29', '#234a16', 1.6);
      const cg = rGrad(ctx, -3, -6, 2, 0, -2, 16, [[0, '#fff29e'], [0.55, '#ffd036'], [1, '#cc8414']]);
      oval(ctx, 0, -2, 9.5, 16, 0, cg, '#8c550b', 1.8);
      for (let ky = -10; ky <= 6; ky += 5) {
        for (let kx = -4; kx <= 4; kx += 4) dot(ctx, kx, ky, 1.1, 'rgba(168, 98, 12, 0.42)');
      }
    } else {
      ctx.shadowColor = '#ff385c';
      ctx.shadowBlur = 14;
      for (const [cx, cy, cr] of [[-6.5, 2.5, 8], [6.5, 2.5, 8], [0, -7, 8.6]]) {
        const rg = rGrad(ctx, cx - 2.5, cy - 2.5, 1, cx, cy, cr, [[0, '#ff8aa0'], [0.45, '#e02046'], [1, '#820e25']]);
        dot(ctx, cx, cy, cr, rg);
      }
      ctx.shadowBlur = 0;
      dot(ctx, -2.5, -9.5, 2.3, '#ffe5eb');
      dot(ctx, -8.5, 0, 1.9, '#ffe5eb');
      dot(ctx, 4.5, 0, 1.9, '#ffe5eb');
      oval(ctx, 4, -15, 6, 3, -0.4, '#4e9632');
    }
    ctx.restore();
  }

  drawEscapeGoal(ctx, stage, time) {
    const gx = stage.length - 36;
    const gy = WORLD_HEIGHT * 0.52;
    ctx.save();

    const glow = ctx.createLinearGradient(gx + 36, gy, gx - 270, gy);
    glow.addColorStop(0, 'rgba(136, 255, 198, 0.58)');
    glow.addColorStop(0.42, 'rgba(116, 218, 255, 0.22)');
    glow.addColorStop(1, 'rgba(116, 218, 255, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.moveTo(gx - 8, gy - 96);
    ctx.lineTo(gx - 270, gy - 165);
    ctx.lineTo(gx - 270, gy + 165);
    ctx.lineTo(gx - 8, gy + 96);
    ctx.closePath();
    ctx.fill();

    const skyG = vGrad(ctx, gy - 100, gy + 100, [[0, '#071a2b'], [0.65, '#11374d'], [1, '#194a3f']]);
    rrect(ctx, gx - 12, gy - 100, 58, 200, 6, skyG);

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(gx - 10, gy - 98, 54, 196, 4);
    ctx.clip();
    for (const [sx, sy, sr] of [[2, -78, 1.8], [26, -84, 1.4], [-2, -52, 1.5], [14, -44, 1.2]]) {
      dot(ctx, gx + sx, gy + sy, sr, '#fff5cc');
    }
    const moonH = rGrad(ctx, gx + 22, gy - 62, 4, gx + 22, gy - 62, 28, [
      [0, 'rgba(255, 244, 178, 0.95)'], [0.45, 'rgba(255, 232, 148, 0.32)'], [1, 'rgba(255, 232, 148, 0)'],
    ]);
    dot(ctx, gx + 22, gy - 62, 28, moonH);
    dot(ctx, gx + 22, gy - 62, 11.5, '#fff3b5');

    ctx.fillStyle = '#134436'; this.drawPineTree(ctx, gx + 2, gy + 45, 22, 74);
    ctx.fillStyle = '#1d6647'; this.drawPineTree(ctx, gx + 22, gy + 64, 26, 86);
    ctx.fillStyle = '#0e362b'; this.drawPineTree(ctx, gx + 6, gy + 98, 30, 70);

    ctx.fillStyle = '#fff3df';
    ctx.fillRect(gx - 10, gy - 98, 54, 16);
    ctx.fillStyle = '#c83a2b';
    for (let cx = gx - 10; cx < gx + 44; cx += 12) {
      ctx.fillRect(cx, gy - 98, 6, 8);
      ctx.fillRect(cx + 6, gy - 90, 6, 8);
    }
    ctx.restore();

    rrect(ctx, gx - 12, gy - 100, 58, 200, 6, null, '#6cf2a1', 4.5);
    this.drawPillTag(ctx, gx - 54 + Math.sin(time * 5) * 5, gy - 118, `${stage.exitLabel} >>`, '#52e087', '#052212');
    ctx.restore();
  }

  drawPineTree(ctx, x, baseY, halfW, h) {
    for (let tier = 0; tier < 3; tier++) {
      const ty = baseY - tier * (h * 0.27);
      const tw = halfW * (1 - tier * 0.22);
      ctx.beginPath();
      ctx.moveTo(x, ty - h * 0.44);
      ctx.lineTo(x - tw, ty);
      ctx.lineTo(x + tw, ty);
      ctx.closePath();
      ctx.fill();
    }
  }

  drawFallingLeaves(ctx) {
    ctx.save();
    for (const leaf of this.leaves) {
      ctx.save();
      ctx.translate(leaf.x, leaf.y);
      ctx.rotate(leaf.rot);
      ctx.fillStyle = leaf.color;
      ctx.globalAlpha = 0.78;
      ctx.beginPath();
      ctx.moveTo(0, -leaf.size);
      ctx.quadraticCurveTo(leaf.size * 0.85, -leaf.size * 0.3, leaf.size * 0.65, leaf.size * 0.45);
      ctx.lineTo(0, leaf.size * 0.85);
      ctx.lineTo(-leaf.size * 0.65, leaf.size * 0.45);
      ctx.quadraticCurveTo(-leaf.size * 0.85, -leaf.size * 0.3, 0, -leaf.size);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  drawFlockAndCages(ctx, flock, turkey, time) {
    if (!flock) return;
    ctx.save();
    for (const c of flock.cages) {
      if (!c.freed) {
        // Wooden barnyard turkey coop cage with captive chick peeking out
        const near = Math.hypot(turkey.x - c.x, turkey.y - c.y) <= 82;
        oval(ctx, c.x, c.y + 22, 29, 10, 0, 'rgba(0,0,0,0.3)');
        rrect(ctx, c.x - 24, c.y - 22, 48, 42, 6, '#6e421e', '#2d1608', 2.2);
        // Captive little chick inside
        const bob = Math.sin(time * 6 + c.id) * 2;
        dot(ctx, c.x, c.y + 2 + bob, 11, '#b55622', '#2b1206', 1.6);
        dot(ctx, c.x - 4, c.y - 1 + bob, 3, '#fff');
        dot(ctx, c.x + 4, c.y - 1 + bob, 3, '#fff');
        dot(ctx, c.x - 3.5, c.y - 1 + bob, 1.4, '#140c08');
        dot(ctx, c.x + 4.5, c.y - 1 + bob, 1.4, '#140c08');
        ctx.fillStyle = '#ffbe3d';
        ctx.beginPath(); ctx.moveTo(c.x - 3, c.y + 3 + bob); ctx.lineTo(c.x + 3, c.y + 3 + bob); ctx.lineTo(c.x, c.y + 7 + bob); ctx.closePath(); ctx.fill();
        // Vertical wooden slats + brass padlock
        ctx.strokeStyle = '#c48a46'; ctx.lineWidth = 3;
        for (let bx = c.x - 16; bx <= c.x + 16; bx += 8) {
          ctx.beginPath(); ctx.moveTo(bx, c.y - 20); ctx.lineTo(bx, c.y + 18); ctx.stroke();
        }
        rrect(ctx, c.x + 12, c.y - 2, 10, 11, 2.5, '#ffbe3d', '#4d2b06', 1.4);
        this.drawPillTag(ctx, c.x, c.y - 34, near ? `[E] FREE ${c.name.toUpperCase()}!` : `CAGED ${c.name.toUpperCase()} [E]`, near ? '#52e087' : '#ffbe3d', '#1c1006');
      } else {
        // Rescued miniature turkey pal flapping in V-formation behind Barnaby!
        const hop = Math.abs(Math.sin(c.hopPhase + time * 4)) * 9;
        const fy = c.py - hop;
        oval(ctx, c.px, c.py + 15, 14, 5.5, 0, 'rgba(0,0,0,0.26)');
        for (let i = -2; i <= 2; i++) {
          oval(ctx, c.px - 11, fy - 2 + i * 3.1, 10, 4, i * 0.28 - 0.15, i % 2 === 0 ? '#e67824' : '#ffbe3d', '#3a1608', 1.3);
        }
        dot(ctx, c.px, fy, 13, '#a8471c', '#2b1006', 2);
        dot(ctx, c.px + 9, fy - 8, 7.6, '#c45522', '#2b1006', 1.8);
        dot(ctx, c.px + 11.5, fy - 9, 2.8, '#fff');
        dot(ctx, c.px + 12.2, fy - 9, 1.4, '#120a06');
        ctx.fillStyle = '#ffd036';
        ctx.beginPath(); ctx.moveTo(c.px + 15, fy - 8); ctx.lineTo(c.px + 22, fy - 5.5); ctx.lineTo(c.px + 15, fy - 3); ctx.closePath(); ctx.fill();
        dot(ctx, c.px + 14.5, fy - 2, 2.6, '#e03131');
      }
    }
    ctx.restore();
  }

  drawWindScent(ctx, windScent, camX, viewW, viewH, time) {
    if (!windScent) return;
    ctx.save();
    // Subtle translucent autumn wind ribbons drifting across the scene
    ctx.strokeStyle = 'rgba(255, 246, 214, 0.24)';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    const dir = windScent.windX;
    for (let i = 0; i < 6; i++) {
      const rx = ((i * 255 + time * dir * (95 + i * 14) - camX * 0.6) % (viewW + 180) + (viewW + 180)) % (viewW + 180) - 90;
      const ry = 175 + ((i * 93) % (viewH - 290));
      const len = 58 + (i % 3) * 24;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.quadraticCurveTo(rx + dir * len * 0.5, ry - 9, rx + dir * len, ry + 2);
      ctx.stroke();
    }
    ctx.restore();

    // World-space scent wisps drifting downwind of Barnaby
    ctx.save();
    ctx.translate(-camX, 0);
    for (const p of windScent.scentPuffs) {
      const alpha = Math.max(0, 1 - p.age / p.maxAge) * 0.28;
      ctx.strokeStyle = `rgba(255, 224, 150, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0.2, Math.PI * 1.45);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawPillTag(ctx, x, y, text, bg, fg) {
    ctx.save();
    ctx.font = 'bold 12px Consolas, monospace';
    const w = ctx.measureText(text).width + 20;
    ctx.shadowColor = 'rgba(0, 0, 0, 0.4)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 3;
    rrect(ctx, x - w * 0.5, y - 12, w, 24, 12, bg);
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.fillText(text, x, y + 4);
    ctx.restore();
  }
}
