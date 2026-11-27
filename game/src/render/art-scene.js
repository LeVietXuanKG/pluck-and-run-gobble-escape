// Painterly 2.5D autumn stage renderer: barnyard meadow, harvest barn, Thanksgiving kitchen,
// roaring 425F ovens, haystacks, barrels, butcher counters, gravy spills, exit portal, and falling leaves.

import { WORLD_HEIGHT } from '../levels/stages.js';

export class AutumnSceneRenderer {
  constructor() {
    this.leaves = Array.from({ length: 34 }, (_, i) => ({
      x: (i * 197) % 1400,
      y: (i * 89) % WORLD_HEIGHT,
      vx: -32 - (i % 5) * 9,
      vy: 18 + (i % 4) * 7,
      rot: i * 0.7,
      size: 6 + (i % 4) * 2.2,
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
    // Rich autumn meadow gradient
    const bg = ctx.createLinearGradient(0, 0, 0, viewH);
    bg.addColorStop(0, '#5a7836');
    bg.addColorStop(0.22, '#7d8c3a');
    bg.addColorStop(0.5, '#9d8a45');
    bg.addColorStop(0.8, '#738236');
    bg.addColorStop(1, '#4c6129');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, viewW, viewH);

    // Winding dirt barnyard path
    ctx.save();
    ctx.translate(-camX, 0);
    ctx.fillStyle = '#c49a62';
    ctx.beginPath();
    ctx.moveTo(0, 290);
    for (let x = 0; x <= stage.length + 200; x += 120) {
      ctx.lineTo(x, 285 + Math.sin(x * 0.0035) * 42);
    }
    for (let x = stage.length + 200; x >= 0; x -= 120) {
      ctx.lineTo(x, 465 + Math.sin(x * 0.0035) * 42);
    }
    ctx.closePath();
    ctx.fill();

    // Soft path border tufts
    ctx.strokeStyle = '#997240';
    ctx.lineWidth = 6;
    ctx.stroke();

    // Autumn maple trees & split-rail perimeter fencing along top & bottom edges
    for (let x = 60; x < stage.length; x += 170) {
      this.drawAutumnTree(ctx, x, 72, 54, x % 340 === 0 ? '#d94d26' : '#e88b26');
      this.drawAutumnTree(ctx, x + 75, WORLD_HEIGHT - 36, 48, x % 340 === 0 ? '#f2a929' : '#c93a24');
    }

    // Perimeter wooden rails
    this.drawFenceStrip(ctx, 0, 122, stage.length);
    this.drawFenceStrip(ctx, 0, WORLD_HEIGHT - 78, stage.length);

    // Decorative pumpkin patches along margins
    for (let x = 180; x < stage.length - 200; x += 260) {
      this.drawPumpkin(ctx, x, 148, 17);
      this.drawPumpkin(ctx, x + 28, 155, 13);
      this.drawPumpkin(ctx, x + 115, WORLD_HEIGHT - 96, 18);
    }
    ctx.restore();
  }

  drawBarnBackdrop(ctx, stage, camX, viewW, viewH) {
    ctx.fillStyle = '#6e4527';
    ctx.fillRect(0, 0, viewW, viewH);

    ctx.save();
    ctx.translate(-camX, 0);
    // Warm timber floorboards
    for (let y = 120; y < WORLD_HEIGHT - 70; y += 38) {
      ctx.fillStyle = (Math.floor(y / 38) % 2 === 0) ? '#845430' : '#7a4c2a';
      ctx.fillRect(0, y, stage.length + 180, 36);
      ctx.strokeStyle = 'rgba(42, 22, 10, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(stage.length + 180, y);
      ctx.stroke();
    }
    // Red barn wainscoting top & bottom walls
    ctx.fillStyle = '#6f221b';
    ctx.fillRect(0, 0, stage.length + 200, 122);
    ctx.fillRect(0, WORLD_HEIGHT - 76, stage.length + 200, 80);
    ctx.fillStyle = '#3b1d0f';
    ctx.fillRect(0, 114, stage.length + 200, 14);
    ctx.fillRect(0, WORLD_HEIGHT - 82, stage.length + 200, 12);

    // Sunbeams slanting from barn rafters
    ctx.fillStyle = 'rgba(255, 220, 130, 0.09)';
    for (let x = 180; x < stage.length; x += 380) {
      ctx.beginPath();
      ctx.moveTo(x, 122);
      ctx.lineTo(x + 110, 122);
      ctx.lineTo(x + 210, WORLD_HEIGHT - 82);
      ctx.lineTo(x + 80, WORLD_HEIGHT - 82);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  drawKitchenBackdrop(ctx, stage, camX, viewW, viewH, time) {
    ctx.fillStyle = '#3a2216';
    ctx.fillRect(0, 0, viewW, viewH);

    ctx.save();
    ctx.translate(-camX, 0);
    // Classic warm Thanksgiving terracotta & cream checkerboard kitchen floor
    const tile = 54;
    const startCol = Math.max(0, Math.floor(camX / tile) - 1);
    const endCol = Math.ceil((camX + viewW) / tile) + 2;
    for (let r = 2; r < 12; r++) {
      const y = r * tile + 14;
      for (let c = startCol; c <= endCol; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#f0dfbe' : '#b85a35';
        ctx.fillRect(c * tile, y, tile, tile);
      }
    }

    // Subtle glossy sheen & grout grid
    ctx.strokeStyle = 'rgba(72, 34, 16, 0.2)';
    ctx.lineWidth = 1.5;
    for (let c = startCol; c <= endCol; c++) {
      ctx.beginPath();
      ctx.moveTo(c * tile, 122);
      ctx.lineTo(c * tile, WORLD_HEIGHT - 78);
      ctx.stroke();
    }

    // Upper tiled kitchen wall + wooden cabinetry trim
    ctx.fillStyle = '#5c311c';
    ctx.fillRect(0, 0, stage.length + 260, 122);
    ctx.fillStyle = '#8b4e2b';
    ctx.fillRect(0, 102, stage.length + 260, 22);
    // Lower counter wall
    ctx.fillStyle = '#472414';
    ctx.fillRect(0, WORLD_HEIGHT - 78, stage.length + 260, 82);
    ctx.fillStyle = '#8b4e2b';
    ctx.fillRect(0, WORLD_HEIGHT - 84, stage.length + 260, 14);

    // Hanging copper pans & kitchen shelves on top wall
    for (let x = 220; x < stage.length - 180; x += 310) {
      ctx.fillStyle = '#d47f3a';
      ctx.beginPath();
      ctx.arc(x, 66, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffcb77';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#331c10';
      ctx.fillRect(x - 3, 28, 6, 22);
    }

    // Warm candlelight glow pulse
    const glow = 0.06 + Math.sin(time * 4) * 0.02;
    ctx.fillStyle = `rgba(255, 165, 60, ${glow})`;
    ctx.fillRect(camX, 122, viewW, WORLD_HEIGHT - 200);
    ctx.restore();
  }

  drawAutumnTree(ctx, x, y, r, canopyColor) {
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(x + 6, y + 26, r * 0.9, r * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = canopyColor;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.arc(x - r * 0.55, y + 10, r * 0.65, 0, Math.PI * 2);
    ctx.arc(x + r * 0.55, y + 8, r * 0.65, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 225, 120, 0.28)';
    ctx.beginPath();
    ctx.arc(x - r * 0.25, y - r * 0.25, r * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }

  drawFenceStrip(ctx, x0, y, len) {
    ctx.fillStyle = '#754623';
    ctx.fillRect(x0, y - 5, len + 120, 9);
    ctx.fillStyle = '#5c3418';
    for (let x = x0; x < len + 120; x += 84) {
      ctx.fillRect(x, y - 15, 12, 26);
    }
  }

  drawPumpkin(ctx, x, y, r) {
    ctx.fillStyle = '#eb6c1e';
    ctx.beginPath();
    ctx.ellipse(x, y, r * 1.15, r * 0.88, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b84810';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x, y, r * 0.55, r * 0.86, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#48732a';
    ctx.fillRect(x - 3, y - r - 3, 6, 8);
  }

  drawWorldProps(ctx, stage, hazards, turkey, time) {
    // 1. Sticky Gravy Spills
    for (const g of stage.gravySpills) {
      ctx.save();
      ctx.fillStyle = 'rgba(98, 52, 22, 0.84)';
      ctx.beginPath();
      ctx.ellipse(g.x, g.y, g.rx, g.ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#d49048';
      ctx.lineWidth = 3;
      ctx.stroke();
      // Bubbles
      ctx.fillStyle = 'rgba(245, 200, 125, 0.45)';
      ctx.beginPath();
      ctx.ellipse(g.x - g.rx * 0.3, g.y - 4, 14, 6, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = 'bold 10px Consolas, monospace';
      ctx.fillStyle = '#ffdfaa';
      ctx.textAlign = 'center';
      ctx.fillText('GRAVY SLOW', g.x, g.y + 4);
      ctx.restore();
    }

    // 2. Solid Obstacles (Fences, Wagons, Butcher Counters)
    for (const ob of stage.obstacles) {
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillRect(ob.x - ob.w * 0.5 + 6, ob.y - ob.h * 0.5 + 10, ob.w, ob.h);

      if (ob.kind === 'counter') {
        ctx.fillStyle = '#5c3219';
        ctx.fillRect(ob.x - ob.w * 0.5, ob.y - ob.h * 0.5, ob.w, ob.h);
        ctx.fillStyle = '#d9a466';
        ctx.fillRect(ob.x - ob.w * 0.5 + 4, ob.y - ob.h * 0.5 + 4, ob.w - 8, ob.h - 14);
        ctx.strokeStyle = '#3a1e0e';
        ctx.lineWidth = 3;
        ctx.strokeRect(ob.x - ob.w * 0.5, ob.y - ob.h * 0.5, ob.w, ob.h);
        // Garnish plate / cutting board accent
        ctx.fillStyle = '#f8f2e4';
        ctx.beginPath();
        ctx.arc(ob.x - 24, ob.y - 4, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#5da642';
        ctx.beginPath();
        ctx.arc(ob.x + 26, ob.y - 4, 9, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = ob.kind === 'pumpkin-cart' ? '#8c441c' : '#7a4822';
        ctx.fillRect(ob.x - ob.w * 0.5, ob.y - ob.h * 0.5, ob.w, ob.h);
        ctx.strokeStyle = '#3e210d';
        ctx.lineWidth = 3;
        ctx.strokeRect(ob.x - ob.w * 0.5, ob.y - ob.h * 0.5, ob.w, ob.h);
        if (ob.kind === 'pumpkin-cart') {
          this.drawPumpkin(ctx, ob.x - 26, ob.y - 2, 14);
          this.drawPumpkin(ctx, ob.x + 18, ob.y, 15);
        }
      }
      ctx.restore();
    }

    // 3. Hiding Spots (Golden Haystacks, Cider Barrels, Pantry Crates)
    for (const spot of stage.hidingSpots) {
      const isOccupied = turkey.hiddenIn === spot;
      const isNear = turkey.nearHideSpot === spot;
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.beginPath();
      ctx.ellipse(spot.x + 5, spot.y + 18, spot.r * 1.05, spot.r * 0.65, 0, 0, Math.PI * 2);
      ctx.fill();

      if (spot.kind === 'haystack') {
        ctx.fillStyle = '#e5a935';
        ctx.beginPath();
        ctx.arc(spot.x, spot.y, spot.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffd15c';
        ctx.beginPath();
        ctx.arc(spot.x - 6, spot.y - 8, spot.r * 0.68, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#9c6316';
        ctx.lineWidth = 3;
        ctx.stroke();
        // Straw wisps
        ctx.strokeStyle = '#b8761c';
        ctx.lineWidth = 2;
        for (let a = 0; a < 8; a++) {
          const ang = (a / 8) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(spot.x + Math.cos(ang) * (spot.r - 12), spot.y + Math.sin(ang) * (spot.r - 12));
          ctx.lineTo(spot.x + Math.cos(ang) * (spot.r + 6), spot.y + Math.sin(ang) * (spot.r + 6));
          ctx.stroke();
        }
      } else if (spot.kind === 'barrel') {
        ctx.fillStyle = '#7e4921';
        ctx.beginPath();
        ctx.arc(spot.x, spot.y, spot.r * 0.88, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#383d42';
        ctx.lineWidth = 5;
        ctx.stroke();
      } else {
        ctx.fillStyle = '#a86b32';
        ctx.fillRect(spot.x - 34, spot.y - 34, 68, 68);
        ctx.strokeStyle = '#4e2c11';
        ctx.lineWidth = 4;
        ctx.strokeRect(spot.x - 34, spot.y - 34, 68, 68);
        ctx.beginPath();
        ctx.moveTo(spot.x - 34, spot.y - 34);
        ctx.lineTo(spot.x + 34, spot.y + 34);
        ctx.stroke();
      }

      // Peeking terrified cartoon eyes when Barnaby hides inside!
      if (isOccupied) {
        ctx.fillStyle = '#140c08';
        ctx.fillRect(spot.x - 19, spot.y - 9, 38, 16);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(spot.x - 8, spot.y - 1, 6, 0, Math.PI * 2);
        ctx.arc(spot.x + 8, spot.y - 1, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#111';
        ctx.beginPath();
        ctx.arc(spot.x - 6, spot.y - 1, 2.8, 0, Math.PI * 2);
        ctx.arc(spot.x + 10, spot.y - 1, 2.8, 0, Math.PI * 2);
        ctx.fill();

        this.drawPillTag(ctx, spot.x, spot.y - spot.r - 12, 'HIDDEN! [E]', '#47c974', '#062111');
      } else if (isNear) {
        this.drawPillTag(ctx, spot.x, spot.y - spot.r - 12, '[E] HIDE', '#ffbe3d', '#241307');
      }
      ctx.restore();
    }

    // 4. Roaring 425F Cast-Iron Ovens & Flame Blasts
    for (const oven of hazards.ovens) {
      this.drawOven(ctx, oven, time);
    }

    // 5. Golden Corn & Cranberry Pickups
    for (const p of hazards.pickups) {
      if (p.collected) continue;
      const bob = Math.sin(time * 4.5 + p.x * 0.03) * 4;
      ctx.save();
      ctx.translate(p.x, p.y + bob);
      if (p.kind === 'corn') {
        ctx.fillStyle = '#4e9133';
        ctx.beginPath();
        ctx.ellipse(-6, 4, 10, 14, -0.4, 0, Math.PI * 2);
        ctx.ellipse(6, 4, 10, 14, 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffd43b';
        ctx.beginPath();
        ctx.ellipse(0, -2, 9, 16, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#c48112';
        ctx.lineWidth = 2;
        ctx.stroke();
      } else {
        // Glowing speed cranberry cluster
        ctx.shadowColor = '#ff385c';
        ctx.shadowBlur = 12;
        ctx.fillStyle = '#e0244a';
        ctx.beginPath();
        ctx.arc(-6, 2, 8, 0, Math.PI * 2);
        ctx.arc(6, 2, 8, 0, Math.PI * 2);
        ctx.arc(0, -7, 8.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#ffb3c1';
        ctx.beginPath();
        ctx.arc(-2, -9, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 6. Glowing Freedom Exit Door / Pine-Woods Window at Right End
    this.drawEscapeGoal(ctx, stage, time);
  }

  drawOven(ctx, oven, time) {
    const dir = oven.dir === 'down' ? 1 : -1;
    ctx.save();
    // Cast-iron oven chassis
    const bx = oven.x - 52;
    const by = oven.y - 36;
    ctx.fillStyle = '#262930';
    ctx.fillRect(bx, by, 104, 72);
    ctx.strokeStyle = '#5a6270';
    ctx.lineWidth = 4;
    ctx.strokeRect(bx, by, 104, 72);

    // Glowing firebox window inside oven door
    const hot = oven.blastState !== 'idle';
    ctx.fillStyle = oven.blastState === 'fire' ? '#ff6b1a' : oven.blastState === 'warn' ? '#cc4414' : '#4a1b10';
    ctx.fillRect(bx + 14, by + 16, 76, 36);
    // Oven grill bars
    ctx.strokeStyle = '#1b1d22';
    ctx.lineWidth = 3;
    for (let gx = bx + 26; gx < bx + 86; gx += 15) {
      ctx.beginPath();
      ctx.moveTo(gx, by + 16);
      ctx.lineTo(gx, by + 52);
      ctx.stroke();
    }

    // Thermometer plaque ("OVEN 425F") positioned away from flame mouth so fire never covers it
    const plaqueY = oven.dir === 'down' ? by - 16 : by + 68;
    ctx.fillStyle = hot ? '#ff3b2f' : '#2f3540';
    ctx.fillRect(bx + 4, plaqueY, 96, 20);
    ctx.strokeStyle = '#ffbe3d';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(bx + 4, plaqueY, 96, 20);
    ctx.fillStyle = '#fff5db';
    ctx.font = 'bold 10px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(oven.label, oven.x, plaqueY + 13);

    // Danger Telegraph Strip
    const mouthY = oven.y + dir * 36;
    if (oven.blastState === 'warn') {
      const pulse = 0.25 + Math.sin(time * 24) * 0.15;
      ctx.fillStyle = `rgba(255, 110, 30, ${pulse})`;
      ctx.fillRect(oven.x - 46, dir > 0 ? mouthY : mouthY - 210, 92, 210);
      this.drawPillTag(ctx, oven.x, mouthY + dir * 55, 'HEAT BLAST!', '#ffbe3d', '#291105');
    } else if (oven.blastState === 'fire') {
      // Roaring layered fire jet!
      const len = 215 + Math.sin(time * 32) * 18;
      const grad = ctx.createLinearGradient(oven.x, mouthY, oven.x, mouthY + dir * len);
      grad.addColorStop(0, 'rgba(255, 245, 140, 0.96)');
      grad.addColorStop(0.35, 'rgba(255, 128, 24, 0.92)');
      grad.addColorStop(0.75, 'rgba(232, 42, 22, 0.72)');
      grad.addColorStop(1, 'rgba(232, 42, 22, 0.0)');
      ctx.fillStyle = grad;

      ctx.beginPath();
      ctx.moveTo(oven.x - 36, mouthY);
      ctx.lineTo(oven.x - 54, mouthY + dir * len * 0.78);
      ctx.quadraticCurveTo(oven.x, mouthY + dir * (len + 18), oven.x + 54, mouthY + dir * len * 0.78);
      ctx.lineTo(oven.x + 36, mouthY);
      ctx.closePath();
      ctx.fill();

      // White-hot flame tongues
      ctx.fillStyle = 'rgba(255, 250, 195, 0.85)';
      ctx.beginPath();
      ctx.moveTo(oven.x - 18, mouthY);
      ctx.lineTo(oven.x - 24, mouthY + dir * len * 0.48);
      ctx.lineTo(oven.x, mouthY + dir * len * 0.68);
      ctx.lineTo(oven.x + 24, mouthY + dir * len * 0.48);
      ctx.lineTo(oven.x + 18, mouthY);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  drawEscapeGoal(ctx, stage, time) {
    const gx = stage.length - 36;
    const gy = WORLD_HEIGHT * 0.52;
    ctx.save();

    // Starry moonlit pine-woods portal light streaming onto the floor
    const glow = ctx.createLinearGradient(gx + 36, gy, gx - 240, gy);
    glow.addColorStop(0, 'rgba(130, 255, 180, 0.62)');
    glow.addColorStop(0.45, 'rgba(120, 225, 255, 0.22)');
    glow.addColorStop(1, 'rgba(120, 225, 255, 0.0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.moveTo(gx, gy - 92);
    ctx.lineTo(gx - 240, gy - 155);
    ctx.lineTo(gx - 240, gy + 155);
    ctx.lineTo(gx, gy + 92);
    ctx.closePath();
    ctx.fill();

    // Open window / forest gate frame
    ctx.fillStyle = '#0d2638';
    ctx.fillRect(gx - 12, gy - 98, 56, 196);
    // Pine silhouettes outside the window
    ctx.fillStyle = '#1b5e3c';
    ctx.beginPath();
    ctx.moveTo(gx + 16, gy - 68);
    ctx.lineTo(gx - 4, gy + 16);
    ctx.lineTo(gx + 36, gy + 16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffe999';
    ctx.beginPath();
    ctx.arc(gx + 24, gy - 64, 11, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#6cf09d';
    ctx.lineWidth = 5;
    ctx.strokeRect(gx - 12, gy - 98, 56, 196);

    const bounce = Math.sin(time * 5) * 6;
    this.drawPillTag(ctx, gx - 48 + bounce, gy - 114, `${stage.exitLabel} >>`, '#52e087', '#052212');
    ctx.restore();
  }

  drawFallingLeaves(ctx) {
    ctx.save();
    for (const leaf of this.leaves) {
      ctx.save();
      ctx.translate(leaf.x, leaf.y);
      ctx.rotate(leaf.rot);
      ctx.fillStyle = leaf.color;
      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      ctx.ellipse(0, 0, leaf.size, leaf.size * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  drawPillTag(ctx, x, y, text, bg, fg) {
    ctx.save();
    ctx.font = 'bold 12px Consolas, monospace';
    const w = ctx.measureText(text).width + 18;
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(x - w * 0.5, y - 12, w, 24, 12);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.fillText(text, x, y + 4);
    ctx.restore();
  }
}
