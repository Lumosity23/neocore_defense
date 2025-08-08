import { create as createBuilding } from '../buildings/index.js';
import { Vec2 } from '../../util/Vec2.js';

export class BuildSystem {
  constructor(scene) {
    this.scene = scene;
    this.enabled = false;
    this.catalog = [
      { key: 'wall', name: 'Mur', cost: 5, size: 32 },
      { key: 'turret', name: 'Tourelle', cost: 10, size: 32, renderDistance: 260 },
    ];
    this.selected = null;
    this.mouse = { x: 0, y: 0 };
    this.sidebar = null;
  }

  initUI() {
    const panel = document.getElementById('buildPanel');
    const items = document.querySelectorAll('#buildItemsContainer .build-item');
    items.forEach(el => {
      el.addEventListener('click', () => {
        const key = el.getAttribute('data-item');
        const found = this.catalog.find(i => i.key === key);
        if (found) this.selected = found;
      });
    });
    this.sidebar = panel;
  }

  setEnabled(on) {
    this.enabled = on;
    const border = document.getElementById('gameScreenBorderEffect');
    if (on) {
      this.initUI();
      this.scene.ui.gameStats.show('Mode Construction', 'build-mode', 0);
      border.className = 'build-mode-border';
      border.style.display = 'block';
    } else {
      this.scene.ui.gameStats.hide();
      border.className = '';
      border.style.display = 'none';
      this.selected = null;
    }
    const panel = document.getElementById('buildPanel');
    if (panel) panel.style.display = on ? 'block' : 'none';
  }

  onMouseMove(e) {
    if (!this.enabled) return;
    const rect = this.scene.engine.canvas.getBoundingClientRect();
    this.mouse.x = e.clientX - rect.left + this.scene.camera.x;
    this.mouse.y = e.clientY - rect.top + this.scene.camera.y;
  }

  gridSnap(x, y) {
    const t = this.scene.map.tile;
    return new Vec2(Math.round(x / t) * t, Math.round(y / t) * t);
  }

  canPlaceAt(x, y, size) {
    const t = size;
    const a = { x: x - t/2, y: y - t/2, w: t, h: t };
    for (const s of this.scene.world.solids()) {
      const b = s.aabb();
      if (a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y) return false;
    }
    return true;
  }

  placeSelected() {
    if (!this.enabled || !this.selected) return;
    const s = this.selected;
    const pos = this.gridSnap(this.mouse.x, this.mouse.y);
    if (!this.canPlaceAt(pos.x, pos.y, s.size)) return;
    if (this.scene.credits < s.cost) return;
    const ent = this.scene.world.addEntity?.(s.key, pos.x, pos.y, { w: s.size, h: s.size });
    if (!ent) {
      const e = new (function(){})(); // fallback to index factory
    }
    const idEnt = this.scene.world.add(new (function(){})()); // keep solids API stable if needed
    if (s.key === 'turret') {
      const b = createBuilding('turret', pos.x, pos.y, { w: s.size, h: s.size });
      this.scene.buildings.push(b);
    } else {
      this.scene.blocks.push({ x: pos.x, y: pos.y, kind: s.key, id: idEnt?.id });
    }
    this.scene.credits -= s.cost;
    this.scene.ui.updateCredits?.(this.scene.credits);
    this.scene.ui.showMoney?.(this.scene.credits);
  }

  update(dt) {}

  render(ctx) {
    if (!this.enabled) return;
    const item = this.selected;
    if (!item) return;
    const pos = this.gridSnap(this.mouse.x, this.mouse.y);
    const can = this.canPlaceAt(pos.x, pos.y, item.size) && this.scene.credits >= item.cost;
    ctx.save();
    ctx.globalAlpha = 0.6;
    ctx.fillStyle = can ? 'rgba(0,200,160,0.6)' : 'rgba(255,80,80,0.6)';
    ctx.fillRect(pos.x - item.size/2, pos.y - item.size/2, item.size, item.size);
    ctx.restore();

    if (item.renderDistance) {
      ctx.save();
      ctx.strokeStyle = 'rgba(0,200,255,0.7)';
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, item.renderDistance, 0, Math.PI*2);
      ctx.stroke();
      ctx.restore();
    }
  }
}
