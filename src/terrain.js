import {
  W, H, MAT_AIR, MAT_SNOW, MAT_STEEL, MAT_BRIDGE, MAT_WATER, MAT_ONEWAY_R, MAT_ONEWAY_L
} from './constants.js';

export class Terrain {
  constructor() {
    this.mat = new Uint8Array(W * H);
    this.canvas = document.createElement('canvas');
    this.canvas.width = W;
    this.canvas.height = H;
    this.ctx = this.canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled = false;
    this.img = this.ctx.createImageData(W, H);
    this.dirty = true;
  }
  clear() {
    this.mat.fill(MAT_AIR);
    this.img.data.fill(0);
    this.dirty = true;
  }
  inBounds(x, y) { return x >= 0 && x < W && y >= 0 && y < H; }
  get(x, y) {
    x = x | 0; y = y | 0;
    if (!this.inBounds(x, y)) return MAT_AIR;
    return this.mat[y * W + x];
  }
  isSolid(x, y) {
    const m = this.get(x, y);
    return m === MAT_SNOW || m === MAT_STEEL || m === MAT_BRIDGE || m === MAT_ONEWAY_R || m === MAT_ONEWAY_L;
  }
  setPixel(x, y, mat, r, g, b, a = 255) {
    x = x | 0; y = y | 0;
    if (!this.inBounds(x, y)) return;
    this.mat[y * W + x] = mat;
    const o = (y * W + x) * 4;
    this.img.data[o] = r;
    this.img.data[o + 1] = g;
    this.img.data[o + 2] = b;
    this.img.data[o + 3] = a;
    this.dirty = true;
  }
  fillSnowRect(x0, y0, w, h, addIcicles = false) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) {
        if (!this.inBounds(x, y)) continue;
        const depth = y - y0;
        const wave = ((Math.sin(x * 0.35) * 1.6) | 0);
        const bayer = ((x & 1) << 1) | (y & 1);
        const hash = ((x * 73856093) ^ (y * 19349663)) & 15;
        if (depth === 0) {
          this.setPixel(x, y, MAT_SNOW, 245, 250, 255);
        } else if (depth < 4 + (wave & 1)) {
          if (bayer === 0 && depth > 2) this.setPixel(x, y, MAT_SNOW, 198, 224, 248);
          else this.setPixel(x, y, MAT_SNOW, 226, 242, 255);
        } else if (depth < 7 + (wave & 1)) {
          if (bayer === 3) this.setPixel(x, y, MAT_SNOW, 108, 158, 206);
          else this.setPixel(x, y, MAT_SNOW, 138, 186, 230);
        } else if (y === y0 + h - 1) {
          this.setPixel(x, y, MAT_SNOW, 46, 32, 34);
        } else {
          const brick = (((x >> 2) + (y >> 2)) & 1) ? 8 : -6;
          const speck = hash < 2 ? -18 : (hash > 13 ? 16 : 0);
          this.setPixel(x, y, MAT_SNOW, 96 + brick + speck, 62 + (brick >> 1) + (speck >> 1), 54 + (speck >> 1));
        }
      }
    }
    if (addIcicles) {
      for (let x = x0 + 4; x < x0 + w - 4; x += 9) {
        const len = 3 + (((x * 37) >> 2) % 5);
        for (let dy = 0; dy < len; dy++) {
          const wIc = dy < 2 ? 2 : 1;
          for (let dx = 0; dx < wIc; dx++) {
            const col = dx === 0 ? [180, 224, 252] : [116, 170, 220];
            if (this.inBounds(x + dx, y0 + h + dy) && this.get(x + dx, y0 + h + dy) === MAT_AIR) {
              const o = ((y0 + h + dy) * W + (x + dx)) * 4;
              this.img.data[o] = col[0];
              this.img.data[o + 1] = col[1];
              this.img.data[o + 2] = col[2];
              this.img.data[o + 3] = 255;
              this.dirty = true;
            }
          }
        }
      }
    }
  }
  fillSteelRect(x0, y0, w, h) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) {
        if (!this.inBounds(x, y)) continue;
        const bx = (x - x0) % 10;
        const by = (y - y0) % 10;
        let r = 92, g = 108, b = 136;
        if (bx === 0 || by === 0) { r = 160; g = 178; b = 208; }
        else if (bx === 9 || by === 9) { r = 42; g = 52; b = 74; }
        else if ((bx === 2 || bx === 7) && (by === 2 || by === 7)) { r = 34; g = 42; b = 60; }
        else if (bx === by || bx + by === 9) { r = 74; g = 88; b = 114; }
        this.setPixel(x, y, MAT_STEEL, r, g, b);
      }
    }
  }
  fillOneWayRect(x0, y0, w, h, dir = 1) {
    const mat = dir > 0 ? MAT_ONEWAY_R : MAT_ONEWAY_L;
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) {
        if (!this.inBounds(x, y)) continue;
        const lx = (x - x0) % 8;
        const ly = (y - y0) % 8;
        // Crisp pixel chevron pointing right (or left)
        const cy = Math.abs(ly - 3.5);
        const arrowHit = dir > 0
          ? (lx === (5 - (cy | 0)) || lx === (4 - (cy | 0)))
          : (lx === (2 + (cy | 0)) || lx === (3 + (cy | 0)));
        if (arrowHit) this.setPixel(x, y, mat, 255, 209, 102);
        else this.setPixel(x, y, mat, 152, 42, 54);
      }
    }
  }
  fillWaterRect(x0, y0, w, h) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) {
        if (!this.inBounds(x, y)) continue;
        this.mat[y * W + x] = MAT_WATER;
        const o = (y * W + x) * 4;
        this.img.data[o + 3] = 0;
        this.dirty = true;
      }
    }
  }
  carveRect(x0, y0, w, h, bashDir = 0) {
    let carved = 0, hitSteel = false;
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) {
        const m = this.get(x, y);
        if (m === MAT_STEEL) { hitSteel = true; }
        else if (m === MAT_ONEWAY_R && bashDir <= 0) { hitSteel = true; }
        else if (m === MAT_ONEWAY_L && bashDir >= 0) { hitSteel = true; }
        else if (m === MAT_SNOW || m === MAT_BRIDGE || m === MAT_ONEWAY_R || m === MAT_ONEWAY_L) {
          this.setPixel(x, y, MAT_AIR, 0, 0, 0, 0);
          carved++;
        }
      }
    }
    return { carved, hitSteel };
  }
  carveCircle(cx, cy, radius) {
    const r2 = radius * radius;
    let carved = 0;
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        if (dx * dx + dy * dy <= r2) {
          const m = this.get(cx + dx, cy + dy);
          if (m === MAT_SNOW || m === MAT_BRIDGE || m === MAT_ONEWAY_R || m === MAT_ONEWAY_L) {
            this.setPixel(cx + dx, cy + dy, MAT_AIR, 0, 0, 0, 0);
            carved++;
          }
        }
      }
    }
    return carved;
  }
  placeBrick(x0, y0, w, h, stripeFlip) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) {
        if (!this.inBounds(x, y)) continue;
        if (this.get(x, y) === MAT_STEEL) continue;
        const isRed = (((x - x0) >> 1) + stripeFlip) % 2 === 0;
        if (y === y0 + h - 1) {
          if (isRed) this.setPixel(x, y, MAT_BRIDGE, 162, 24, 38);
          else this.setPixel(x, y, MAT_BRIDGE, 186, 200, 224);
        } else {
          if (isRed) this.setPixel(x, y, MAT_BRIDGE, 236, 46, 62);
          else this.setPixel(x, y, MAT_BRIDGE, 250, 252, 255);
        }
      }
    }
  }
  flush() {
    if (this.dirty) {
      this.ctx.putImageData(this.img, 0, 0);
      this.dirty = false;
    }
  }
}

