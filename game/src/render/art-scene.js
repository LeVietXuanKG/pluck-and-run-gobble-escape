// Hand-illustrated 2.5D storybook autumn renderer: sunlit barnyard meadow, warm timber barn,
// Tuscan farmhouse Thanksgiving kitchen, vintage cast-iron 450F ovens, woven haystacks,
// butcher-block counters with pumpkin pies, bubbling gravy spills, moonlit Freedom Window, and maple leaves.

import { WORLD_HEIGHT } from '../levels/stages.js';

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
    } else if (stage.theme === 'barn') {
      this.drawBarnBackdrop(ctx, stage, camX, viewW, viewH);
    } else {
      this.drawKitchenBackdrop(ctx, stage, camX, viewW, viewH, time);
    }
  }

  drawFarmyardBackdrop(ctx, stage, camX, viewW, viewH) {
    // Sunlit New England autumn pasture gradient
    const bg = ctx.createLinearGradient(0, 0, 0, viewH);
    bg.addColorStop(0, '#4f6b2c');
    bg.addColorStop(0.22, '#6f8435');
    bg.addColorStop(0.5, '#8c8a3c');
    bg.addColorStop(0.8, '#667a31');
    bg.addColorStop(1, '#445924');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, viewW, viewH);

    ctx.save();
    ctx.translate(-camX, 0);

    // Subtle sunlit clover & mossy meadow dapples
    const startBand = Math.max(0, Math.floor(camX / 140) * 140 - 140);
    const endBand = Math.min(stage.length + 200, camX + viewW + 220);
    for (let x = startBand; x < endBand; x += 140) {
      const idx = Math.floor(x / 140);
      const gy1 = 175 + ((idx * 53) % 80);
      const gy2 = 520 + ((idx * 37) % 85);
      ctx.fillStyle = 'rgba(176, 194, 78, 0.16)';
      ctx.beginPath();
      ctx.ellipse(x + 30, gy1, 56, 22, 0.1, 0, Math.PI * 2);
      ctx.ellipse(x + 80, gy2, 62, 24, -0.1, 0, Math.PI * 2);
      ctx.fill();
    }

    // Winding warm packed-earth barnyard wagon lane
    const pathGrad = ctx.createLinearGradient(0, 250, 0, 500);
    pathGrad.addColorStop(0, '#c89e64');
    pathGrad.addColorStop(0.5, '#d6b076');
    pathGrad.addColorStop(1, '#b88b50');
    ctx.fillStyle = pathGrad;
    ctx.beginPath();
    ctx.moveTo(0, 286);
    for (let x = 0; x <= stage.length + 200; x += 100) {
      ctx.lineTo(x, 282 + Math.sin(x * 0.0035) * 42);
    }
    for (let x = stage.length + 200; x >= 0; x -= 100) {
      ctx.lineTo(x, 466 + Math.sin(x * 0.0035) * 42);
    }
    ctx.closePath();
    ctx.fill();

    // Soft feathered earthen verge
    ctx.strokeStyle = 'rgba(130, 92, 46, 0.52)';
    ctx.lineWidth = 8;
    ctx.stroke();

    // Twin wagon-wheel ruts along the dirt road
    ctx.strokeStyle = 'rgba(138, 96, 48, 0.28)';
    ctx.lineWidth = 10;
    for (const offset of [332, 418]) {
      ctx.beginPath();
      for (let x = 0; x <= stage.length + 200; x += 80) {
        const py = offset + Math.sin(x * 0.0035) * 42;
        if (x === 0) ctx.moveTo(x, py);
        else ctx.lineTo(x, py);
      }
      ctx.stroke();
    }

    // Scattered road pebbles, meadow grass tufts & autumn clover blossoms
    for (let x = startBand; x < endBand; x += 68) {
      const h = (x * 13 + 7) % 100;
      const roadMid = 374 + Math.sin(x * 0.0035) * 42;
      // Road pebbles
      ctx.fillStyle = h % 2 === 0 ? 'rgba(116, 82, 42, 0.36)' : 'rgba(244, 224, 180, 0.32)';
      ctx.beginPath();
      ctx.ellipse(x + (h % 35), roadMid - 55 + (h % 110), 4.5, 2.6, 0.3, 0, Math.PI * 2);
      ctx.fill();

      // Grass blades & tiny harvest daisies on upper & lower verges
      this.drawGrassTuft(ctx, x + 12, 166 + (h % 82));
      this.drawGrassTuft(ctx, x + 38, 514 + (h % 92));
      if (h % 3 === 0) {
        this.drawMeadowFlower(ctx, x + 24, 182 + (h % 72), h % 2 === 0 ? '#ffd85c' : '#fff6dc');
      }
      if (h % 4 === 1) {
        this.drawMeadowFlower(ctx, x + 18, 535 + (h % 74), '#ffb84d');
      }
    }

    // Lush layered autumn maple canopies along top & bottom edges
    for (let x = 60; x < stage.length + 120; x += 165) {
      this.drawAutumnTree(ctx, x, 66, 56, x % 330 === 0 ? '#cf4320' : '#e68622', x % 330 === 0 ? '#ff9f38' : '#ffd14d');
      this.drawAutumnTree(ctx, x + 78, WORLD_HEIGHT - 30, 50, x % 330 === 0 ? '#e89b24' : '#bf311f', '#ffd85c');
    }

    // Weathered split-rail fences with post caps & wood grain
    this.drawFenceStrip(ctx, 0, 122, stage.length);
    this.drawFenceStrip(ctx, 0, WORLD_HEIGHT - 78, stage.length);

    // Ribbed heirloom pumpkin patches along margins with curly green vines
    for (let x = 180; x < stage.length - 180; x += 255) {
      this.drawPumpkin(ctx, x, 149, 17);
      this.drawPumpkin(ctx, x + 29, 157, 13);
      this.drawPumpkin(ctx, x + 115, WORLD_HEIGHT - 97, 18);
      this.drawPumpkin(ctx, x + 143, WORLD_HEIGHT - 91, 12);
    }

    ctx.restore();
  }

  drawBarnBackdrop(ctx, stage, camX, viewW, viewH) {
    ctx.fillStyle = '#5e381d';
    ctx.fillRect(0, 0, viewW, viewH);

    ctx.save();
    ctx.translate(-camX, 0);
    // Textured warm pine floorboards with staggered plank seams & nail dots
    const plankH = 38;
    for (let row = 0; row < 14; row++) {
      const y = 120 + row * plankH;
      const g = ctx.createLinearGradient(0, y, 0, y + plankH);
      g.addColorStop(0, row % 2 === 0 ? '#8a5832' : '#7d4e2b');
      g.addColorStop(1, row % 2 === 0 ? '#774a28' : '#6e4323');
      ctx.fillStyle = g;
      ctx.fillRect(0, y, stage.length + 180, plankH - 1);

      ctx.strokeStyle = 'rgba(34, 17, 7, 0.42)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(stage.length + 180, y);
      ctx.stroke();

      const offset = (row % 3) * 95;
      for (let x = offset; x < stage.length + 120; x += 260) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + plankH);
        ctx.stroke();
        ctx.fillStyle = '#381e0e';
        ctx.beginPath();
        ctx.arc(x + 8, y + 9, 2, 0, Math.PI * 2);
        ctx.arc(x + 8, y + plankH - 9, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Classic crimson barn wainscoting walls & heavy timber beams
    ctx.fillStyle = '#6c2019';
    ctx.fillRect(0, 0, stage.length + 200, 122);
    ctx.fillRect(0, WORLD_HEIGHT - 76, stage.length + 200, 80);
    for (let x = 0; x < stage.length + 200; x += 48) {
      ctx.strokeStyle = 'rgba(42, 10, 8, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, 0); ctx.lineTo(x, 114);
      ctx.moveTo(x, WORLD_HEIGHT - 70); ctx.lineTo(x, WORLD_HEIGHT);
      ctx.stroke();
    }
    ctx.fillStyle = '#3e1e0f';
    ctx.fillRect(0, 112, stage.length + 200, 14);
    ctx.fillRect(0, WORLD_HEIGHT - 82, stage.length + 200, 12);

    // Sunbeams slanting from barn loft rafters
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

    // Warm Tuscan farmhouse terracotta & travertine tiles with subtle bevels, mortar & patina
    const tile = 54;
    const startCol = Math.max(0, Math.floor(camX / tile) - 1);
    const endCol = Math.ceil((camX + viewW) / tile) + 2;

    // Deep recessed warm grout base
    ctx.fillStyle = '#6b4228';
    ctx.fillRect(startCol * tile, 120, (endCol - startCol + 1) * tile, WORLD_HEIGHT - 196);

    for (let r = 2; r < 12; r++) {
      const y = r * tile + 14;
      for (let c = startCol; c <= endCol; c++) {
        const tx = c * tile;
        const isCream = (r + c) % 2 === 0;
        const hash = Math.abs((r * 31 + c * 17) % 11);

        // Rich glazed ceramic tile gradient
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

        // Soft inner top-left highlight bevel & bottom-right edge shade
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

        // Subtle stone speckle texture
        if (hash < 4) {
          ctx.fillStyle = isCream ? 'rgba(130, 92, 52, 0.14)' : 'rgba(58, 22, 10, 0.18)';
          ctx.beginPath();
          ctx.arc(tx + 14 + hash * 7, y + 18 + (hash * 9) % 22, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Cast subtle top & bottom baseboard wall shadows onto floor edge
    const topShad = ctx.createLinearGradient(0, 122, 0, 152);
    topShad.addColorStop(0, 'rgba(32, 14, 6, 0.42)');
    topShad.addColorStop(1, 'rgba(32, 14, 6, 0)');
    ctx.fillStyle = topShad;
    ctx.fillRect(camX - 20, 122, viewW + 40, 30);

    const botShad = ctx.createLinearGradient(0, WORLD_HEIGHT - 108, 0, WORLD_HEIGHT - 78);
    botShad.addColorStop(0, 'rgba(32, 14, 6, 0)');
    botShad.addColorStop(1, 'rgba(32, 14, 6, 0.44)');
    ctx.fillStyle = botShad;
    ctx.fillRect(camX - 20, WORLD_HEIGHT - 108, viewW + 40, 30);

    // Rich walnut & glazed subway-tile upper kitchen wall
    const wallGrad = ctx.createLinearGradient(0, 0, 0, 118);
    wallGrad.addColorStop(0, '#442213');
    wallGrad.addColorStop(0.7, '#5c301a');
    wallGrad.addColorStop(1, '#3d1e10');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, stage.length + 260, 118);

    // Subtle paneled wainscoting trim along top wall
    ctx.strokeStyle = 'rgba(255, 198, 128, 0.14)';
    ctx.lineWidth = 1.5;
    for (let x = startCol * tile; x < endCol * tile; x += 108) {
      ctx.strokeRect(x + 8, 16, 92, 74);
    }

    // Thick beveled oak shelf molding along wall base
    const trimGrad = ctx.createLinearGradient(0, 100, 0, 124);
    trimGrad.addColorStop(0, '#a66335');
    trimGrad.addColorStop(0.5, '#7e4621');
    trimGrad.addColorStop(1, '#3b1d0d');
    ctx.fillStyle = trimGrad;
    ctx.fillRect(0, 100, stage.length + 260, 24);

    // Lower paneled walnut kitchen island rim
    ctx.fillStyle = '#3d1e10';
    ctx.fillRect(0, WORLD_HEIGHT - 78, stage.length + 260, 82);
    const botTrim = ctx.createLinearGradient(0, WORLD_HEIGHT - 86, 0, WORLD_HEIGHT - 72);
    botTrim.addColorStop(0, '#b56e3b');
    botTrim.addColorStop(1, '#5e3217');
    ctx.fillStyle = botTrim;
    ctx.fillRect(0, WORLD_HEIGHT - 86, stage.length + 260, 14);

    // Brass hanging pot-rack bar with gleaming copper skillets, herbs & braided garlic
    ctx.fillStyle = '#c88d3a';
    ctx.fillRect(0, 34, stage.length + 200, 5);
    for (let x = 200; x < stage.length - 160; x += 290) {
      this.drawCopperSkillet(ctx, x, 69, 19);
      this.drawCopperSkillet(ctx, x + 56, 74, 14);
      // Hanging dried sage & garlic bundle
      this.drawHangingHerbs(ctx, x + 140, 42);
    }

    // Gentle warm candlelight shimmer
    const glow = 0.045 + Math.sin(time * 3.8) * 0.015;
    ctx.fillStyle = `rgba(255, 174, 72, ${glow})`;
    ctx.fillRect(camX, 122, viewW, WORLD_HEIGHT - 200);
    ctx.restore();
  }

  drawCopperSkillet(ctx, x, y, r) {
    // Handle hanging from brass rack
    ctx.fillStyle = '#26140b';
    ctx.fillRect(x - 3, 34, 6, y - r - 30);
    ctx.fillStyle = '#ffcb77';
    ctx.beginPath();
    ctx.arc(x, 36, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Soft wall drop shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    ctx.beginPath();
    ctx.arc(x + 3, y + 4, r + 1, 0, Math.PI * 2);
    ctx.fill();

    // Gleaming copper gradient pan
    const pg = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 2, x, y, r);
    pg.addColorStop(0, '#ffdfa3');
    pg.addColorStop(0.45, '#d97b36');
    pg.addColorStop(1, '#7a3514');
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffcf86';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Inner recessed pan rim
    ctx.strokeStyle = 'rgba(72, 26, 8, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(x, y, r * 0.72, 0, Math.PI * 2);
    ctx.stroke();
  }

  drawHangingHerbs(ctx, x, y) {
    // Braided twine + sage & crimson pepper bundle
    ctx.strokeStyle = '#d6a960';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, 36);
    ctx.lineTo(x, y + 18);
    ctx.stroke();

    ctx.fillStyle = '#587d39';
    ctx.beginPath();
    ctx.ellipse(x - 6, y + 24, 5, 11, -0.35, 0, Math.PI * 2);
    ctx.ellipse(x + 6, y + 24, 5, 11, 0.35, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f2e6cf';
    ctx.beginPath();
    ctx.arc(x, y + 18, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d63229';
    ctx.beginPath();
    ctx.ellipse(x, y + 32, 3.5, 8, 0.1, 0, Math.PI * 2);
    ctx.fill();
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
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c45b16';
    ctx.beginPath();
    ctx.arc(x, y, 1.3, 0, Math.PI * 2);
    ctx.fill();
  }

  drawAutumnTree(ctx, x, y, r, canopyColor, highlightColor) {
    // Soft leafy ground shadow
    ctx.fillStyle = 'rgba(18, 22, 8, 0.28)';
    ctx.beginPath();
    ctx.ellipse(x + 8, y + 30, r * 1.02, r * 0.44, 0, 0, Math.PI * 2);
    ctx.fill();

    // Dark gnarled trunk peeking beneath foliage
    ctx.fillStyle = '#523018';
    ctx.fillRect(x - 8, y + r * 0.35, 16, 30);

    // Underside shadow cluster
    ctx.fillStyle = 'rgba(92, 24, 12, 0.62)';
    ctx.beginPath();
    ctx.arc(x + 5, y + 11, r * 0.96, 0, Math.PI * 2);
    ctx.fill();

    // Multi-lobed autumn maple canopy (separate paths so arcs never chord-bridge)
    ctx.fillStyle = canopyColor;
    const lobes = [
      [0, 0, r * 0.94],
      [-r * 0.56, 10, r * 0.64],
      [r * 0.56, 8, r * 0.64],
      [-r * 0.28, -r * 0.34, r * 0.56],
      [r * 0.28, -r * 0.26, r * 0.54],
    ];
    for (const [lx, ly, lr] of lobes) {
      ctx.beginPath();
      ctx.arc(x + lx, y + ly, lr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sunlit golden top foliage highlights
    ctx.fillStyle = highlightColor;
    ctx.globalAlpha = 0.45;
    for (const [lx, ly, lr] of [[-r * 0.24, -r * 0.28, r * 0.44], [r * 0.14, -r * 0.18, r * 0.32]]) {
      ctx.beginPath();
      ctx.arc(x + lx, y + ly, lr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  drawFenceStrip(ctx, x0, y, len) {
    // Ground rail shadow
    ctx.fillStyle = 'rgba(20, 12, 5, 0.25)';
    ctx.fillRect(x0, y + 5, len + 120, 7);

    // Split timber upper & lower rails with highlight edge
    const railG = ctx.createLinearGradient(0, y - 6, 0, y + 5);
    railG.addColorStop(0, '#9c6434');
    railG.addColorStop(1, '#633818');
    ctx.fillStyle = railG;
    ctx.fillRect(x0, y - 6, len + 120, 10);
    ctx.strokeStyle = '#3d200b';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x0, y - 6, len + 120, 10);

    // Beveled wooden fence posts with iron nail dots
    for (let x = x0; x < len + 120; x += 84) {
      const pg = ctx.createLinearGradient(x, 0, x + 14, 0);
      pg.addColorStop(0, '#8f572b');
      pg.addColorStop(1, '#522c12');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.roundRect(x, y - 17, 14, 29, 3);
      ctx.fill();
      ctx.strokeStyle = '#341a09';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      // Top bevel cap highlight
      ctx.fillStyle = '#c4864b';
      ctx.fillRect(x + 2, y - 15, 10, 3);
    }
  }

  drawPumpkin(ctx, x, y, r) {
    ctx.save();
    // Contact shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
    ctx.beginPath();
    ctx.ellipse(x + 2, y + r * 0.72, r * 1.15, r * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();

    // Ribbed heirloom pumpkin lobes
    const pg = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 2, x, y, r * 1.3);
    pg.addColorStop(0, '#ffa93b');
    pg.addColorStop(0.55, '#eb6b1c');
    pg.addColorStop(1, '#a83d0d');
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.ellipse(x, y, r * 1.16, r * 0.88, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7d2c08';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Vertical ribs
    ctx.strokeStyle = 'rgba(132, 46, 10, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(x, y, r * 0.56, r * 0.86, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Curled vine tendril & stem
    ctx.strokeStyle = '#4f7d28';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 2, y - r * 0.85);
    ctx.quadraticCurveTo(x + 11, y - r * 1.25, x + 15, y - r * 0.7);
    ctx.stroke();

    ctx.fillStyle = '#486e25';
    ctx.beginPath();
    ctx.moveTo(x - 3, y - r * 0.78);
    ctx.lineTo(x + 3, y - r * 0.78);
    ctx.lineTo(x + 5, y - r * 1.25);
    ctx.lineTo(x - 2, y - r * 1.2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawWorldProps(ctx, stage, hazards, turkey, time) {
    // 1. Glossy Bubbling Thanksgiving Gravy Spills
    for (const g of stage.gravySpills) {
      this.drawGravySpill(ctx, g, time);
    }

    // 2. Solid Obstacles (Fences, Wagons, Pumpkin Carts, Gourmet Butcher Counters)
    for (const ob of stage.obstacles) {
      this.drawObstacle(ctx, ob);
    }

    // 3. Hiding Spots (Layered Straw Haystacks, Iron-Banded Cider Barrels, Nailed Pantry Crates)
    for (const spot of stage.hidingSpots) {
      this.drawHidingSpot(ctx, spot, turkey, time);
    }

    // 4. Vintage Cast-Iron 425F/450F Ovens & Multi-Layered Roaring Flame Jets
    for (const oven of hazards.ovens) {
      this.drawOven(ctx, oven, time);
    }

    // 5. Detailed Golden Corn Cobs & Ruby Cranberries
    for (const p of hazards.pickups) {
      if (p.collected) continue;
      this.drawPickup(ctx, p, time);
    }

    // 6. Magical Moonlit Pine-Woods Freedom Window / Exit Door
    this.drawEscapeGoal(ctx, stage, time);
  }

  drawGravySpill(ctx, g, time) {
    ctx.save();
    ctx.translate(g.x, g.y);

    // Organic multi-lobe bubbling gravy puddle silhouette
    const path = new Path2D();
    path.moveTo(-g.rx * 0.92, -g.ry * 0.1);
    path.bezierCurveTo(-g.rx * 1.05, -g.ry * 0.95, -g.rx * 0.2, -g.ry * 1.12, g.rx * 0.25, -g.ry * 0.88);
    path.bezierCurveTo(g.rx * 0.88, -g.ry * 1.02, g.rx * 1.12, -g.ry * 0.15, g.rx * 0.92, g.ry * 0.45);
    path.bezierCurveTo(g.rx * 0.72, g.ry * 1.08, -g.rx * 0.15, g.ry * 1.05, -g.rx * 0.62, g.ry * 0.82);
    path.bezierCurveTo(-g.rx * 1.02, g.ry * 0.62, -g.rx * 0.98, g.ry * 0.2, -g.rx * 0.92, -g.ry * 0.1);
    path.closePath();

    // Rich glossy brown roast-gravy gradient
    const gg = ctx.createRadialGradient(-g.rx * 0.22, -g.ry * 0.25, 4, 0, 0, g.rx * 1.1);
    gg.addColorStop(0, 'rgba(138, 76, 32, 0.94)');
    gg.addColorStop(0.6, 'rgba(92, 46, 17, 0.92)');
    gg.addColorStop(1, 'rgba(58, 26, 9, 0.90)');
    ctx.fillStyle = gg;
    ctx.fill(path);

    // Glossy amber meniscus rim
    ctx.strokeStyle = 'rgba(222, 152, 74, 0.78)';
    ctx.lineWidth = 2.6;
    ctx.stroke(path);

    // Specular liquid highlights
    ctx.fillStyle = 'rgba(255, 224, 168, 0.42)';
    ctx.beginPath();
    ctx.ellipse(-g.rx * 0.34, -g.ry * 0.34, g.rx * 0.24, g.ry * 0.18, -0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(g.rx * 0.32, g.ry * 0.24, g.rx * 0.12, g.ry * 0.1, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Animated simmering gravy bubbles
    const b1 = 3.5 + Math.sin(time * 5 + g.x) * 1.5;
    const b2 = 2.6 + Math.cos(time * 6 + g.y) * 1.2;
    ctx.strokeStyle = 'rgba(255, 222, 158, 0.65)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(g.rx * 0.16, -g.ry * 0.14, b1, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-g.rx * 0.15, g.ry * 0.26, b2, 0, Math.PI * 2);
    ctx.stroke();

    // Subtle rising warm gravy steam wisps
    ctx.strokeStyle = 'rgba(255, 240, 212, 0.36)';
    ctx.lineWidth = 1.6;
    for (let s = -1; s <= 1; s += 2) {
      const sy = ((time * 18 + s * 7) % 14);
      ctx.beginPath();
      ctx.moveTo(s * 16, -4 - sy);
      ctx.quadraticCurveTo(s * 16 + Math.sin(time * 4 + s) * 5, -12 - sy, s * 16, -20 - sy);
      ctx.stroke();
    }

    // Crisp subtle diegetic text so players instantly know it slows movement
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

    // Soft ambient contact drop shadow
    ctx.fillStyle = 'rgba(20, 10, 4, 0.34)';
    ctx.beginPath();
    ctx.roundRect(x0 + 6, y0 + 10, ob.w, ob.h, 7);
    ctx.fill();

    if (ob.kind === 'counter') {
      // Dark walnut kitchen island cabinet base
      ctx.fillStyle = '#4c2612';
      ctx.beginPath();
      ctx.roundRect(x0, y0, ob.w, ob.h, 6);
      ctx.fill();

      // End-grain maple butcher-block top surface
      const topG = ctx.createLinearGradient(x0, y0, x0, y0 + ob.h - 10);
      topG.addColorStop(0, '#e8bc7e');
      topG.addColorStop(1, '#c99352');
      ctx.fillStyle = topG;
      ctx.beginPath();
      ctx.roundRect(x0 + 4, y0 + 4, ob.w - 8, ob.h - 12, 4);
      ctx.fill();

      // Butcher-block wood strip joints
      ctx.strokeStyle = 'rgba(118, 66, 26, 0.25)';
      ctx.lineWidth = 1;
      for (let bx = x0 + 16; bx < x0 + ob.w - 10; bx += 14) {
        ctx.beginPath();
        ctx.moveTo(bx, y0 + 5);
        ctx.lineTo(bx, y0 + ob.h - 9);
        ctx.stroke();
      }

      // Red-and-cream checkered dish towel draped on left side
      ctx.fillStyle = '#fff5e4';
      ctx.fillRect(x0 + 12, y0 + ob.h - 12, 22, 13);
      ctx.fillStyle = '#c83428';
      ctx.fillRect(x0 + 12, y0 + ob.h - 12, 11, 6);
      ctx.fillRect(x0 + 23, y0 + ob.h - 6, 11, 7);

      // Illustrated Thanksgiving Pumpkin Pie with fluted golden crust & whipped cream!
      const px = ob.x - 24;
      const py = ob.y - 4;
      ctx.fillStyle = '#d99a4a';
      ctx.beginPath();
      ctx.arc(px, py, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#8c5218';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = '#d45a1e';
      ctx.beginPath();
      ctx.arc(px, py, 11.5, 0, Math.PI * 2);
      ctx.fill();
      // Cream rosette on pie center
      ctx.fillStyle = '#fff9eb';
      ctx.beginPath();
      ctx.arc(px, py, 4, 0, Math.PI * 2);
      ctx.fill();

      // Wooden chopping board + rosemary herbs + sliced carrots on right half
      ctx.fillStyle = '#9c622d';
      ctx.beginPath();
      ctx.roundRect(ob.x + 8, ob.y - 16, 46, 24, 4);
      ctx.fill();
      ctx.strokeStyle = '#5c3211';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      // Carrot slices
      ctx.fillStyle = '#f2781d';
      ctx.beginPath();
      ctx.arc(ob.x + 20, ob.y - 4, 4.5, 0, Math.PI * 2);
      ctx.arc(ob.x + 30, ob.y - 7, 4, 0, Math.PI * 2);
      ctx.fill();
      // Fresh sage sprig
      ctx.fillStyle = '#4e9133';
      ctx.beginPath();
      ctx.ellipse(ob.x + 42, ob.y - 4, 6, 3.5, -0.4, 0, Math.PI * 2);
      ctx.ellipse(ob.x + 44, ob.y - 9, 5, 3, 0.5, 0, Math.PI * 2);
      ctx.fill();

      // Crisp outer cabinet ink outline
      ctx.strokeStyle = '#2d1407';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(x0, y0, ob.w, ob.h, 6);
      ctx.stroke();
    } else {
      // Detailed rustic wooden wagon / timber fence barrier / pumpkin cart
      const wg = ctx.createLinearGradient(x0, y0, x0, y0 + ob.h);
      wg.addColorStop(0, ob.kind === 'pumpkin-cart' ? '#a65424' : '#945b2c');
      wg.addColorStop(1, ob.kind === 'pumpkin-cart' ? '#6b3011' : '#5e3415');
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.roundRect(x0, y0, ob.w, ob.h, 5);
      ctx.fill();

      // Wood slat planks & iron nail studs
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

      // Highlight bevel & dark outline
      ctx.strokeStyle = 'rgba(255, 206, 134, 0.28)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x0 + 3, y0 + 3);
      ctx.lineTo(x0 + ob.w - 3, y0 + 3);
      ctx.stroke();

      ctx.strokeStyle = '#331908';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(x0, y0, ob.w, ob.h, 5);
      ctx.stroke();

      if (ob.kind === 'pumpkin-cart') {
        this.drawPumpkin(ctx, ob.x - 26, ob.y - 2, 14);
        this.drawPumpkin(ctx, ob.x + 19, ob.y, 15);
      } else if (ob.kind === 'wagon') {
        // Scattered golden straw wisps on harvest wagon bed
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

    // Soft grounded contact shadow
    ctx.fillStyle = 'rgba(18, 10, 4, 0.34)';
    ctx.beginPath();
    ctx.ellipse(spot.x + 6, spot.y + 18, spot.r * 1.08, spot.r * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();

    if (spot.kind === 'haystack') {
      // Multi-tiered golden straw haystack with rustic twine & fluttering straw stalks
      const hg = ctx.createRadialGradient(spot.x - 10, spot.y - 12, 4, spot.x, spot.y, spot.r);
      hg.addColorStop(0, '#ffe47a');
      hg.addColorStop(0.55, '#e8a62e');
      hg.addColorStop(1, '#a86414');
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(spot.x, spot.y, spot.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#6e3f0b';
      ctx.lineWidth = 2.6;
      ctx.stroke();

      // Upper tufted straw crown
      ctx.fillStyle = '#ffd55e';
      ctx.beginPath();
      ctx.arc(spot.x - 5, spot.y - 7, spot.r * 0.62, 0, Math.PI * 2);
      ctx.fill();

      // Rustic hemp twine ring
      ctx.strokeStyle = '#7d4916';
      ctx.lineWidth = 3;
      ctx.setLineDash([7, 4]);
      ctx.beginPath();
      ctx.arc(spot.x, spot.y, spot.r * 0.78, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Textured curved straw stalks around silhouette
      ctx.strokeStyle = '#c47d19';
      ctx.lineWidth = 2;
      for (let a = 0; a < 14; a++) {
        const ang = (a / 14) * Math.PI * 2 + (isOccupied ? Math.sin(time * 12 + a) * 0.04 : 0);
        const r0 = spot.r - 10;
        const r1 = spot.r + 7 + (a % 2) * 3;
        ctx.beginPath();
        ctx.moveTo(spot.x + Math.cos(ang) * r0, spot.y + Math.sin(ang) * r0);
        ctx.lineTo(spot.x + Math.cos(ang + 0.1) * r1, spot.y + Math.sin(ang + 0.1) * r1);
        ctx.stroke();
      }
    } else if (spot.kind === 'barrel') {
      // Shaded oak cider barrel with riveted wrought-iron hoops
      const bg = ctx.createRadialGradient(spot.x - 10, spot.y - 10, 4, spot.x, spot.y, spot.r * 0.9);
      bg.addColorStop(0, '#b56e35');
      bg.addColorStop(0.65, '#7c451c');
      bg.addColorStop(1, '#4a250c');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(spot.x, spot.y, spot.r * 0.88, 0, Math.PI * 2);
      ctx.fill();
      // Vertical lid planks
      ctx.strokeStyle = 'rgba(42, 18, 6, 0.45)';
      ctx.lineWidth = 1.6;
      for (let dx = -16; dx <= 16; dx += 11) {
        ctx.beginPath();
        ctx.moveTo(spot.x + dx, spot.y - 26);
        ctx.lineTo(spot.x + dx, spot.y + 26);
        ctx.stroke();
      }
      // Heavy iron hoop rim
      ctx.strokeStyle = '#333942';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(spot.x, spot.y, spot.r * 0.88, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(220, 232, 245, 0.32)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(spot.x, spot.y, spot.r * 0.88, -2.5, -0.7);
      ctx.stroke();
    } else {
      // Handcrafted pantry shipping crate with framed slats, cross-brace & iron corner nails
      const s = 35;
      const cg = ctx.createLinearGradient(spot.x - s, spot.y - s, spot.x + s, spot.y + s);
      cg.addColorStop(0, '#c78542');
      cg.addColorStop(1, '#854d1d');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.roundRect(spot.x - s, spot.y - s, s * 2, s * 2, 5);
      ctx.fill();

      // Horizontal inner plank seams
      ctx.strokeStyle = 'rgba(62, 31, 10, 0.48)';
      ctx.lineWidth = 1.8;
      for (const dy of [-14, 0, 14]) {
        ctx.beginPath();
        ctx.moveTo(spot.x - s + 8, spot.y + dy);
        ctx.lineTo(spot.x + s - 8, spot.y + dy);
        ctx.stroke();
      }

      // Diagonal timber brace plank
      ctx.strokeStyle = '#a6662c';
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(spot.x - s + 8, spot.y - s + 8);
      ctx.lineTo(spot.x + s - 8, spot.y + s - 8);
      ctx.stroke();
      ctx.strokeStyle = '#4d270c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(spot.x - s + 12, spot.y - s + 4);
      ctx.lineTo(spot.x + s - 4, spot.y + s - 12);
      ctx.moveTo(spot.x - s + 4, spot.y - s + 12);
      ctx.lineTo(spot.x + s - 12, spot.y + s - 4);
      ctx.stroke();

      // Outer wooden frame border + highlight + dark iron corner studs
      ctx.strokeStyle = '#5c3111';
      ctx.lineWidth = 7;
      ctx.strokeRect(spot.x - s + 3.5, spot.y - s + 3.5, s * 2 - 7, s * 2 - 7);
      ctx.strokeStyle = '#2e1607';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(spot.x - s, spot.y - s, s * 2, s * 2, 5);
      ctx.stroke();

      ctx.fillStyle = '#292d33';
      for (const cx of [-s + 6, s - 6]) {
        for (const cy of [-s + 6, s - 6]) {
          ctx.beginPath();
          ctx.arc(spot.x + cx, spot.y + cy, 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Organic shadowed peep-cleft with Barnaby's wide panicked cartoon eyes & tiny beak!
    if (isOccupied) {
      ctx.fillStyle = 'rgba(20, 10, 4, 0.92)';
      ctx.beginPath();
      ctx.ellipse(spot.x, spot.y - 1, 21, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      // Wide glossy nervous eyes glancing toward nearby danger
      const glance = Math.sin(time * 3.5) * 1.6;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(spot.x - 7.5, spot.y - 2, 5.8, 0, Math.PI * 2);
      ctx.arc(spot.x + 7.5, spot.y - 2, 5.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#140c08';
      ctx.beginPath();
      ctx.arc(spot.x - 6 + glance, spot.y - 2, 2.6, 0, Math.PI * 2);
      ctx.arc(spot.x + 9 + glance, spot.y - 2, 2.6, 0, Math.PI * 2);
      ctx.fill();
      // Tiny catchlights
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(spot.x - 8, spot.y - 4, 1.3, 0, Math.PI * 2);
      ctx.arc(spot.x + 7, spot.y - 4, 1.3, 0, Math.PI * 2);
      ctx.fill();
      // Tiny yellow beak tip peeking below the eyes
      ctx.fillStyle = '#ffd43b';
      ctx.beginPath();
      ctx.moveTo(spot.x - 4, spot.y + 4);
      ctx.lineTo(spot.x + 4, spot.y + 4);
      ctx.lineTo(spot.x, spot.y + 10);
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

    // Cast-iron drop shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
    ctx.beginPath();
    ctx.roundRect(bx + 4, by + 6, 108, 76, 10);
    ctx.fill();

    // Sculpted cast-iron range chassis
    const cg = ctx.createLinearGradient(bx, by, bx, by + 76);
    cg.addColorStop(0, '#444b57');
    cg.addColorStop(0.5, '#2b3038');
    cg.addColorStop(1, '#1b1e24');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.roundRect(bx, by, 108, 76, 9);
    ctx.fill();
    ctx.strokeStyle = '#6c7687';
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Corner iron rivets
    ctx.fillStyle = '#7d8899';
    for (const rx of [bx + 7, bx + 101]) {
      for (const ry of [by + 7, by + 69]) {
        ctx.beginPath();
        ctx.arc(rx, ry, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Glowing brick firebox hearth window
    const fx = bx + 15;
    const fy = by + 16;
    const fw = 78;
    const fh = 38;
    const fireG = ctx.createLinearGradient(fx, fy, fx, fy + fh);
    if (oven.blastState === 'fire') {
      fireG.addColorStop(0, '#fff3a8');
      fireG.addColorStop(0.45, '#ff801f');
      fireG.addColorStop(1, '#c92a14');
    } else if (oven.blastState === 'warn') {
      fireG.addColorStop(0, '#ffb444');
      fireG.addColorStop(1, '#9e260e');
    } else {
      fireG.addColorStop(0, '#592112');
      fireG.addColorStop(1, '#2c1008');
    }
    ctx.fillStyle = fireG;
    ctx.beginPath();
    ctx.roundRect(fx, fy, fw, fh, 5);
    ctx.fill();

    // Heavy wrought-iron firebox grate bars
    ctx.strokeStyle = '#181a1f';
    ctx.lineWidth = 3.2;
    for (let gx = fx + 13; gx < fx + fw - 4; gx += 13) {
      ctx.beginPath();
      ctx.moveTo(gx, fy);
      ctx.lineTo(gx, fy + fh);
      ctx.stroke();
    }
    ctx.strokeStyle = '#5c6573';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(fx, fy, fw, fh, 5);
    ctx.stroke();

    // Gleaming brass oven handle bar
    const handleY = oven.dir === 'down' ? by + 60 : by + 8;
    ctx.fillStyle = '#e8b654';
    ctx.beginPath();
    ctx.roundRect(bx + 24, handleY, 60, 6, 3);
    ctx.fill();
    ctx.strokeStyle = '#734b12';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Enameled thermometer plaque ("OVEN 450F") + circular analog brass dial
    const plaqueY = oven.dir === 'down' ? by - 18 : by + 72;
    ctx.fillStyle = hot ? '#d92e26' : '#2a303b';
    ctx.beginPath();
    ctx.roundRect(bx + 2, plaqueY, 104, 21, 5);
    ctx.fill();
    ctx.strokeStyle = '#ffcb57';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = '#fff8e3';
    ctx.font = 'bold 10px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(oven.label, oven.x, plaqueY + 14);

    // Danger Telegraph or Roaring Organic Multi-Layer Flame Jet
    const mouthY = oven.y + dir * 38;
    if (oven.blastState === 'warn') {
      const pulse = 0.24 + Math.sin(time * 24) * 0.14;
      const wg = ctx.createLinearGradient(oven.x, mouthY, oven.x, mouthY + dir * 210);
      wg.addColorStop(0, `rgba(255, 130, 32, ${pulse + 0.14})`);
      wg.addColorStop(1, 'rgba(255, 70, 20, 0.04)');
      ctx.fillStyle = wg;
      ctx.fillRect(oven.x - 46, dir > 0 ? mouthY : mouthY - 210, 92, 210);
      this.drawPillTag(ctx, oven.x, mouthY + dir * 56, 'HEAT BLAST!', '#ffbe3d', '#291105');
    } else if (oven.blastState === 'fire') {
      const len = 218 + Math.sin(time * 28 + oven.x) * 14;
      const sway = Math.sin(time * 19 + oven.x) * 9;

      // 1. Outer deep crimson-orange heat bloom
      const outerG = ctx.createLinearGradient(oven.x, mouthY, oven.x, mouthY + dir * (len + 26));
      outerG.addColorStop(0, 'rgba(255, 165, 36, 0.78)');
      outerG.addColorStop(0.55, 'rgba(236, 58, 22, 0.56)');
      outerG.addColorStop(1, 'rgba(210, 26, 12, 0)');
      ctx.fillStyle = outerG;
      ctx.beginPath();
      ctx.moveTo(oven.x - 42, mouthY);
      ctx.bezierCurveTo(oven.x - 66, mouthY + dir * len * 0.4, oven.x - 56 + sway, mouthY + dir * len * 0.84, oven.x + sway * 0.6, mouthY + dir * (len + 26));
      ctx.bezierCurveTo(oven.x + 56 + sway, mouthY + dir * len * 0.84, oven.x + 66, mouthY + dir * len * 0.4, oven.x + 42, mouthY);
      ctx.closePath();
      ctx.fill();

      // 2. Sculpted curling golden-orange mid flame tongues
      const midG = ctx.createLinearGradient(oven.x, mouthY, oven.x, mouthY + dir * len);
      midG.addColorStop(0, 'rgba(255, 244, 152, 0.96)');
      midG.addColorStop(0.45, 'rgba(255, 134, 24, 0.92)');
      midG.addColorStop(0.88, 'rgba(226, 46, 20, 0.68)');
      midG.addColorStop(1, 'rgba(226, 46, 20, 0)');
      ctx.fillStyle = midG;
      ctx.beginPath();
      ctx.moveTo(oven.x - 34, mouthY);
      ctx.quadraticCurveTo(oven.x - 48, mouthY + dir * len * 0.38, oven.x - 30 + sway * 0.5, mouthY + dir * len * 0.68);
      ctx.quadraticCurveTo(oven.x - 16, mouthY + dir * len * 0.58, oven.x + sway * 0.7, mouthY + dir * (len + 6));
      ctx.quadraticCurveTo(oven.x + 16, mouthY + dir * len * 0.58, oven.x + 30 + sway * 0.5, mouthY + dir * len * 0.68);
      ctx.quadraticCurveTo(oven.x + 48, mouthY + dir * len * 0.38, oven.x + 34, mouthY);
      ctx.closePath();
      ctx.fill();

      // 3. White-hot incandescent flame core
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
    // Soft ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 18, 12, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(p.x, p.y + bob);
    if (p.kind === 'corn') {
      // Shaded emerald corn husks
      ctx.fillStyle = '#3f7d29';
      ctx.beginPath();
      ctx.ellipse(-7, 5, 10, 14, -0.45, 0, Math.PI * 2);
      ctx.ellipse(7, 5, 10, 14, 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#234a16';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Plump golden ear of corn
      const cg = ctx.createRadialGradient(-3, -6, 2, 0, -2, 16);
      cg.addColorStop(0, '#fff29e');
      cg.addColorStop(0.55, '#ffd036');
      cg.addColorStop(1, '#cc8414');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.ellipse(0, -2, 9.5, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#8c550b';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Subtle kernel texture dots
      ctx.fillStyle = 'rgba(168, 98, 12, 0.42)';
      for (let ky = -10; ky <= 6; ky += 5) {
        for (let kx = -4; kx <= 4; kx += 4) {
          ctx.beginPath();
          ctx.arc(kx, ky, 1.1, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else {
      // Radiant ruby speed-cranberry cluster with leaf sprig & shine
      ctx.shadowColor = '#ff385c';
      ctx.shadowBlur = 14;
      const coords = [[-6.5, 2.5, 8], [6.5, 2.5, 8], [0, -7, 8.6]];
      for (const [cx, cy, cr] of coords) {
        const rg = ctx.createRadialGradient(cx - 2.5, cy - 2.5, 1, cx, cy, cr);
        rg.addColorStop(0, '#ff8aa0');
        rg.addColorStop(0.45, '#e02046');
        rg.addColorStop(1, '#820e25');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(cx, cy, cr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
      // Crisp specular gloss dots
      ctx.fillStyle = '#ffe5eb';
      ctx.beginPath();
      ctx.arc(-2.5, -9.5, 2.3, 0, Math.PI * 2);
      ctx.arc(-8.5, 0, 1.9, 0, Math.PI * 2);
      ctx.arc(4.5, 0, 1.9, 0, Math.PI * 2);
      ctx.fill();
      // Little green stem leaf
      ctx.fillStyle = '#4e9632';
      ctx.beginPath();
      ctx.ellipse(4, -15, 6, 3, -0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawEscapeGoal(ctx, stage, time) {
    const gx = stage.length - 36;
    const gy = WORLD_HEIGHT * 0.52;
    ctx.save();

    // Dramatic moonlit forest shaft streaming diagonally across floor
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

    // Deep starry midnight valley visible through the open farmhouse window
    const skyG = ctx.createLinearGradient(gx - 12, gy - 100, gx - 12, gy + 100);
    skyG.addColorStop(0, '#071a2b');
    skyG.addColorStop(0.65, '#11374d');
    skyG.addColorStop(1, '#194a3f');
    ctx.fillStyle = skyG;
    ctx.beginPath();
    ctx.roundRect(gx - 12, gy - 100, 58, 200, 6);
    ctx.fill();

    // Clip scenic pine forest + harvest moon inside window opening
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(gx - 10, gy - 98, 54, 196, 4);
    ctx.clip();

    // Twinkling stars
    ctx.fillStyle = '#fff5cc';
    for (const [sx, sy, sr] of [[2, -78, 1.8], [26, -84, 1.4], [-2, -52, 1.5], [14, -44, 1.2]]) {
      ctx.beginPath();
      ctx.arc(gx + sx, gy + sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Glowing harvest moon + halo
    const moonH = ctx.createRadialGradient(gx + 22, gy - 62, 4, gx + 22, gy - 62, 28);
    moonH.addColorStop(0, 'rgba(255, 244, 178, 0.95)');
    moonH.addColorStop(0.45, 'rgba(255, 232, 148, 0.32)');
    moonH.addColorStop(1, 'rgba(255, 232, 148, 0)');
    ctx.fillStyle = moonH;
    ctx.beginPath();
    ctx.arc(gx + 22, gy - 62, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3b5';
    ctx.beginPath();
    ctx.arc(gx + 22, gy - 62, 11.5, 0, Math.PI * 2);
    ctx.fill();

    // Layered silhouetted pine trees in the moonlight
    ctx.fillStyle = '#134436';
    this.drawPineTree(ctx, gx + 2, gy + 45, 22, 74);
    ctx.fillStyle = '#1d6647';
    this.drawPineTree(ctx, gx + 22, gy + 64, 26, 86);
    ctx.fillStyle = '#0e362b';
    this.drawPineTree(ctx, gx + 6, gy + 98, 30, 70);

    // Gingham farmhouse curtain valance peeking at top of casement
    ctx.fillStyle = '#fff3df';
    ctx.fillRect(gx - 10, gy - 98, 54, 16);
    ctx.fillStyle = '#c83a2b';
    for (let cx = gx - 10; cx < gx + 44; cx += 12) {
      ctx.fillRect(cx, gy - 98, 6, 8);
      ctx.fillRect(cx + 6, gy - 90, 6, 8);
    }
    ctx.restore();

    // Illuminated wooden casement frame & glowing emerald freedom trim
    ctx.strokeStyle = '#6cf2a1';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.roundRect(gx - 12, gy - 100, 58, 200, 6);
    ctx.stroke();

    const bounce = Math.sin(time * 5) * 5;
    this.drawPillTag(ctx, gx - 54 + bounce, gy - 118, `${stage.exitLabel} >>`, '#52e087', '#052212');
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
      // Stylized autumn maple leaf diamond-lobe silhouette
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

  drawPillTag(ctx, x, y, text, bg, fg) {
    ctx.save();
    ctx.font = 'bold 12px Consolas, monospace';
    const w = ctx.measureText(text).width + 20;
    ctx.shadowColor = 'rgba(0, 0, 0, 0.4)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 3;
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(x - w * 0.5, y - 12, w, 24, 12);
    ctx.fill();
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
