import { notify } from './notify.js';
import { GameStats } from './GameStats.js';

export class UI {
  constructor() {
    this.$ = (id) => document.getElementById(id);
    this.e = {
      credits: this.$('credits'),
      wave: this.$('wave'),
      waveTimer: this.$('waveTimer'),
      bigTimerOverlay: this.$('bigWaveTimerOverlay'),
      bigCountdown: this.$('bigWaveCountdown'),
      waveStatusOverlay: this.$('waveStatusOverlay'),
      gameBorder: document.getElementById('gameScreenBorderEffect'),
      baseHealth: this.$('baseHealth'),
      baseHealthFill: this.$('baseHealthFill'),
      baseHealthText: this.$('baseHealthText'),
      buildPanel: this.$('buildPanel'),
      buildItemsContainer: this.$('buildItemsContainer'),
    };
    this.bindButtons();
    this.setBaseHealth(1);
    this.bindPause();
    this.initScoreHud();
    this.initPlayerHealthBar();
    this.gameStats = new GameStats();
  }


  bindButtons() {
    document.querySelectorAll('.build-item').forEach(el => {
      el.addEventListener('click', () => {
        const item = el.getAttribute('data-item');
        this.highlightBuild(item);
        if (this.onSelectBuild) this.onSelectBuild(item);
      });
    });
  }

  toggleBuildPanel() {
    const show = this.e.buildPanel.style.display !== 'block';
    this.e.buildPanel.style.display = show ? 'block' : 'none';
  }

  initScoreHud() {
    const wrap = document.createElement('div');
    wrap.style.position = 'fixed';
    wrap.style.top = '8px';
    wrap.style.left = '8px';
    wrap.style.zIndex = '60';
    wrap.style.fontFamily = "'Orbitron', monospace";
    wrap.style.color = '#a0c0ff';
    wrap.style.textShadow = '0 0 6px rgba(160,192,255,0.4)';

    const score = document.createElement('div');
    score.style.fontSize = '36px';
    score.textContent = 'Score: 0';
    wrap.appendChild(score);

    const money = document.createElement('div');
    money.style.fontSize = '22px';
    money.style.marginTop = '2px';
    money.textContent = '$ 0';
    wrap.appendChild(money);

    document.body.appendChild(wrap);
    this.e.scoreHud = score;
    this.e.moneyHud = money;
  }

  formatScore(n) {
    const units = ['','k','M','B','T'];
    let i = 0; let v = n;
    while (v >= 1000 && i < units.length-1) { v /= 1000; i++; }
    const s = v >= 100 ? Math.round(v) : v >= 10 ? v.toFixed(1) : v.toFixed(2);
    return s.replace(/\.0+$/,'') + units[i];
  }

  showScore(n) {
    if (!this.e.scoreHud) return;
    this.e.scoreHud.textContent = `Score: ${this.formatScore(n)}`;
  }
  showMoney(n) {
    if (!this.e.moneyHud) return;
    this.e.moneyHud.textContent = `$ ${this.formatScore(n)}`;
  }

  initPlayerHealthBar() {
    const wrap = document.createElement('div');
    wrap.style.position = 'fixed';
    wrap.style.left = '50%';
    wrap.style.bottom = '12px';
    wrap.style.transform = 'translateX(-50%)';
    wrap.style.width = '220px';
    wrap.style.height = '16px';
    wrap.style.background = 'rgba(25,30,45,0.85)';
    wrap.style.border = '1px solid rgba(70, 90, 120, 0.6)';
    wrap.style.borderRadius = '6px';
    wrap.style.padding = '2px';

    const fill = document.createElement('div');
    fill.style.height = '100%';
    fill.style.width = '100%';
    fill.style.background = 'linear-gradient(90deg,#44dd88,#22aa66)';
    fill.style.borderRadius = '4px';

    const txt = document.createElement('div');
    txt.style.position = 'absolute';
    txt.style.left = '0';
    txt.style.top = '0';
    txt.style.width = '100%';
    txt.style.height = '100%';
    txt.style.display = 'flex';
    txt.style.alignItems = 'center';
    txt.style.justifyContent = 'center';
    txt.style.fontFamily = "'Orbitron', monospace";
    txt.style.fontSize = '10px';
    txt.style.fontWeight = 'bold';
    txt.style.color = '#ffffff';
    txt.style.textShadow = '1px 1px 1px rgba(0,0,0,0.8)';

    wrap.appendChild(fill);
    wrap.appendChild(txt);
    document.body.appendChild(wrap);
    this.e.playerHpBar = { wrap, fill, txt };
    this.setPlayerHealth(1);
  }

  setPlayerHealth(r) {
    if (!this.e.playerHpBar) return;
    const pct = Math.round(r * 100);
    this.e.playerHpBar.fill.style.width = pct + '%';
    this.e.playerHpBar.txt.textContent = pct + '%';
  }