export function createPackBackdrops() {
  return [0, 1, 2].map(packId => {
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  const img = g.createImageData(W, H);
  const d = img.data;

  const palettes = [
    [[22,34,82], [34,50,110], [50,68,136], [68,88,158], [92,114,180], [122,144,202]], // Flurry
    [[16,38,68], [24,56,94],  [36,78,120], [52,102,146],[74,126,170], [104,154,194]], // Blizzard
    [[14,18,52], [22,34,74],  [28,58,92],  [36,88,108], [52,102,132], [78,118,160]]   // Frostbite Aurora
  ];
  const skyBands = palettes[packId];
  const bayer4 = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];

  function px(x, y, r, g2, b) {
    if (x < 0 || x >= W || y < 0 || y >= H) return;
    const o = (y * W + x) * 4;
    d[o] = r; d[o + 1] = g2; d[o + 2] = b; d[o + 3] = 255;
  }

  for (let y = 0; y < H; y++) {
    const t = (y / (H - 1)) * (skyBands.length - 1);
    const bi = Math.min(skyBands.length - 2, t | 0);
    const frac = t - bi;
    for (let x = 0; x < W; x++) {
      const thresh = (bayer4[y & 3][x & 3] + 0.5) / 16;
      const col = frac > thresh ? skyBands[bi + 1] : skyBands[bi];
      px(x, y, col[0], col[1], col[2]);
      // Subtle green pixel aurora ribbon on Frostbite pack
      if (packId === 2) {
        const ay = 34 + ((Math.sin(x * 0.045) * 10) | 0);
        if (Math.abs(y - ay) < 5 && ((x + y) & 1) === 0) {
          px(x, y, 42, 168, 132);
        }
      }
    }
  }

  // Hand-plotted pixel crescent moon
  const mx = 276, my = 24;
  for (let dy = -10; dy <= 10; dy++) {
    for (let dx = -10; dx <= 10; dx++) {
      if (dx * dx + dy * dy <= 88 && (dx - 4) * (dx - 4) + (dy + 2) * (dy + 2) > 70) {
        const hi = dy < 0 && dx < 2;
        px(mx + dx, my + dy, hi ? 255 : 244, hi ? 236 : 202, hi ? 156 : 96);
      }
    }
  }

  // Stepped pixel mountains
  const peaks = [[0,128],[46,86],[96,122],[156,78],[218,118],[274,88],[320,116]];
  for (let x = 0; x < W; x++) {
    let yTop = 120;
    for (let i = 0; i < peaks.length - 1; i++) {
      const [x1, y1] = peaks[i], [x2, y2] = peaks[i + 1];
      if (x >= x1 && x <= x2) { yTop = (y1 + ((y2 - y1) * (x - x1)) / (x2 - x1)) | 0; break; }
    }
    for (let y = yTop; y < H; y++) {
      const depth = y - yTop;
      if (depth < 5 && yTop < 106) px(x, y, 178, 208, 240);
      else if (depth < 8 && yTop < 106 && ((x + y) & 1) === 0) px(x, y, 118, 152, 198);
      else px(x, y, packId === 1 ? 30 : 36, packId === 1 ? 62 : 54, packId === 1 ? 98 : 96);
    }
  }

  // Pixel pine silhouettes
  for (let tx = 8; tx < W; tx += 26) {
    const base = 148 + ((tx * 11) % 16);
    for (let ty = base; ty < base + 14; ty++) { px(tx, ty, 20, 32, 58); px(tx + 1, ty, 20, 32, 58); }
    for (let row = 0; row < 18; row++) {
      const half = ((row % 6) + (row / 5 | 0) * 2) | 0;
      const y = base - 18 + row;
      for (let dx = -half; dx <= half + 1; dx++) {
        if ((row % 6) === 0 && Math.abs(dx) <= 1) px(tx + dx, y, 166, 202, 236);
        else px(tx + dx, y, 22, 44, 74);
      }
    }
  }

  g.putImageData(img, 0, 0);
  return c;
});
}
