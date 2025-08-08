export class Menu {
  constructor(onStart) {
    this.onStart = onStart;
    this.root = document.createElement('div');
    this.root.className = 'overlay-menu';
    this.root.style.display = 'flex';

    const fixedTitle = document.createElement('div');
    fixedTitle.id = 'gameTitle';
    fixedTitle.className = 'title title-slide';
    fixedTitle.textContent = 'NeoCore Defense';
    document.body.appendChild(fixedTitle);

    this.root.innerHTML = `
      <div id="menu">
        <div id="titleScreen" style="display:flex; flex-direction:column; align-items:center; justify-content:center; gap:0; height:100vh; backdrop-filter: blur(6px);">
          <div class="subtitle" style="margin-top:96px;">Appuyez sur une touche ou cliquez pour commencer</div>
        </div>
        <div id="paramScreen" style="display:none; height:100vh; position:relative;">
          <button class="btn" id="openSettings" style="position:fixed; top:16px; right:16px; z-index:101;">Paramètres</button>
          <div style="position:fixed; left:50%; top:50%; transform:translate(-50%, -50%); z-index:100; height:0;">
            <div class="title" id="gameTitleTarget" style="visibility:hidden;">NeoCore Defense</div>
          </div>
          <div class="ui-panel" style="position:fixed; left:16px; bottom:16px; z-index:101;">
            <div class="rule" style="border-bottom:none;">Meilleur score: <span id="bestScore">0</span></div>
          </div>
          <button class="btn" id="startBtn" style="position:fixed; left:50%; bottom:16px; transform:translateX(-50%); z-index:101;">Jouer</button>
        </div>

        <div id="settingsScreen" style="display:none; height:100vh; position:relative; padding:60px 16px 16px 16px;">
          <div style="position:fixed; top:8px; right:8px;">
            <button class="btn" id="backToMenu">Retour</button>
          </div>
          <div class="title" style="text-align:center;">Paramètres</div>
          <div style="margin-top:16px; display:flex; flex-direction:column; gap:12px;">
            <div class="ui-panel" style="position:static; width:100%;">
              <div class="rule" style="border-bottom:none; color:#90a8c8;">Difficulté</div>
              <div class="rule" style="display:flex; gap:10px;">
                <button class="btn diff" data-d="easy">Facile</button>
                <button class="btn diff selected-for-placement" data-d="normal">Normal</button>
                <button class="btn diff" data-d="hard">Difficile</button>
              </div>
            </div>
            <div class="ui-panel" style="position:static; width:100%;">
              <div class="rule" style="border-bottom:none; color:#607090; font-size:11px;">Plus d’options arrivent bientôt…</div>
            </div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(this.root);
    this.bestScoreEl = this.root.querySelector('#bestScore');
    this.diff = 'normal';
    const diffs = this.root.querySelectorAll('.diff');
    diffs.forEach(btn => btn.addEventListener('click', () => {
      diffs.forEach(b => b.classList.remove('selected-for-placement'));
      btn.classList.add('selected-for-placement');
      this.diff = btn.getAttribute('data-d');
    }));
    this.root.querySelector('#startBtn').addEventListener('click', () => {
      const settings = { difficulty: this.diff };
      const title = document.getElementById('gameTitle');
      if (title) {
        title.style.opacity = '0';
        title.style.transition = 'opacity 400ms ease-out';
        setTimeout(() => title.remove(), 420);
      }
      this.hide();
      if (this.onStart) this.onStart(settings);
    });
    const qs = (sel) => this.root.querySelector(sel);
    const titleScreen = qs('#titleScreen');
    const paramScreen = qs('#paramScreen');
    const settingsScreen = qs('#settingsScreen');

    const toParam = () => {
      const title = document.getElementById('gameTitle');
      const subtitle = this.root.querySelector('#titleScreen .subtitle');
      const target = this.root.querySelector('#gameTitleTarget');
      if (subtitle) subtitle.style.display = 'none';
      paramScreen.style.display = 'block';
      const rectTitle = title.getBoundingClientRect();
      const rectTarget = target.getBoundingClientRect();
      const dy = (rectTarget.top - rectTitle.top);
      title.style.top = `${rectTitle.top}px`;
      title.style.transform = `translate(-50%, 0)`;

      requestAnimationFrame(() => {
        title.style.top = `${rectTitle.top + dy}px`;
      });
      setTimeout(() => { titleScreen.style.display = 'none'; }, 650);
      window.removeEventListener('keydown', onAnyKey);
    };
    const toSettings = () => {
      paramScreen.style.display = 'none';
      settingsScreen.style.display = 'block';
      const title = document.getElementById('gameTitle');
      if (title) title.style.filter = 'blur(6px)';
    };
    const backToMenu = () => {
      settingsScreen.style.display = 'none';
      paramScreen.style.display = 'block';
      const title = document.getElementById('gameTitle');
      if (title) title.style.filter = '';
    };

    const onAnyKey = () => { toParam(); };
    window.addEventListener('keydown', onAnyKey, { once: true });
    window.addEventListener('mousedown', toParam, { once: true });

    qs('#openSettings').addEventListener('click', toSettings);
    qs('#backToMenu').addEventListener('click', backToMenu);

    this.loadBestScore();
  }
  show() { this.root.style.display = 'flex'; }
  hide() { this.root.style.display = 'none'; }
  loadBestScore() {
    const v = parseInt(localStorage.getItem('bestScore')||'0',10);
    this.bestScoreEl.textContent = String(v);
  }
  updateBestScore(score) {
    const cur = parseInt(localStorage.getItem('bestScore')||'0',10);
    if (score > cur) {
      localStorage.setItem('bestScore', String(score));
      this.bestScoreEl.textContent = String(score);
    }
  }
}
