// Fair narrow-escape telegraph system: floor blast-zone scorch lanes, glowing danger brackets,
// warning chevrons for roasting ovens, knife throw trajectories, and off-screen alert indicators.

export class ThreatTelegraphSystem {
  drawWorldTelegraphs(ctx, hazards, time) {
    ctx.save();
    for (const oven of hazards.ovens) {
      const dir = oven.dir === 'down' ? 1 : -1, mouthY = oven.y + dir * 40;
      const laneTop = dir > 0 ? mouthY : mouthY - 216, isFire = oven.blastState === 'fire', isWarn = oven.blastState === 'warn';
      const sg = ctx.createLinearGradient(0, mouthY, 0, mouthY + dir * 220);
      sg.addColorStop(0, isFire ? 'rgba(64,16,4,0.50)' : 'rgba(34,14,6,0.34)');
      sg.addColorStop(0.75, 'rgba(34,14,6,0.14)'); sg.addColorStop(1, 'rgba(34,14,6,0)');
      ctx.fillStyle = sg; ctx.beginPath(); ctx.ellipse(oven.x, mouthY + dir * 102, 50, 108, 0, 0, Math.PI * 2); ctx.fill();

      const alpha = isFire ? 0.68 : isWarn ? 0.58 + Math.sin(time * 24) * 0.34 : 0.24;
      ctx.strokeStyle = isFire ? `rgba(255,114,52,${alpha.toFixed(3)})` : isWarn ? `rgba(255,214,72,${alpha.toFixed(3)})` : `rgba(110,48,22,${alpha.toFixed(3)})`;
      ctx.lineWidth = isFire || isWarn ? 3 : 2; ctx.setLineDash([10, 7]);
      ctx.strokeRect(oven.x - 48, laneTop, 96, 216); ctx.setLineDash([]);
      if (isWarn || isFire) {
        const tipY = mouthY + dir * 194;
        ctx.strokeStyle = isFire ? 'rgba(255,228,128,0.72)' : 'rgba(255,210,76,0.85)'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(oven.x - 20, tipY - dir * 10); ctx.lineTo(oven.x, tipY); ctx.lineTo(oven.x + 20, tipY - dir * 10); ctx.stroke();
      }
    }
    for (const k of hazards.knives) {
      if (k.mode !== 'throw') continue;
      ctx.strokeStyle = 'rgba(255,86,62,0.44)'; ctx.lineWidth = 3; ctx.setLineDash([9, 8]);
      ctx.beginPath(); ctx.moveTo(k.x - k.spanX * 0.5, k.y); ctx.lineTo(k.x + k.spanX * 0.5, k.y); ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.restore();
  }

  drawEdgeWarnings(ctx, farmers, hazards, camX, viewW, time) {
    ctx.save();
    const pulse = 0.74 + Math.sin(time * 16) * 0.24;
    for (const f of farmers) {
      if (f.defeated || f.state !== 'CHASE') continue;
      const sx = f.x - camX;
      if (sx < 18 || sx > viewW - 18) this.drawChevron(ctx, sx < 18 ? 30 : viewW - 30, Math.max(150, Math.min(640, f.y)), sx < 18 ? -1 : 1, 'JED!', '#e0352b', pulse);
    }
    for (const k of hazards.knives) {
      if (k.mode !== 'throw') continue;
      const sx = k.cx - camX;
      if (sx > viewW - 14 && sx < viewW + 240) this.drawChevron(ctx, viewW - 30, Math.max(150, Math.min(640, k.cy)), 1, 'KNIFE!', '#ff922b', pulse);
    }
    ctx.restore();
  }

  drawChevron(ctx, x, y, dir, label, color, alpha) {
    ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = color; ctx.strokeStyle = '#fff5dc'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(x, y, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = '900 12px Consolas, monospace'; ctx.textAlign = 'center'; ctx.fillText('!', x, y + 4);
    ctx.font = 'bold 9.5px Consolas, monospace'; ctx.fillText(label, x - dir * 2, y + 31);
    ctx.restore();
  }
}
