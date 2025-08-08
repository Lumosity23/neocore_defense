
export class GameStats {
  constructor() {
    this.container = document.createElement('div');
    this.container.id = 'gameStatsBanner';
    this.container.className = 'game-stats-banner';
    document.body.appendChild(this.container);
    this.hide();
  }

  show(text, state, duration = 0) {
    this.container.textContent = text;
    this.container.className = 'game-stats-banner'; // Reset classes
    this.container.classList.add('visible', `state-${state}`);
    this.container.style.display = 'block';

    if (duration > 0) {
      setTimeout(() => this.hide(), duration);
    }
  }

  hide() {
    this.container.style.display = 'none';
    this.container.classList.remove('visible');
  }
}
