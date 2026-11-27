// Warm hearth firelight, golden-hour sunbeams, moonlit escape spill, and subtle storybook vignette.

export function drawKitchenAtmosphere(ctx, stage, ovens, camX, viewW, viewH, time) {
  ctx.save();
  ctx.translate(-camX, 0);

  // Flickering warm radial hearth firelight spilling across kitchen tiles from every active oven
  for (const oven of ovens) {
    if (oven.blastState === 'idle') continue;
    const dir = oven.dir === 'down' ? 1 : -1;
    const isFire = oven.blastState === 'fire';
    const pulse = 0.88 + Math.sin(time * 22 + oven.x) * 0.12;
    const cx = oven.x;
    const cy = oven.y + dir * (isFire ? 135 : 90);
    const rad = isFire ? 245 : 165;

    const grad = ctx.createRadialGradient(cx, cy, 12, cx, cy, rad);
    grad.addColorStop(0, `rgba(255, 168, 56, ${(isFire ? 0.34 : 0.18) * pulse})`);
    grad.addColorStop(0.55, `rgba(255, 96, 28, ${(isFire ? 0.15 : 0.08) * pulse})`);
    grad.addColorStop(1, 'rgba(255, 70, 20, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cool moonlit forest air streaming inward through the right-hand Freedom Window
  const gx = stage.length - 28;
  const gy = viewH * 0.52;
  const moonGrad = ctx.createRadialGradient(gx, gy, 16, gx - 95, gy, 340);
  moonGrad.addColorStop(0, 'rgba(138, 245, 210, 0.34)');
  moonGrad.addColorStop(0.5, 'rgba(98, 198, 255, 0.14)');
  moonGrad.addColorStop(1, 'rgba(72, 165, 255, 0)');
  ctx.fillStyle = moonGrad;
  ctx.beginPath();
  ctx.arc(gx - 40, gy, 340, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  drawStorybookVignette(ctx, viewW, viewH, 0.36);
}

export function drawFarmyardAtmosphere(ctx, camX, viewW, viewH, time) {
  ctx.save();
  // Diagonal late-afternoon golden-hour harvest sunbeams
  for (let i = 0; i < 4; i++) {
    const bx = ((i * 390 - camX * 0.28) % (viewW + 460) + (viewW + 460)) % (viewW + 460) - 220;
    const beamGrad = ctx.createLinearGradient(bx, 0, bx + 220, viewH);
    beamGrad.addColorStop(0, 'rgba(255, 230, 148, 0.14)');
    beamGrad.addColorStop(0.6, 'rgba(255, 202, 102, 0.06)');
    beamGrad.addColorStop(1, 'rgba(255, 190, 88, 0)');
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(bx, 0);
    ctx.lineTo(bx + 125, 0);
    ctx.lineTo(bx + 320, viewH);
    ctx.lineTo(bx + 165, viewH);
    ctx.closePath();
    ctx.fill();
  }

  // Sunlit drifting harvest pollen / golden dust motes
  for (let i = 0; i < 20; i++) {
    const mx = ((i * 173 + time * (12 + (i % 4) * 4) - camX * 0.45) % viewW + viewW) % viewW;
    const my = 120 + ((i * 97 + Math.sin(time * 1.4 + i) * 28) % (viewH - 220));
    const alpha = 0.24 + 0.18 * Math.sin(time * 3 + i * 1.3);
    ctx.fillStyle = `rgba(255, 240, 175, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(mx, my, 1.8 + (i % 3) * 0.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  drawStorybookVignette(ctx, viewW, viewH, 0.28);
}

export function drawBarnAtmosphere(ctx, stage, ovens, camX, viewW, viewH, time) {
  ctx.save();
  ctx.translate(-camX, 0);
  for (const oven of ovens) {
    if (oven.blastState === 'idle') continue;
    const dir = oven.dir === 'down' ? 1 : -1;
    const grad = ctx.createRadialGradient(oven.x, oven.y + dir * 110, 14, oven.x, oven.y + dir * 110, 210);
    grad.addColorStop(0, 'rgba(255, 152, 48, 0.28)');
    grad.addColorStop(1, 'rgba(255, 92, 24, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(oven.x, oven.y + dir * 110, 210, 0, Math.PI * 2);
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
    Math.min(viewW, viewH) * 0.34,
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
