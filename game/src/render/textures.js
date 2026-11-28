// Procedural offscreen canvas texture atlas for painterly limestone flagstones,
// autumn meadow grass, furrowed cornfield soil, and warm storybook paper grain.

import { dot, oval, lGrad } from './canvas-kit.js';

export class ProceduralTextureAtlas {
  constructor() { this.patterns = {}; }
  makeTile(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d')); return c; }
  get(ctx, key) {
    if (this.patterns[key]) return this.patterns[key];
    const tile = key === 'kitchenStone' ? this.makeTile(128, 128, (g) => {
      g.fillStyle = '#8b6d50'; g.fillRect(0, 0, 128, 128);
      for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) {
        const x = c * 64, y = r * 64, lt = (r + c) % 2 === 0;
        g.fillStyle = lGrad(g, x, y, x + 64, y + 64, [[0, lt ? '#ead9b8' : '#d2b28b'], [0.55, lt ? '#dec89f' : '#c49f74'], [1, lt ? '#cfb488' : '#b28c61']]);
        g.fillRect(x + 2, y + 2, 60, 60);
        for (let i = 0; i < 18; i++) dot(g, x + 6 + ((i * 29 + r * 17 + c * 23) % 52), y + 6 + ((i * 41 + r * 31 + c * 11) % 52), 3 + (i % 5) * 2.4, i % 2 === 0 ? 'rgba(255,248,228,0.13)' : 'rgba(104,64,34,0.09)');
        g.strokeStyle = lt ? 'rgba(255,252,238,0.44)' : 'rgba(255,236,204,0.26)'; g.lineWidth = 1.4;
        g.beginPath(); g.moveTo(x + 3, y + 60); g.lineTo(x + 3, y + 3); g.lineTo(x + 60, y + 3); g.stroke();
        g.strokeStyle = 'rgba(72,42,20,0.22)'; g.beginPath(); g.moveTo(x + 61, y + 4); g.lineTo(x + 61, y + 61); g.lineTo(x + 4, y + 61); g.stroke();
      }
    }) : key === 'meadowGrass' ? this.makeTile(160, 160, (g) => {
      g.fillStyle = '#6c802d'; g.fillRect(0, 0, 160, 160);
      for (let i = 0; i < 46; i++) oval(g, (i * 53 + 11) % 160, (i * 37 + 19) % 160, 14 + (i % 4) * 7, 6 + (i % 4) * 3, (i % 5) * 0.3, ['rgba(164,186,62,0.16)', 'rgba(72,96,26,0.17)', 'rgba(218,166,56,0.11)'][i % 3]);
      g.strokeStyle = 'rgba(46,72,18,0.34)'; g.lineWidth = 1.5;
      for (let i = 0; i < 28; i++) { const x = (i * 43 + 7) % 156, y = (i * 61 + 13) % 156; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 3, y - 7); g.moveTo(x, y); g.lineTo(x + 3, y - 6); g.stroke(); }
    }) : key === 'cornSoil' ? this.makeTile(160, 128, (g) => {
      g.fillStyle = '#8b5e24'; g.fillRect(0, 0, 160, 128);
      for (let r = 0; r < 4; r++) { g.fillStyle = r % 2 === 0 ? 'rgba(196,142,58,0.22)' : 'rgba(92,54,18,0.22)'; g.fillRect(0, r * 32, 160, 16); g.strokeStyle = 'rgba(64,36,10,0.28)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, r * 32 + 18); g.lineTo(160, r * 32 + 18); g.stroke(); }
      for (let i = 0; i < 36; i++) { g.fillStyle = i % 2 === 0 ? 'rgba(255,212,110,0.18)' : 'rgba(58,32,10,0.2)'; g.fillRect((i * 47 + 9) % 156, (i * 29 + 5) % 124, 8 + (i % 5) * 3, 2); }
    }) : this.makeTile(128, 128, (g) => {
      for (let i = 0; i < 220; i++) { g.fillStyle = i % 2 === 0 ? 'rgba(255,244,216,0.032)' : 'rgba(24,10,4,0.036)'; g.fillRect((i * 73 + 13) % 128, (i * 41 + 29) % 128, 2, 2); }
    });
    return (this.patterns[key] = ctx.createPattern(tile, 'repeat'));
  }
}
