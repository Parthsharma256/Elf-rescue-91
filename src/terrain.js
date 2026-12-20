import { W, H, MAT_AIR, MAT_SNOW, MAT_STEEL, MAT_BRIDGE, MAT_WATER } from './constants.js';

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
    return m === MAT_SNOW || m === MAT_STEEL || m === MAT_BRIDGE;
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
  flush() {
    if (this.dirty) {
      this.ctx.putImageData(this.img, 0, 0);
      this.dirty = false;
    }
  }
}

export function createPackBackdrops() {
  return [0].map(() => {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    const img = g.createImageData(W, H);
    const d = img.data;
    const skyBands = [[22,34,82], [34,50,110], [50,68,136], [68,88,158], [92,114,180], [122,144,202]];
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
      }
    }
    g.putImageData(img, 0, 0);
    return c;
  });
}
