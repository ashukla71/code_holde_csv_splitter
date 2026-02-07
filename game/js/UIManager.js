/**
 * UIManager.js — HTML overlay UI for menus, HUD, and game-over screen.
 */
export class UIManager {
  constructor(container) {
    this.container = container;
    this._buildUI();
    this.onPlay = null;
    this.onRestart = null;
    this.onRevive = null;
    this.onToggleSound = null;
  }

  _buildUI() {
    // Overlay container
    this.overlay = document.createElement('div');
    this.overlay.id = 'ui-overlay';
    this.overlay.innerHTML = `
      <style>
        #ui-overlay {
          position: absolute; top: 0; left: 0; right: 0; bottom: 0;
          pointer-events: none; z-index: 100;
          font-family: 'Segoe UI', Arial, sans-serif;
          user-select: none; -webkit-user-select: none;
        }

        /* ── HUD ── */
        #hud {
          position: absolute; top: 0; left: 0; right: 0;
          display: none; padding: 12px 16px;
        }
        #hud-score {
          text-align: center; font-size: 28px; font-weight: 900;
          color: #fff; text-shadow: 0 2px 8px rgba(0,0,0,0.5);
        }
        #hud-stack {
          position: absolute; right: 16px; top: 50px;
          font-size: 16px; font-weight: 700;
          color: #FFD700; text-shadow: 0 1px 4px rgba(0,0,0,0.6);
        }
        #hud-stack-bar {
          width: 12px; height: 80px; background: rgba(255,255,255,0.2);
          border-radius: 6px; margin-top: 4px; position: relative; overflow: hidden;
        }
        #hud-stack-fill {
          position: absolute; bottom: 0; width: 100%;
          background: linear-gradient(to top, #FFD700, #FF6B35);
          border-radius: 6px; transition: height 0.3s;
        }

        /* ── Menu ── */
        #menu-screen {
          position: absolute; top: 0; left: 0; right: 0; bottom: 0;
          display: flex; flex-direction: column; align-items: center;
          justify-content: center; pointer-events: all;
          background: linear-gradient(180deg, rgba(0,0,0,0.1) 0%, rgba(0,0,0,0.4) 100%);
        }
        #menu-screen h1 {
          font-size: 42px; font-weight: 900; color: #FFD700;
          text-shadow: 0 3px 12px rgba(0,0,0,0.5), 0 0 30px rgba(255,215,0,0.3);
          margin-bottom: 8px; letter-spacing: 2px;
        }
        #menu-screen .subtitle {
          font-size: 16px; color: #fff; opacity: 0.8; margin-bottom: 30px;
        }
        .btn {
          padding: 16px 48px; font-size: 22px; font-weight: 800;
          border: none; border-radius: 50px; cursor: pointer;
          text-transform: uppercase; letter-spacing: 2px;
          transition: transform 0.15s, box-shadow 0.15s;
          pointer-events: all;
        }
        .btn:active { transform: scale(0.95); }
        .btn-play {
          background: linear-gradient(135deg, #FF6B35, #FF9800);
          color: #fff; box-shadow: 0 4px 20px rgba(255,107,53,0.5);
          margin-bottom: 16px;
        }
        .btn-play:active { box-shadow: 0 2px 10px rgba(255,107,53,0.4); }
        #menu-best {
          font-size: 18px; color: #fff; margin-top: 20px;
          text-shadow: 0 1px 4px rgba(0,0,0,0.5);
        }
        .btn-icon {
          position: absolute; top: 16px; right: 16px;
          width: 44px; height: 44px; border-radius: 22px;
          background: rgba(255,255,255,0.2); border: none;
          color: #fff; font-size: 20px; cursor: pointer;
          pointer-events: all; display: flex; align-items: center;
          justify-content: center;
        }

        /* ── Game Over ── */
        #gameover-screen {
          position: absolute; top: 0; left: 0; right: 0; bottom: 0;
          display: none; flex-direction: column; align-items: center;
          justify-content: center; pointer-events: all;
          background: rgba(0,0,0,0.6);
        }
        #gameover-screen h2 {
          font-size: 38px; font-weight: 900; color: #FF4444;
          text-shadow: 0 3px 12px rgba(0,0,0,0.5);
          margin-bottom: 16px;
        }
        .score-display {
          font-size: 48px; font-weight: 900; color: #FFD700;
          text-shadow: 0 2px 10px rgba(255,215,0,0.4);
        }
        .best-score-display {
          font-size: 18px; color: #fff; margin: 8px 0 24px;
          opacity: 0.8;
        }
        .new-best {
          color: #FFD700 !important; font-weight: 700;
          opacity: 1 !important;
        }
        .btn-restart {
          background: linear-gradient(135deg, #4CAF50, #66BB6A);
          color: #fff; box-shadow: 0 4px 20px rgba(76,175,80,0.5);
          margin-bottom: 12px;
        }
        .btn-revive {
          background: linear-gradient(135deg, #9C27B0, #BA68C8);
          color: #fff; box-shadow: 0 4px 20px rgba(156,39,176,0.4);
          font-size: 16px; padding: 12px 36px;
        }
        .btn-revive-label { font-size: 11px; opacity: 0.8; display: block; }

        /* ── Toast ── */
        #toast {
          position: absolute; top: 20%; left: 50%; transform: translateX(-50%);
          padding: 8px 24px; border-radius: 20px;
          background: rgba(0,0,0,0.7); color: #fff;
          font-size: 16px; font-weight: 700;
          display: none; pointer-events: none;
          transition: opacity 0.3s;
        }
      </style>

      <!-- HUD -->
      <div id="hud">
        <div id="hud-score">0</div>
        <div id="hud-stack">
          STACK
          <div id="hud-stack-bar"><div id="hud-stack-fill" style="height:3%"></div></div>
        </div>
      </div>

      <!-- Main Menu -->
      <div id="menu-screen">
        <h1>HUMAN<br>STACK RUN</h1>
        <div class="subtitle">Collect &bull; Stack &bull; Survive</div>
        <button class="btn btn-play" id="btn-play">PLAY</button>
        <div id="menu-best">Best: 0</div>
        <button class="btn-icon" id="btn-sound">&#128264;</button>
      </div>

      <!-- Game Over -->
      <div id="gameover-screen">
        <h2>GAME OVER</h2>
        <div class="score-display" id="go-score">0</div>
        <div class="best-score-display" id="go-best">Best: 0</div>
        <button class="btn btn-restart" id="btn-restart">PLAY AGAIN</button>
        <button class="btn btn-revive" id="btn-revive">
          REVIVE <span class="btn-revive-label">(Watch Ad)</span>
        </button>
      </div>

      <!-- Toast -->
      <div id="toast"></div>
    `;
    this.container.appendChild(this.overlay);

    // Cache elements
    this.hud = this.overlay.querySelector('#hud');
    this.hudScore = this.overlay.querySelector('#hud-score');
    this.hudStackFill = this.overlay.querySelector('#hud-stack-fill');
    this.menuScreen = this.overlay.querySelector('#menu-screen');
    this.menuBest = this.overlay.querySelector('#menu-best');
    this.gameoverScreen = this.overlay.querySelector('#gameover-screen');
    this.goScore = this.overlay.querySelector('#go-score');
    this.goBest = this.overlay.querySelector('#go-best');
    this.toast = this.overlay.querySelector('#toast');
    this.btnSound = this.overlay.querySelector('#btn-sound');

    // Events
    this.overlay.querySelector('#btn-play').addEventListener('click', () => {
      if (this.onPlay) this.onPlay();
    });
    this.overlay.querySelector('#btn-restart').addEventListener('click', () => {
      if (this.onRestart) this.onRestart();
    });
    this.overlay.querySelector('#btn-revive').addEventListener('click', () => {
      if (this.onRevive) this.onRevive();
    });
    this.btnSound.addEventListener('click', () => {
      if (this.onToggleSound) {
        const enabled = this.onToggleSound();
        this.btnSound.innerHTML = enabled ? '&#128264;' : '&#128263;';
      }
    });
  }

