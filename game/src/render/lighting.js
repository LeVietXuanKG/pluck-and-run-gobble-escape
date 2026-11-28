// Volumetric hearth firelight, oven heat-shimmer, harvest sunbeams, dusk cornfield fireflies,
// moonlit pine-woods escape spill, Lockdown alarm border pulse, and warm storybook vignette.

function drawOvenGlows(ctx, ovens, camX, time, shimmer = false) {
  ctx.save(); ctx.translate(-camX, 0);
  for (const oven of ovens) {
    if (oven.blastState === 'idle') continue;
    const dir = oven.dir === 'down' ? 1 : -1, isFire = oven.blastState === 'fire';
    const pulse = 0.88 + Math.sin(time * 22 + oven.x) * 0.12, cy = oven.y + dir * (isFire ? 142 : 95), rad = isFire ? 265 : 185;
    const g = ctx.createRadialGradient(oven.x, cy, 12, oven.x, cy, rad);
    g.addColorStop(0, `rgba(255,168,54,${((isFire ? 0.36 : 0.18) * pulse).toFixed(3)})`);
    g.addColorStop(0.52, `rgba(255,96,28,${((isFire ? 0.17 : 0.08) * pulse).toFixed(3)})`);
    g.addColorStop(1, 'rgba(255,70,20,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(oven.x, cy, rad, 0, Math.PI * 2); ctx.fill();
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
  const m = ctx.createRadialGradient(gx, gy, 18, gx - 120, gy, 420);
  m.addColorStop(0, 'rgba(134,252,216,0.44)'); m.addColorStop(0.48, 'rgba(92,202,255,0.18)'); m.addColorStop(1, 'rgba(72,165,255,0)');
  ctx.fillStyle = m; ctx.beginPath(); ctx.arc(gx - 50, gy, 420, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  drawStorybookVignette(ctx, viewW, viewH, 0.30);
}

export function drawFarmyardAtmosphere(ctx, camX, viewW, viewH, time) {
  ctx.save();
  for (let i = 0; i < 4; i++) {
    const bx = ((i * 390 - camX * 0.28) % (viewW + 460) + (viewW + 460)) % (viewW + 460) - 220;
    const bg = ctx.createLinearGradient(bx, 0, bx + 220, viewH);
    bg.addColorStop(0, 'rgba(255,236,158,0.18)'); bg.addColorStop(0.6, 'rgba(255,202,102,0.07)'); bg.addColorStop(1, 'rgba(255,190,88,0)');
    ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(bx, 0); ctx.lineTo(bx + 135, 0); ctx.lineTo(bx + 340, viewH); ctx.lineTo(bx + 170, viewH); ctx.closePath(); ctx.fill();
  }
  for (let i = 0; i < 22; i++) {
    const mx = ((i * 173 + time * (12 + (i % 4) * 4) - camX * 0.45) % viewW + viewW) % viewW;
    const my = 128 + ((i * 97 + Math.sin(time * 1.4 + i) * 28) % (viewH - 230));
    ctx.fillStyle = `rgba(255,242,180,${(0.24 + 0.18 * Math.sin(time * 3 + i * 1.3)).toFixed(3)})`;
    ctx.beginPath(); ctx.arc(mx, my, 1.8 + (i % 3) * 0.8, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  drawStorybookVignette(ctx, viewW, viewH, 0.24);
}

export function drawCornfieldAtmosphere(ctx, stage, ovens, camX, viewW, viewH, time) {
  ctx.save();
  const dusk = ctx.createLinearGradient(0, 0, viewW, viewH);
  dusk.addColorStop(0, 'rgba(255,174,62,0.16)'); dusk.addColorStop(0.55, 'rgba(232,124,36,0.06)'); dusk.addColorStop(1, 'rgba(84,34,14,0.14)');
  ctx.fillStyle = dusk; ctx.fillRect(0, 0, viewW, viewH);
  for (let i = 0; i < 28; i++) {
    const fx = ((i * 151 + time * (16 + (i % 3) * 6) - camX * 0.5) % viewW + viewW) % viewW;
    const fy = 135 + ((i * 83 + Math.sin(time * 2.2 + i) * 32) % (viewH - 240));
    ctx.fillStyle = `rgba(255,232,116,${(0.42 + 0.34 * Math.sin(time * 4.5 + i)).toFixed(3)})`;
    ctx.beginPath(); ctx.arc(fx, fy, 2.4 + (i % 2), 0, Math.PI * 2); ctx.fill();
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
  ctx.save();
  const isLock = alarm.tier === 'LOCKDOWN', alpha = (isLock ? 0.22 : 0.09) * alarm.pulse;
  const g = ctx.createRadialGradient(viewW * 0.5, viewH * 0.5, Math.min(viewW, viewH) * 0.36, viewW * 0.5, viewH * 0.5, Math.max(viewW, viewH) * 0.72);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, isLock ? `rgba(224,34,24,${alpha.toFixed(3)})` : `rgba(245,148,32,${alpha.toFixed(3)})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, viewW, viewH);
  ctx.restore();
}

function drawStorybookVignette(ctx, viewW, viewH, strength) {
  ctx.save();
  const v = ctx.createRadialGradient(viewW * 0.5, viewH * 0.5, Math.min(viewW, viewH) * 0.38, viewW * 0.5, viewH * 0.5, Math.max(viewW, viewH) * 0.74);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(22,10,4,${strength})`);
  ctx.fillStyle = v; ctx.fillRect(0, 0, viewW, viewH);
  ctx.restore();
}
