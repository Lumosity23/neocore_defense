export class SkinManager {
  constructor() { this.cache = new Map(); }
  get(kind, level=1, branch=null) {
    if (kind === 'turret') return this.load('assets/turret.svg');
    return null;
  }
  load(src) {
    if (this.cache.has(src)) return this.cache.get(src);
    const img = new Image(); img.src = src; this.cache.set(src, img); return img;
  }
}
