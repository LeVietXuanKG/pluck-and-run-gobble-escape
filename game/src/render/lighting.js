// Volumetric hearth firelight, oven heat-shimmer, harvest sunbeams, dusk fireflies,
// moonlit pine-woods escape spill, Lockdown alarm pulse, and warm storybook vignette.

import { dot, lGrad, rGrad } from './canvas-kit.js';

function drawOvenGlows(ctx, ovens, camX, time, shimmer = false) {
  ctx.save(); ctx.translate(-camX, 0);
  for (const oven of ovens) {
    if (oven.blastState === 'idle') continue;
    const dir = oven.dir === 'down' ? 1 : -1, isFire = oven.blastState === 'fire';
    const pulse = 0.88 + Math.sin(time * 22 + oven.x) * 0.12, cy = oven.y + dir * (isFire ? 142 : 95), rad = isFire ? 265 : 185;
    dot(ctx, oven.x, cy, rad, rGrad(ctx, oven.x, cy, 12, oven.x, cy, rad, [
      [0, `rgba(255,168,54,${((isFire ? 0.36 : 0.18) * pulse).toFixed(3)})`],
      [0.52, `rgba(255,96,28,${((isFire ? 0.17 : 0.08) * pulse).toFixed(3)})`], [1, 'rgba(255,70,20,0)'],
    ]));
    if (shimmer && isFire) {
      ctx.strokeStyle = 'rgba(255,232,164,0.24)'; ctx.lineWidth = 2.2;
      for (let w = -1; w <= 1; w++) {
        const sx = oven.x + w * 28, base = oven.y + dir * 136;
        ctx.beginPath(); ctx.moveTo(sx, base);
        ctx.quadraticCurveTo(sx + Math.sin(time * 12 + w) * 9, base + dir * 42, sx - Math.sin(time * 10 + w) * 7, base + dir * 86); ctx.stroke();
      }
    }
  }
  ctx.restore();
}

export function drawKitchenAtmosphere(ctx, stage, ovens, camX, viewW, viewH, time) {
  drawOvenGlows(ctx, ovens, camX, time, true);
  ctx.save(); ctx.translate(-camX, 0);
  const gx = stage.length - 28, gy = viewH * 0.52;
  dot(ctx, gx - 50, gy, 420, rGrad(ctx, gx, gy, 18, gx - 120, gy, 420, [[0, 'rgba(134,252,216,0.44)'], [0.48, 'rgba(92,202,255,0.18)'], [1, 'rgba(72,165,255,0)']]));
  ctx.restore();
  drawStorybookVignette(ctx, viewW, viewH, 0.30);
}

export function drawFarmyardAtmosphere(ctx, camX, viewW, viewH, time) {
  ctx.save();
  for (let i = 0; i < 4; i++) {
    const bx = ((i * 390 - camX * 0.28) % (viewW + 460) + (viewW + 460)) % (viewW + 460) - 220;
    ctx.fillStyle = lGrad(ctx, bx, 0, bx + 220, viewH, [[0, 'rgba(255,236,158,0.18)'], [0.6, 'rgba(255,202,102,0.07)'], [1, 'rgba(255,190,88,0)']]);
    ctx.beginPath(); ctx.moveTo(bx, 0); ctx.lineTo(bx + 135, 0); ctx.lineTo(bx + 340, viewH); ctx.lineTo(bx + 170, viewH); ctx.closePath(); ctx.fill();
  }
  for (let i = 0; i < 22; i++) {
    const mx = ((i * 173 + time * (12 + (i % 4) * 4) - camX * 0.45) % viewW + viewW) % viewW;
    const my = 128 + ((i * 97 + Math.sin(time * 1.4 + i) * 28) % (viewH - 230));
    dot(ctx, mx, my, 1.8 + (i % 3) * 0.8, `rgba(255,242,180,${(0.24 + 0.18 * Math.sin(time * 3 + i * 1.3)).toFixed(3)})`);
  }
  ctx.restore();
  drawStorybookVignette(ctx, viewW, viewH, 0.24);
}

export function drawCornfieldAtmosphere(ctx, stage, ovens, camX, viewW, viewH, time) {
  ctx.save();
  ctx.fillStyle = lGrad(ctx, 0, 0, viewW, viewH, [[0, 'rgba(255,174,62,0.16)'], [0.55, 'rgba(232,124,36,0.06)'], [1, 'rgba(84,34,14,0.14)']]);
  ctx.fillRect(0, 0, viewW, viewH);
  for (let i = 0; i < 28; i++) {
    const fx = ((i * 151 + time * (16 + (i % 3) * 6) - camX * 0.5) % viewW + viewW) % viewW;
    const fy = 135 + ((i * 83 + Math.sin(time * 2.2 + i) * 32) % (viewH - 240));
    dot(ctx, fx, fy, 2.4 + (i % 2), `rgba(255,232,116,${(0.42 + 0.34 * Math.sin(time * 4.5 + i)).toFixed(3)})`);
  }
  ctx.restore();
  drawOvenGlows(ctx, ovens, camX, time, true);
  drawStorybookVignette(ctx, viewW, viewH, 0.28);
}

export function drawBarnAtmosphere(ctx, stage, ovens, camX, viewW, viewH, time) {
  drawOvenGlows(ctx, ovens, camX, time, false);
  drawStorybookVignette(ctx, viewW, viewH, 0.32);
}

export function drawAlarmOverlay(ctx, viewW, viewH, alarm) {
  if (!alarm || alarm.tier === 'CALM' || alarm.pulse <= 0.01) return;
  const isLock = alarm.tier === 'LOCKDOWN', alpha = (isLock ? 0.22 : 0.09) * alarm.pulse;
  ctx.fillStyle = rGrad(ctx, viewW * 0.5, viewH * 0.5, Math.min(viewW, viewH) * 0.36, viewW * 0.5, viewH * 0.5, Math.max(viewW, viewH) * 0.72, [
    [0, 'rgba(0,0,0,0)'], [1, isLock ? `rgba(224,34,24,${alpha.toFixed(3)})` : `rgba(245,148,32,${alpha.toFixed(3)})`],
  ]);
  ctx.fillRect(0, 0, viewW, viewH);
}

function drawStorybookVignette(ctx, viewW, viewH, strength) {
  ctx.fillStyle = rGrad(ctx, viewW * 0.5, viewH * 0.5, Math.min(viewW, viewH) * 0.38, viewW * 0.5, viewH * 0.5, Math.max(viewW, viewH) * 0.74, [[0, 'rgba(0,0,0,0)'], [1, `rgba(22,10,4,${strength})`]]);
  ctx.fillRect(0, 0, viewW, viewH);
}
