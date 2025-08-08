export class Engine {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.running = false;
    this.last = 0;
    this.scene = null;
    this.grid = { enabled: false, size: 32, offsetX: 16, offsetY: 16 };
    addEventListener('resize', () => this.resize());
    this.resize();
  }
  setScene(scene) { this.scene = scene; }
  start() { if (!this.running) { this.running = true; requestAnimationFrame(t => this.loop(t)); } }
  stop() { this.running = false; }
  resize() {
    const dpr = devicePixelRatio || 1;
    const rect = this.canvas.getBoundingClientRect();
    this.canvas.width = Math.floor(rect.width * dpr);
    this.canvas.height = Math.floor(rect.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (this.scene && this.scene.onResize) this.scene.onResize(rect.width, rect.height);
  }
  loop(t) {
    const dt = (t - this.last) / 1000 || 0;
    this.last = t;
    if (this.scene) {
      this.scene.update(dt);
      this.ctx.clearRect(0, 0, this.canvas.clientWidth, this.canvas.clientHeight);
      this.scene.render(this.ctx);
      if (this.grid.enabled) this.drawGrid(this.ctx);
    }
    if (this.running) requestAnimationFrame(tt => this.loop(tt));
  }
  drawGrid(ctx) {
    const sz = this.grid.size;
    const ox = this.grid.offsetX - (this.scene ? this.scene.camera.x % sz : 0);
    const oy = this.grid.offsetY - (this.scene ? this.scene.camera.y % sz : 0);
    ctx.save();
    ctx.strokeStyle = 'rgba(120,160,220,0.15)';
    ctx.lineWidth = 1;
    for (let x = ox; x < this.canvas.clientWidth; x += sz) { ctx.beginPath(); ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, this.canvas.clientHeight); ctx.stroke(); }
    for (let y = oy; y < this.canvas.clientHeight; y += sz) { ctx.beginPath(); ctx.moveTo(0, y + 0.5); ctx.lineTo(this.canvas.clientWidth, y + 0.5); ctx.stroke(); }
    ctx.restore();
  }
}
