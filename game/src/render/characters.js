// Expressive cartoon character art: Barnaby the Turkey, Farmer Jed (with searchlight vision cone),
// gleaming Carving Knives with danger arcs, and flying feathers/embers.

export function drawFarmerVisionCone(ctx, farmer) {
  ctx.save();
  ctx.translate(farmer.x, farmer.y);
  ctx.rotate(farmer.angle);

  const range = farmer.visionRange;
  const spread = 0.68;
  const grad = ctx.createRadialGradient(0, 0, 12, 0, 0, range);
  if (farmer.state === 'CHASE') {
    grad.addColorStop(0, 'rgba(255, 56, 46, 0.44)');
    grad.addColorStop(1, 'rgba(255, 56, 46, 0.02)');
  } else if (farmer.state === 'SEARCH') {
    grad.addColorStop(0, 'rgba(255, 190, 50, 0.42)');
    grad.addColorStop(1, 'rgba(255, 190, 50, 0.02)');
  } else {
    grad.addColorStop(0, 'rgba(255, 224, 120, 0.30)');
    grad.addColorStop(1, 'rgba(255, 224, 120, 0.02)');
  }

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, range, -spread, spread);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = farmer.state === 'CHASE' ? 'rgba(255, 85, 70, 0.65)' : 'rgba(255, 210, 95, 0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

