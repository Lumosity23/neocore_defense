import { Vec2 } from '../util/Vec2.js';

import { World, Entity } from '../core/ecs.js';
import { resolvePlayerVsSolids } from './physics.js';
import { Player } from './entities/Player.js';
import { PlayerSystem } from './systems/PlayerSystem.js';
import { WaveSystem } from './systems/WaveSystem.js';
import { EnemySystem } from './systems/EnemySystem.js';
import { ProjectileSystem } from './systems/ProjectileSystem.js';
import { BuildSystem } from './systems/BuildSystem.js';
import { create as createBuilding } from './buildings/index.js';



export class Scene {
  constructor(engine, ui) {
    this.map = { width: 2000, height: 1400, tile: 32 };

    this.engine = engine;
    this.ui = ui;
    this.core = { pos: new Vec2(0, 0), radius: 32, hp: 100, hpMax: 100, fireCooldown: 1.2, cool: 0, range: 120, solid: true };
    this.player = new Player(this.core.pos.x, this.core.pos.y, { w: this.map.tile * (2/3), h: this.map.tile, hpMax: 100, speed: 180 });
    this.camera = { x: 0, y: 0 };
    this.map = { width: 2000, height: 1400, tile: 32 };
    this.credits = 50;
    this.wave = 0;
    this.waveConfig = { baseCount: 6, baseHp: 12, growthCount: 2, growthHp: 4, prepBase: 10, prepInc: 10 };
    this.state = 'prep';
    this.bigTimer = 10;
    this.waveTimer = 0;
    this.waveTimerPhase = 'up';
    this.world = new World();
    this.blocks = [];
    this.buildings = [];
    this.selectedBuild = null;

    this.projectiles = [];
    this.enemies = [];
    this.debug = { hitboxes: true };

    this.waveSystem = new WaveSystem(this);
    this.waveSystem.timer = this.waveSystem.cfg?.prepBase ?? 10;
    this.enemySystem = new EnemySystem(this);
    this.projectileSystem = new ProjectileSystem(this);
    this.playerSystem = new PlayerSystem(this);
    this.buildSystem = new BuildSystem(this);

    this.bindInputs();
    this.centerCore();

    this.ui.updateCredits(this.credits);
    this.ui.updateWave(this.wave);
    this.ui.setWaveState('Préparation');
    this.ui.setBaseHealth(1);

  }

