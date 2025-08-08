import { createEnemy } from '../entities/Enemy.js';

export class WaveSystem {
  constructor(scene, config = {}) {
    this.scene = scene;
    this.wave = 0;
    this.state = 'prep';
    this.timer = config.prepBase ?? 10;
    this.cfg = Object.assign({ baseCount: 6, growthCount: 2, baseHp: 12, growthHp: 4, prepBase: 10, prepInc: 10 }, config);
  }

  startNextWave() {
    this.state = 'wave';
    this.wave += 1;
    this.scene.ui.updateWave?.(this.wave);
    this.scene.ui.setWaveInProgress?.(true);
    this.scene.ui.flashWaveStart?.();

    const n = this.cfg.baseCount + (this.wave - 1) * this.cfg.growthCount;
    const hp = this.cfg.baseHp + (this.wave - 1) * this.cfg.growthHp;
    const cx = this.scene.core.pos.x, cy = this.scene.core.pos.y;
    for (let i = 0; i < n; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = 320 + Math.random() * 220;
      const x = cx + Math.cos(angle) * dist;
      const y = cy + Math.sin(angle) * dist;
      this.scene.enemies.push(createEnemy('basic', x, y, { hp }));
    }
  }

  update(dt) {
    if (this.state === 'prep') {
      this.timer -= dt;
      this.scene.ui.setBigTimer?.(Math.ceil(this.timer));
      if (this.timer <= 0) this.startNextWave();
      return;
    }
    if (this.state === 'wave') {
      if (this.scene.enemies.length === 0) {
        this.state = 'prep';
        this.timer = (this.cfg.prepBase + this.wave * this.cfg.prepInc);
        this.scene.ui.setWaveInProgress?.(false);
        this.scene.ui.setWaveState?.('Préparation');
        this.scene.ui.setBigTimer?.(Math.ceil(this.timer));
      }
    }
  }
}