  bindPause() {
    const btnPause = document.getElementById('btnPause');
    const overlay = document.getElementById('pauseOverlay');
    const btnResume = document.getElementById('btnResume');
    const btnRestart = document.getElementById('btnRestart');
    const btnQuit = document.getElementById('btnQuit');
    btnPause?.addEventListener('click', () => { overlay.style.display = 'flex'; });
    btnResume?.addEventListener('click', () => { overlay.style.display = 'none'; });
    btnRestart?.addEventListener('click', () => {
      const c = document.getElementById('confirmOverlay');
      const msg = document.getElementById('confirmMessage');
      const yes = document.getElementById('confirmYes');
      const no = document.getElementById('confirmNo');
      if (!c) return;
      msg.textContent = 'Voulez-vous relancer une nouvelle partie ?';
      c.style.display = 'flex';
      const close = () => { c.style.display = 'none'; yes.onclick = null; no.onclick = null; };
      yes.onclick = () => { close(); overlay.style.display = 'none'; const g = window.__GAME__; if (g?.scene && g?.engine) { g.scene.reset(); g.engine.start(); } };
      no.onclick = () => { close(); };
    });
    btnQuit?.addEventListener('click', () => {
      const pause = document.getElementById('pauseOverlay');
      if (pause) pause.style.display = 'none';
      
      // Stop the game engine
      if (window.__GAME__?.engine) {
        window.__GAME__.engine.stop();
      }
      
      // Show the main menu
      if (window.__MENU__) {
        window.__MENU__.show();
        // Reset to title screen (like when opening the game)
        const menuRoot = document.querySelector('.overlay-menu');
        if (menuRoot) {
          const titleScreen = menuRoot.querySelector('#titleScreen');
          const paramScreen = menuRoot.querySelector('#paramScreen');
          const settingsScreen = menuRoot.querySelector('#settingsScreen');
          if (titleScreen) {
            titleScreen.style.display = 'flex';
            const subtitle = titleScreen.querySelector('.subtitle');
            if (subtitle) subtitle.style.display = 'block';
          }
          if (paramScreen) paramScreen.style.display = 'none';
          if (settingsScreen) settingsScreen.style.display = 'none';
          
          // Recreate the title if it was removed
          if (!document.getElementById('gameTitle')) {
            const title = document.createElement('div');
            title.id = 'gameTitle';
            title.className = 'title title-slide';
            title.textContent = 'NeoCore Defense';
            document.body.appendChild(title);
          }
        }
        
        // Rebind the start triggers
        const menu = window.__MENU__;
        const onAnyKey = () => { 
          const paramScreen = document.querySelector('#paramScreen');
          if (paramScreen) paramScreen.style.display = 'block'; 
        };
        window.addEventListener('keydown', onAnyKey, { once: true });
        window.addEventListener('mousedown', onAnyKey, { once: true });
      }
    });
  }

  highlightBuild(item) {
    document.querySelectorAll('.build-item').forEach(el => el.classList.remove('selected-for-placement'));
    const target = document.querySelector(`.build-item[data-item="${item}"]`);
    if (target) target.classList.add('selected-for-placement');
  }

  updateCredits(v) {}
  updateWave(v) {}

  setWaveState(text) { this.e.waveTimer.textContent = text; }
  setBigTimer(v) {
    this.e.bigTimerOverlay.style.display = 'flex';
    this.e.bigCountdown.textContent = String(v);
    const overlay = this.e.bigTimerOverlay;
    if (v <= 10) overlay.classList.add('big-countdown-emphasis'); else overlay.classList.remove('big-countdown-emphasis');
  }
  setWaveInProgress(isIn) {
    const id = this.e.waveTimer;
    if (isIn) {
      id.classList.add('wave-in-progress-text');
      this.e.waveStatusOverlay.style.display = 'block';
      this.e.waveStatusOverlay.style.animation = 'fadeInThenOutWaveStatus 1.8s ease-out forwards';
      this.e.bigTimerOverlay.style.display = 'none';
      id.textContent = 'Vague en cours';
    } else {
      id.classList.remove('wave-in-progress-text');
      this.e.bigTimerOverlay.style.display = 'flex';
      id.textContent = 'Préparation';
    }
  }

  flashWaveStart() {
    this.e.gameBorder.className = 'wave-start-flash';
    setTimeout(() => { this.e.gameBorder.className = ''; }, 520);
  }

  borderEffect(cls) {
    this.e.gameBorder.className = cls;
    if (cls === 'player-damage') setTimeout(() => { this.e.gameBorder.className = ''; }, 520);
  }

  setBaseHealth(ratio) {
    const pct = Math.round(ratio * 100);
    const c = this.e.baseHealth;
    const fill = this.e.baseHealthFill;
    this.e.baseHealthText.textContent = `${pct}%`;
    fill.style.width = `${Math.max(0, Math.min(100, pct))}%`;

    c.classList.remove('medium-health-bg', 'low-health-bg');
    fill.classList.remove('medium-health-fill', 'low-health-fill');

    if (pct > 60) {
      c.classList.remove('medium-health-bg', 'low-health-bg');
    } else if (pct > 30) {
      c.classList.add('medium-health-bg');
      fill.classList.add('medium-health-fill');
    } else {
      c.classList.add('low-health-bg');
      fill.classList.add('low-health-fill');
    }
  }
}
