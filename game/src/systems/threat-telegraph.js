// Fair narrow-escape telegraph system: renders floor blast-zone scorch brackets for warming ovens,
// incoming carving-knife danger arcs, and screen-edge alert chevrons for off-screen chasing farmers.

export class ThreatTelegraphSystem {
  drawWorldTelegraphs(ctx, hazards, time) {
    ctx.save();
    for (const oven of hazards.ovens) {
      const dir = oven.dir === 'down' ? 1 : -1;
      const mouthY = oven.y + dir * 38;
      // Permanent subtle scorch shadow on floor tiles showing exact blast lane width
      const sg = ctx.createLinearGradient(0, mouthY, 0, mouthY + dir * 215);
      sg.addColorStop(0, 'rgba(34, 14, 6, 0.34)');
      sg.addColorStop(0.75, 'rgba(34, 14, 6, 0.14)');
      sg.addColorStop(1, 'rgba(34, 14, 6, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.ellipse(oven.x, mouthY + dir * 96, 46, 102, 0, 0, Math.PI * 2);
      ctx.fill();

      if (oven.blastState === 'warn') {
        const pulse = 0.55 + Math.sin(time * 24) * 0.35;
        ctx.strokeStyle = `rgba(255, 206, 72, ${pulse.toFixed(3)})`;
        ctx.lineWidth = 3;
        ctx.setLineDash([10, 7]);
        ctx.strokeRect(oven.x - 46, dir > 0 ? mouthY : mouthY - 210, 92, 210);
        ctx.setLineDash([]);
      }
    }

    for (const k of hazards.knives) {
      if (k.mode === 'throw') {
        ctx.strokeStyle = 'rgba(255, 92, 72, 0.34)';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([8, 8]);
        ctx.beginPath();
        ctx.moveTo(k.x - k.spanX * 0.5, k.y);
        ctx.lineTo(k.x + k.spanX * 0.5, k.y);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
    ctx.restore();
  }

  drawEdgeWarnings(ctx, farmers, hazards, camX, viewW, time) {
    ctx.save();
    const pulse = 0.72 + Math.sin(time * 16) * 0.25;
    for (const f of farmers) {
      if (f.defeated || f.state !== 'CHASE') continue;
      const sx = f.x - camX;
      if (sx < 18 || sx > viewW - 18) {
        this.drawChevron(ctx, sx < 18 ? 30 : viewW - 30, Math.max(150, Math.min(640, f.y)), sx < 18 ? -1 : 1, 'JED!', '#e0352b', pulse);
      }
    }
    for (const k of hazards.knives) {
      if (k.mode !== 'throw') continue;
      const sx = k.cx - camX;
      if (sx > viewW - 14 && sx < viewW + 240) {
        this.drawChevron(ctx, viewW - 30, Math.max(150, Math.min(640, k.cy)), 1, 'KNIFE!', '#ff922b', pulse);
      }
    }
    ctx.restore();
  }

  drawChevron(ctx, x, y, dir, label, color, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.strokeStyle = '#fff5dc';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.font = '900 11px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('!', x, y + 4);
    ctx.font = 'bold 9px Consolas, monospace';
    ctx.fillText(label, x - dir * 2, y + 30);
    ctx.restore();
  }
}