export function drawTurkey(ctx, turkey, time) {
  if (turkey.hiddenIn) return;
  if (turkey.invulnTimer > 0 && Math.floor(time * 16) % 2 === 0) return;

  ctx.save();
  // Ground shadow shrinks when Barnaby jumps high!
  const shadowScale = Math.max(0.45, 1 - turkey.z / 160);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
  ctx.beginPath();
  ctx.ellipse(turkey.x, turkey.y + 18, 24 * shadowScale, 11 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(turkey.x, turkey.y - turkey.z);
  const bob = turkey.z > 1 ? 0 : Math.abs(Math.sin(turkey.runCycle)) * -5;
  ctx.translate(0, bob);
  ctx.scale(turkey.facing * 1.24, 1.24);

  // Dash speed trail aura
  if (turkey.dashTimer > 0 || turkey.speedBoostTimer > 0) {
    ctx.fillStyle = 'rgba(255, 190, 61, 0.28)';
    ctx.beginPath();
    ctx.ellipse(-18, 0, 34, 22, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Running orange legs & claws
  const legA = Math.sin(turkey.runCycle) * 11;
  ctx.strokeStyle = '#f59f1d';
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, 12); ctx.lineTo(-4 + legA, 24);
  ctx.moveTo(6, 12); ctx.lineTo(6 - legA, 24);
  ctx.stroke();

  // Iconic Fanned Autumn Tail Feathers (7 bold overlapping plumes!)
  const tailColors = ['#b82924', '#e8681f', '#ffbe3d', '#9e3819', '#e8681f', '#ffbe3d', '#b82924'];
  for (let i = 0; i < 7; i++) {
    const ang = -2.45 + (i / 6) * 1.9 + Math.sin(time * 9 + i) * 0.05;
    ctx.save();
    ctx.translate(-10, -2);
    ctx.rotate(ang);
    ctx.fillStyle = tailColors[i];
    ctx.beginPath();
    ctx.ellipse(22, 0, 18, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff0c4';
    ctx.beginPath();
    ctx.ellipse(33, 0, 5, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3d190b';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.restore();
  }

  // Plump chestnut turkey body
  ctx.fillStyle = '#7d3a1a';
  ctx.beginPath();
  ctx.ellipse(0, 2, 21, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#331508';
  ctx.lineWidth = 2.6;
  ctx.stroke();

  // Warm breast highlight
  ctx.fillStyle = '#a8552a';
  ctx.beginPath();
  ctx.ellipse(6, 4, 12, 10, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Flapping wing!
  ctx.save();
  const flapAng = turkey.z > 2 ? -0.85 + Math.sin(time * 28) * 0.45 : Math.sin(turkey.runCycle) * 0.2;
  ctx.translate(-2, 0);
  ctx.rotate(flapAng);
  ctx.fillStyle = '#5c260f';
  ctx.beginPath();
  ctx.ellipse(-4, 4, 14, 8, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2d1106';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // Proud head, bright yellow beak, crimson wattle & snood
  ctx.fillStyle = '#8b411d';
  ctx.beginPath();
  ctx.arc(16, -12, 11.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#331508';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Yellow beak
  ctx.fillStyle = '#ffd43b';
  ctx.beginPath();
  ctx.moveTo(25, -15);
  ctx.lineTo(36, -11);
  ctx.lineTo(25, -7);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#754c08';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Signature bobbing crimson snood & wattle!
  ctx.fillStyle = '#e62632';
  ctx.beginPath();
  ctx.ellipse(24, -4, 4.5, 8.5, 0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(27, -14, 3.5, 6, -0.35, 0, Math.PI * 2);
  ctx.fill();

  // Expressive wide cartoon eye
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(19, -15, 5.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#140c08';
  ctx.beginPath();
  ctx.arc(20.6, -15, 2.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // Comic emote speech bubble above Barnaby
  if (turkey.emote) {
    drawComicBubble(ctx, turkey.x, turkey.y - turkey.z - 46, turkey.emote, '#fff5db', '#2c1307');
  }
}

export function drawFarmer(ctx, farmer, time) {
  ctx.save();
  // Ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
  ctx.beginPath();
  ctx.ellipse(farmer.x, farmer.y + 24, 26, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  const facing = Math.cos(farmer.angle) >= 0 ? 1 : -1;
  const stride = Math.sin(farmer.stepPhase) * 9;
  const bounce = Math.abs(Math.cos(farmer.stepPhase)) * -4;

  ctx.translate(farmer.x, farmer.y + bounce);
  ctx.scale(facing * 1.22, 1.22);

  // Heavy boots
  ctx.fillStyle = '#2e1b10';
  ctx.beginPath();
  ctx.ellipse(-7 + stride, 24, 9, 6, 0, 0, Math.PI * 2);
  ctx.ellipse(8 - stride, 24, 9, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Plaid shirt torso + blue denim overalls
  ctx.fillStyle = '#c43429';
  ctx.beginPath();
  ctx.roundRect(-19, -12, 38, 32, 10);
  ctx.fill();
  ctx.fillStyle = '#2c5382';
  ctx.beginPath();
  ctx.roundRect(-16, -2, 32, 23, 7);
  ctx.fill();
  // Overall straps & brass buttons
  ctx.fillRect(-13, -12, 6, 14);
  ctx.fillRect(7, -12, 6, 14);
  ctx.fillStyle = '#ffd43b';
  ctx.beginPath();
  ctx.arc(-10, 0, 2.6, 0, Math.PI * 2);
  ctx.arc(10, 0, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1b110b';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(-19, -12, 38, 32);

  // Waving Carving Knife in forward hand!
  ctx.save();
  const knifeSwing = farmer.state === 'CHASE' ? Math.sin(time * 16) * 0.45 : 0.1;
  ctx.translate(18, -2);
  ctx.rotate(-0.45 + knifeSwing);
  ctx.fillStyle = '#5c3118';
  ctx.fillRect(0, -4, 14, 8);
  ctx.fillStyle = '#e5eef5';
  ctx.beginPath();
  ctx.moveTo(14, -6);
  ctx.lineTo(44, -2);
  ctx.lineTo(40, 7);
  ctx.lineTo(14, 6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#3b4a57';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // Glowing Brass Lantern in back hand
  ctx.save();
  ctx.translate(-22, 4);
  ctx.shadowColor = '#ffbe3d';
  ctx.shadowBlur = 14;
  ctx.fillStyle = '#ffe066';
  ctx.fillRect(-5, -6, 10, 14);
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#6b4316';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(-5, -6, 10, 14);
  ctx.restore();

  // Stern face + bushy handlebar mustache
  ctx.fillStyle = '#f2c19c';
  ctx.beginPath();
  ctx.arc(0, -21, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#402212';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Angry eyes & eyebrows
  ctx.fillStyle = '#1a100a';
  ctx.beginPath();
  ctx.arc(5, -22, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#4d2b16';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -28); ctx.lineTo(10, -25);
  ctx.stroke();

  // Big handlebar mustache
  ctx.fillStyle = '#5e3419';
  ctx.beginPath();
  ctx.ellipse(5, -14, 11, 4.5, 0.1, 0, Math.PI * 2);
  ctx.fill();

  // Wide Golden Straw Hat + Crimson Band
  ctx.fillStyle = '#ebb646';
  ctx.beginPath();
  ctx.ellipse(0, -32, 27, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#855712';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.fillStyle = '#f0c45d';
  ctx.beginPath();
  ctx.arc(0, -34, 14, Math.PI, 0);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#d93025';
  ctx.fillRect(-13, -36, 26, 4.5);

  ctx.restore();

  // Alert / Search Comic Indicator above Farmer Jed
  if (farmer.state === 'CHASE') {
    drawComicBubble(ctx, farmer.x, farmer.y - 66, `! ${farmer.shout || 'SPOTTED!'}`, '#e03528', '#ffffff');
  } else if (farmer.state === 'SEARCH') {
    drawComicBubble(ctx, farmer.x, farmer.y - 66, '? SEARCHING...', '#ffbe3d', '#241205');
  }
}

export function drawCarvingKnife(ctx, knife, time) {
  ctx.save();
  // Telegraph track line so dodges & jumps feel fair and readable
  if (knife.mode === 'sweep') {
    ctx.strokeStyle = 'rgba(255, 84, 70, 0.28)';
    ctx.lineWidth = 4;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(knife.x, knife.y - knife.ampY);
    ctx.lineTo(knife.x, knife.y + knife.ampY);
    ctx.stroke();
    ctx.setLineDash([]);
  } else if (knife.mode === 'spin') {
    ctx.strokeStyle = 'rgba(255, 84, 70, 0.25)';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.arc(knife.x, knife.y, knife.radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
  ctx.beginPath();
  ctx.ellipse(knife.cx, knife.cy + 16, 26, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(knife.cx, knife.cy);
  ctx.rotate(knife.rot);

  // Gleaming steel slash motion arc
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 34, -0.7, 0.7);
  ctx.stroke();

  // Wooden riveted handle
  ctx.fillStyle = '#5e2e14';
  ctx.beginPath();
  ctx.roundRect(-34, -7, 22, 14, 4);
  ctx.fill();
  ctx.fillStyle = '#ffd43b';
  ctx.beginPath();
  ctx.arc(-28, 0, 2.2, 0, Math.PI * 2);
  ctx.arc(-19, 0, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // Razor-sharp gleaming carving blade
  const bladeGrad = ctx.createLinearGradient(-12, -12, 38, 12);
  bladeGrad.addColorStop(0, '#cfdbe6');
  bladeGrad.addColorStop(0.5, '#ffffff');
  bladeGrad.addColorStop(1, '#9ab0c4');
  ctx.fillStyle = bladeGrad;
  ctx.beginPath();
  ctx.moveTo(-12, -10);
  ctx.lineTo(38, -2);
  ctx.quadraticCurveTo(26, 11, -12, 10);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2c3a47';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Specular glint flash
  if (Math.sin(time * 9 + knife.x) > 0.2) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(18, -3, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawParticles(ctx, particles) {
  for (const pt of particles) {
    const life = 1 - pt.age / pt.maxAge;
    ctx.save();
    ctx.globalAlpha = Math.max(0, life);
    ctx.translate(pt.x, pt.y);
    ctx.rotate(pt.rot);
    ctx.fillStyle = pt.color;
    if (pt.kind === 'feather') {
      ctx.beginPath();
      ctx.ellipse(0, 0, pt.size * 1.4, pt.size * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, pt.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawComicBubble(ctx, x, y, text, bg, fg) {
  ctx.save();
  ctx.font = 'bold 12px Consolas, monospace';
  const w = ctx.measureText(text).width + 20;
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(x - w * 0.5, y - 14, w, 26, 10);
  ctx.fill();
  ctx.strokeStyle = '#1f1008';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Speech triangle pointer
  ctx.beginPath();
  ctx.moveTo(x - 6, y + 12);
  ctx.lineTo(x, y + 19);
  ctx.lineTo(x + 6, y + 12);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.fillText(text, x, y + 3);
  ctx.restore();
}
