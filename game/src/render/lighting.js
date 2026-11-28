// Warm hearth firelight, oven heat-shimmer waves, harvest sunbeams, dusk cornfield glow,
// moonlit pine-woods escape spill, and subtle storybook vignette.

export function drawKitchenAtmosphere(ctx, stage, ovens, camX, viewW, viewH, time) {
  ctx.save();
  ctx.translate(-camX, 0);

  // Flickering warm radial hearth firelight & subtle heat-shimmer arcs from active ovens
  for (const oven of ovens) {
    if (oven.blastState === 'idle') continue;
    const dir = oven.dir === 'down' ? 1 : -1;
    const isFire = oven.blastState === 'fire';
    const pulse = 0.88 + Math.sin(time * 22 + oven.x) * 0.12;
    const cx = oven.x;
    const cy = oven.y + dir * (isFire ? 145 : 95);
    const rad = isFire ? 260 : 170;

    const grad = ctx.createRadialGradient(cx, cy, 12, cx, cy, rad);
    grad.addColorStop(0, `rgba(255, 168, 56, ${(isFire ? 0.34 : 0.18) * pulse})`);
    grad.addColorStop(0.55, `rgba(255, 96, 28, ${(isFire ? 0.16 : 0.08) * pulse})`);
    grad.addColorStop(1, 'rgba(255, 70, 20, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.fill();

    if (isFire) {
      ctx.strokeStyle = 'rgba(255, 224, 152, 0.22)';
      ctx.lineWidth = 2;
      for (let w = -1; w <= 1; w++) {
        const sx = oven.x + w * 26;
        const base = oven.y + dir * 135;
        ctx.beginPath();
        ctx.moveTo(sx, base);
        ctx.quadraticCurveTo(sx + Math.sin(time * 12 + w) * 9, base + dir * 40, sx - Math.sin(time * 10 + w) * 7, base + dir * 82);
        ctx.stroke();
      }
    }
  }

  // Cool moonlit forest air streaming inward through the right-hand Freedom Window
  const gx = stage.length - 28;
  const gy = viewH * 0.52;
  const moonGrad = ctx.createRadialGradient(gx, gy, 18, gx - 100, gy, 360);
  moonGrad.addColorStop(0, 'rgba(138, 245, 210, 0.36)');
  moonGrad.addColorStop(0.5, 'rgba(98, 198, 255, 0.15)');
  moonGrad.addColorStop(1, 'rgba(72, 165, 255, 0)');
  ctx.fillStyle = moonGrad;
  ctx.beginPath();
  ctx.arc(gx - 42, gy, 360, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  drawStorybookVignette(ctx, viewW, viewH, 0.34);
}

export function drawFarmyardAtmosphere(ctx, camX, viewW, viewH, time) {
  ctx.save();
  // Diagonal late-afternoon golden-hour harvest sunbeams
  for (let i = 0; i < 4; i++) {
    const bx = ((i * 390 - camX * 0.28) % (viewW + 460) + (viewW + 460)) % (viewW + 460) - 220;
    const beamGrad = ctx.createLinearGradient(bx, 0, bx + 220, viewH);
    beamGrad.addColorStop(0, 'rgba(255, 232, 152, 0.15)');
    beamGrad.addColorStop(0.6, 'rgba(255, 202, 102, 0.06)');
    beamGrad.addColorStop(1, 'rgba(255, 190, 88, 0)');
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(bx, 0);
    ctx.lineTo(bx + 130, 0);
    ctx.lineTo(bx + 335, viewH);
    ctx.lineTo(bx + 170, viewH);
    ctx.closePath();
    ctx.fill();
  }

  // Sunlit drifting harvest pollen & golden dust motes
  for (let i = 0; i < 22; i++) {
    const mx = ((i * 173 + time * (12 + (i % 4) * 4) - camX * 0.45) % viewW + viewW) % viewW;
    const my = 128 + ((i * 97 + Math.sin(time * 1.4 + i) * 28) % (viewH - 230));
    const alpha = 0.24 + 0.18 * Math.sin(time * 3 + i * 1.3);
    ctx.fillStyle = `rgba(255, 240, 175, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(mx, my, 1.8 + (i % 3) * 0.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  drawStorybookVignette(ctx, viewW, viewH, 0.26);
}

export function drawCornfieldAtmosphere(ctx, stage, ovens, camX, viewW, viewH, time) {
  ctx.save();
  // Warm amber sunset wash over Scarecrow Cornfield
  const dusk = ctx.createLinearGradient(0, 0, viewW, viewH);
  dusk.addColorStop(0, 'rgba(255, 166, 56, 0.14)');
  dusk.addColorStop(0.55, 'rgba(232, 118, 34, 0.05)');
  dusk.addColorStop(1, 'rgba(84, 34, 14, 0.14)');
  ctx.fillStyle = dusk;
  ctx.fillRect(0, 0, viewW, viewH);

  // Drifting amber harvest fireflies
  for (let i = 0; i < 24; i++) {
    const fx = ((i * 151 + time * (16 + (i % 3) * 6) - camX * 0.5) % viewW + viewW) % viewW;
    const fy = 135 + ((i * 83 + Math.sin(time * 2.2 + i) * 32) % (viewH - 240));
    const glow = 0.35 + 0.3 * Math.sin(time * 4.5 + i);
    ctx.fillStyle = `rgba(255, 226, 108, ${glow.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(fx, fy, 2.2 + (i % 2), 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.translate(-camX, 0);
  for (const oven of ovens) {
    if (oven.blastState === 'idle') continue;
    const dir = oven.dir === 'down' ? 1 : -1;
    const grad = ctx.createRadialGradient(oven.x, oven.y + dir * 115, 14, oven.x, oven.y + dir * 115, 220);
    grad.addColorStop(0, 'rgba(255, 164, 52, 0.32)');
    grad.addColorStop(1, 'rgba(255, 86, 20, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(oven.x, oven.y + dir * 115, 220, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  drawStorybookVignette(ctx, viewW, viewH, 0.32);
}

export function drawBarnAtmosphere(ctx, stage, ovens, camX, viewW, viewH, time) {
  ctx.save();
  ctx.translate(-camX, 0);
  for (const oven of ovens) {
    if (oven.blastState === 'idle') continue;
    const dir = oven.dir === 'down' ? 1 : -1;
    const grad = ctx.createRadialGradient(oven.x, oven.y + dir * 115, 14, oven.x, oven.y + dir * 115, 225);
    grad.addColorStop(0, 'rgba(255, 152, 48, 0.30)');
    grad.addColorStop(1, 'rgba(255, 92, 24, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(oven.x, oven.y + dir * 115, 225, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  drawStorybookVignette(ctx, viewW, viewH, 0.34);
}

function drawStorybookVignette(ctx, viewW, viewH, strength) {
  ctx.save();
  const vig = ctx.createRadialGradient(
    viewW * 0.5,
    viewH * 0.5,
    Math.min(viewW, viewH) * 0.36,
    viewW * 0.5,
    viewH * 0.5,
    Math.max(viewW, viewH) * 0.72,
  );
  vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vig.addColorStop(1, `rgba(22, 10, 4, ${strength})`);
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, viewW, viewH);
  ctx.restore();
}