  showMenu(bestScore) {
    this.menuScreen.style.display = 'flex';
    this.gameoverScreen.style.display = 'none';
    this.hud.style.display = 'none';
    this.menuBest.textContent = `Best: ${bestScore}`;
  }

  showPlaying() {
    this.menuScreen.style.display = 'none';
    this.gameoverScreen.style.display = 'none';
    this.hud.style.display = 'block';
  }

  showGameOver(score, bestScore, isNewBest) {
    this.gameoverScreen.style.display = 'flex';
    this.hud.style.display = 'none';
    this.goScore.textContent = score;
    this.goBest.textContent = `Best: ${bestScore}`;
    if (isNewBest) {
      this.goBest.classList.add('new-best');
      this.goBest.textContent = `NEW BEST: ${bestScore}!`;
    } else {
      this.goBest.classList.remove('new-best');
    }
  }

  updateScore(score) {
    this.hudScore.textContent = Math.floor(score);
  }

  updateStackHeight(current, max) {
    const pct = Math.min(100, (current / max) * 100);
    this.hudStackFill.style.height = pct + '%';
  }

  showToast(text, duration = 1500) {
    this.toast.textContent = text;
    this.toast.style.display = 'block';
    this.toast.style.opacity = '1';
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => {
      this.toast.style.opacity = '0';
      setTimeout(() => { this.toast.style.display = 'none'; }, 300);
    }, duration);
  }
}