  bindInputs() {
    const isMoveKey = (k) => ['w','a','s','d','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k);
    addEventListener('keydown', (e) => {
      if (isMoveKey(e.key)) e.preventDefault();
      if (e.key === 'g' || e.key === 'G') this.engine.grid.enabled = !this.engine.grid.enabled;
      if (e.key === 'c' || e.key === 'C') this.buildSystem.setEnabled(!this.buildSystem.enabled);
      if (e.key === 'w' || e.key === 'ArrowUp') this.player.input.up = true;
      if (e.key === 's' || e.key === 'ArrowDown') this.player.input.down = true;
      if (e.key === 'a' || e.key === 'ArrowLeft') this.player.input.left = true;
      if (e.key === 'd' || e.key === 'ArrowRight') this.player.input.right = true;
    }, { passive: false });
    addEventListener('keyup', (e) => {
      if (isMoveKey(e.key)) e.preventDefault();
      if (e.key === 'w' || e.key === 'ArrowUp') this.player.input.up = false;
      if (e.key === 's' || e.key === 'ArrowDown') this.player.input.down = false;
      if (e.key === 'a' || e.key === 'ArrowLeft') this.player.input.left = false;
      if (e.key === 'd' || e.key === 'ArrowRight') this.player.input.right = false;
    }, { passive: false });
    this.engine.canvas.addEventListener('click', (e) => { if (this.buildSystem.enabled) this.buildSystem.placeSelected(); else this.placeBlock(e); });
    this.engine.canvas.addEventListener('mousemove', (e) => this.buildSystem.onMouseMove(e));
    this.ui.onSelectBuild = (item) => this.selectBuild(item);
  }

  reset() {
    this.blocks = [];
    this.core.hp = this.core.hpMax;
    this.credits = 50;
    this.wave = 0;
    this.waveConfig = { baseCount: 6, baseHp: 12, growthCount: 2, growthHp: 4, prepBase: 10, prepInc: 10 };
    this.state = 'prep';
    this.bigTimer = 10;
    this.waveTimer = 0;
    this.waveTimerPhase = 'up';
    this.ui.updateCredits(this.credits);
    this.ui.updateWave(this.wave);
    this.ui.setWaveState('Préparation');
    this.ui.setBaseHealth(this.core.hp / this.core.hpMax);
    notify('Réinitialisé', 'info');
  }

  selectBuild(kind) {
    this.selectedBuild = kind;
    this.ui.highlightBuild(kind);
  }

  canAfford(cost) { return this.credits >= cost; }



  centerCore() {
    const w = this.engine.canvas.clientWidth;
    const h = this.engine.canvas.clientHeight;
    const t = this.map.tile;
    // Position du noyau au centre de l'écran
    // this.core.pos = new Vec2(Math.round((w/2)/t)*t, Math.round((h/2)/t)*t);
    
    // Position du joueur sur le noyau (0,0)
    if (!this.player || !this.player.pos) {
      this.player = new Player(0, 0, { w: this.map.tile * (2/3), h: this.map.tile, hpMax: 100, speed: 180 });
    } else {
      this.player.pos.x = 0;
      this.player.pos.y = 0;
    }
    
    this.camera.x = this.core.pos.x - w / 2;
    this.camera.y = this.core.pos.y - h / 2;
  }

  onResize(w, h) {
    this.centerCore();
  }

  placeBlock(e) {
    if (!this.selectedBuild) return;
    const rect = this.engine.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left + this.camera.x;
    const y = e.clientY - rect.top + this.camera.y;
    const t = this.map.tile; const p = new Vec2(Math.round(x / t) * t, Math.round(y / t) * t);
    const cost = this.selectedBuild === 'wall' ? 5 : 10;
    if (!this.canAfford(cost)) { notify('Fonds insuffisants', 'warning'); return; }
    const ent = new Entity(this.selectedBuild, p.x, p.y, { w: this.map.tile, h: this.map.tile, solid: true });
    this.world.add(ent);
    if (this.selectedBuild === 'turret') {
      const b = createBuilding('turret', p.x, p.y, { w: this.map.tile, h: this.map.tile, id: ent.id });
      this.buildings.push(b);
    } else {
      this.blocks.push({ x: p.x, y: p.y, kind: this.selectedBuild, id: ent.id });
    }
    this.credits -= cost;
    this.ui.updateCredits(this.credits);
    this.ui.showMoney(this.credits);
    notify(`Placé: ${this.selectedBuild}`, 'success');
  }




  damageCore(amount) {
    this.core.hp = Math.max(0, this.core.hp - amount);
    this.ui.setBaseHealth(this.core.hp / this.core.hpMax);
    if (amount > 0) this.ui.borderEffect('player-damage');
  }

  spawnWave() {
    const wc = this.waveConfig;
    const n = wc.baseCount + (this.wave-1) * wc.growthCount;
    const hp = wc.baseHp + (this.wave-1) * wc.growthHp;
    const cx = this.core.pos.x;
    const cy = this.core.pos.y;
    for (let i = 0; i < n; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = 320 + Math.random() * 220;
      const x = cx + Math.cos(angle) * dist;
      const y = cy + Math.sin(angle) * dist;
      this.enemies.push({ x, y, r: 10, speed: 40 + Math.random()*30, hp });
    }
  }

  update(dt) {
    this.playerSystem.update(dt);
    const coreEnt = { aabb: () => ({ x: this.core.pos.x - this.core.radius, y: this.core.pos.y - this.core.radius, w: this.core.radius*2, h: this.core.radius*2 }) };
    const solids = [...this.world.solids(), coreEnt];
    resolvePlayerVsSolids(this.player, solids, (s)=> s===coreEnt);



    const w = this.engine.canvas.clientWidth;
    const h = this.engine.canvas.clientHeight;
    this.camera.x = this.player.pos.x - w / 2;
    this.camera.y = this.player.pos.y - h / 2;

    this.waveSystem.update(dt);
    this.projectileSystem.update(dt);
    this.enemySystem.update(dt);


  }

  render(ctx) {
    const vw = this.engine.canvas.clientWidth;
    const vh = this.engine.canvas.clientHeight;
    ctx.save();

    ctx.fillStyle = '#0e0f18';
    ctx.fillRect(0, 0, vw, vh);

    ctx.save();
    ctx.translate(-this.camera.x, -this.camera.y);

    ctx.save();
    ctx.fillStyle = '#22cc66';
    ctx.beginPath();
    ctx.arc(this.core.pos.x, this.core.pos.y, this.core.radius, 0, Math.PI*2);
    ctx.fill();
    ctx.restore();

    this.enemySystem.render(ctx);
    this.projectileSystem.render(ctx);
    this.buildSystem.render(ctx);
    this.playerSystem.render(ctx);
    this.playerSystem.render(ctx);

    const t = this.map.tile;
    if (this.engine.grid.enabled) {
      ctx.strokeStyle = 'rgba(120,160,220,0.18)';
      ctx.lineWidth = 1;
      const startX = Math.floor((this.camera.x) / t) * t - t * 2;
      const endX = Math.ceil((this.camera.x + vw) / t) * t + t * 2;
      const startY = Math.floor((this.camera.y) / t) * t - t * 2;
      const endY = Math.ceil((this.camera.y + vh) / t) * t + t * 2;
      for (let x = startX; x <= endX; x += t) { ctx.beginPath(); ctx.moveTo(x + 0.5, startY); ctx.lineTo(x + 0.5, endY); ctx.stroke(); }
      for (let y = startY; y <= endY; y += t) { ctx.beginPath(); ctx.moveTo(startX, y + 0.5); ctx.lineTo(endX, y + 0.5); ctx.stroke(); }
    }



    for (const b of this.buildings) {
      b.update?.(1/60, this);
      b.render(ctx, this);
    }

    for (const b of this.blocks) {
      const t2 = this.map.tile;
      const x = b.x - t2/2;
      const y = b.y - t2/2;
      if (b.kind === 'wall') {
        ctx.save();
        ctx.fillStyle = '#0f1524';
        ctx.fillRect(x, y, t2, t2);
        const pad = 6;
        ctx.fillStyle = '#1d2a48';
        ctx.fillRect(x+pad, y+pad, t2-2*pad, t2-2*pad);
        ctx.strokeStyle = 'rgba(120,170,240,0.25)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x+pad, y+pad + (t2-2*pad)/2);
        ctx.lineTo(x+t2-pad, y+pad + (t2-2*pad)/2);
        ctx.moveTo(x+pad + (t2-2*pad)/2, y+pad);
        ctx.lineTo(x+pad + (t2-2*pad)/2, y+t2-pad);
        ctx.stroke();
        ctx.restore();
      } else {
        b.update?.(1/60, this);
        b.render(ctx, this);
      }
    }


    ctx.restore();
  }

  inspectAt(e) {
    const rect = this.engine.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left + this.camera.x;
    const y = e.clientY - rect.top + this.camera.y;
    for (const b of this.buildings) {
      const a = b.aabb();
      if (x >= a.x && x <= a.x+a.w && y >= a.y && y <= a.y+a.h) {
        this.inspectPanel.open(b);
        return;
      }
    }
  }
}
