export class InspectPanel {
  constructor() {
    this.root = document.createElement('div');
    this.root.className = 'ui-panel';
    this.root.style.right = '10px';
    this.root.style.top = '60px';
    this.root.style.width = '240px';
    this.root.style.display = 'none';
    document.body.appendChild(this.root);
    this.entity = null;
  }
  open(entity) {
    this.entity = entity;
    this.render();
    this.root.style.display = 'block';
  }
  close() { this.root.style.display = 'none'; this.entity = null; }
  render() {
    if (!this.entity) return;
    const e = this.entity;
    this.root.innerHTML = `
      <div class="panel-title">${e.kind.toUpperCase()}</div>
      <div class="rule">Niveau: <strong>${e.level}</strong></div>
      <div class="rule">PV: <strong>${e.hp}/${e.hpMax}</strong></div>
      ${e.kind==='turret'?`<div class="rule">Portée: <strong>${e.range}</strong></div>
      <div class="rule">Cadence: <strong>${e.cooldown}s</strong></div>`:''}
      <div style="display:flex; gap:8px; justify-content:center; margin-top:8px;">
        <button class="btn" id="btnSell">Vendre</button>
        <button class="btn" id="btnClose">Fermer</button>
      </div>
    `;
    this.root.querySelector('#btnClose').onclick = () => this.close();
    this.root.querySelector('#btnSell').onclick = () => { if (this.onSell) this.onSell(e); };
  }
}
