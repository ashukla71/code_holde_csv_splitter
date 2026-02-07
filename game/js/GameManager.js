/**
 * GameManager.js — Core game loop and state machine.
 * Orchestrates all managers and handles state transitions.
 */
import { GAME_STATES, SCORING, STACK, DIFFICULTY } from './Constants.js';
import { Renderer3D } from './Renderer3D.js';
import { InputHandler } from './InputHandler.js';
import { PlayerController } from './PlayerController.js';
import { StackManager } from './StackManager.js';
import { NPCManager } from './NPCManager.js';
import { ObstacleManager } from './ObstacleManager.js';
import { LevelGenerator } from './LevelGenerator.js';
import { PhysicsHandler } from './PhysicsHandler.js';
import { DifficultyController } from './DifficultyController.js';
import { UIManager } from './UIManager.js';
import { AudioManager } from './AudioManager.js';
import { DataStore } from './DataStore.js';

export class GameManager {
  constructor(container) {
    this.container = container;
    this.state = GAME_STATES.MENU;
    this.score = 0;
    this.time = 0;
    this._reviveUsed = false;

    // Core systems
    this.renderer = new Renderer3D(container);
    this.input = new InputHandler(this.renderer.renderer.domElement);
    this.ui = new UIManager(container);
    this.audio = new AudioManager();
    this.dataStore = new DataStore();

    // Game systems
    this.player = new PlayerController();
    this.stack = new StackManager(this.renderer.scene);
    this.npcs = new NPCManager(this.renderer.scene);
    this.obstacles = new ObstacleManager(this.renderer.scene);
    this.level = new LevelGenerator(this.renderer.scene);
    this.physics = new PhysicsHandler();
    this.difficulty = new DifficultyController();

    // Obstacle spawn tracking
    this._nextObstacleZ = -DIFFICULTY.BASE_OBSTACLE_DIST;

    // Slow-motion state
    this._slowMo = false;
    this._slowMoTimer = 0;

    this._bindUI();
    this._showMenu();

    // Start loop
    this._boundLoop = this._loop.bind(this);
    this._lastTime = performance.now();
    requestAnimationFrame(this._boundLoop);
  }

  _bindUI() {
    this.ui.onPlay = () => this._startGame();
    this.ui.onRestart = () => this._startGame();
    this.ui.onRevive = () => this._revive();
    this.ui.onToggleSound = () => {
      const enabled = this.audio.toggle();
      if (enabled && this.state === GAME_STATES.PLAYING) this.audio.startMusic();
      return enabled;
    };
  }

  _showMenu() {
    this.state = GAME_STATES.MENU;
    this.ui.showMenu(this.dataStore.bestScore);
  }

  _startGame() {
    // Init audio on first user gesture
    this.audio.init();
    this.audio.resume();

    // Reset everything
    this.player.reset();
    this.stack.reset();
    this.npcs.reset();
    this.obstacles.reset();
    this.level.reset();
    this.physics.reset().forEach(m => this.renderer.scene.remove(m));
    this.difficulty.reset();
    this.score = 0;
    this.time = 0;
    this._reviveUsed = false;
    this._nextObstacleZ = -DIFFICULTY.BASE_OBSTACLE_DIST;
    this._slowMo = false;

    this.state = GAME_STATES.PLAYING;
    this.ui.showPlaying();
    this.audio.startMusic();
  }

  _gameOver() {
    this.state = GAME_STATES.GAME_OVER;
    this.audio.stopMusic();
    this.audio.playFail();

    // Ragdoll all characters
    const removed = this.stack.removeAll();
    for (const entry of removed) {
      this.physics.launchRagdoll(
        entry.mesh,
        entry.worldPos,
        {
          x: (Math.random() - 0.5) * 0.1,
          y: 0.08 + Math.random() * 0.05,
          z: (Math.random() - 0.5) * 0.05,
        }
      );
      this.renderer.scene.add(entry.mesh);
    }

    const finalScore = Math.floor(this.score);
    const prevBest = this.dataStore.bestScore;
    const newBest = this.dataStore.submitScore(finalScore);
    const isNewBest = finalScore > prevBest;

    // Delay showing game-over screen for dramatic ragdoll effect
    setTimeout(() => {
      this.ui.showGameOver(finalScore, newBest, isNewBest);
    }, 800);
  }

  _revive() {
    if (this._reviveUsed) {
      this.ui.showToast('Already revived!');
      return;
    }
    this._reviveUsed = true;

    // Placeholder for ad — just revive immediately
    this.ui.showToast('Revived!', 1000);

    // Clean up ragdolls
    this.physics.reset().forEach(m => this.renderer.scene.remove(m));

    // Reset stack with player
    this.stack.reset();
    this.player.alive = true;

    this.state = GAME_STATES.PLAYING;
    this.ui.showPlaying();
    this.audio.startMusic();
  }

  /* ── Main Loop ───────────────────────────────── */
  _loop(timestamp) {
    requestAnimationFrame(this._boundLoop);

    const rawDt = (timestamp - this._lastTime) / 1000;
    this._lastTime = timestamp;
    // Clamp dt to prevent physics explosions on tab switch
    const dt = Math.min(rawDt, 0.05);

    this.time += dt;

    if (this.state === GAME_STATES.PLAYING) {
      this._updatePlaying(dt);
    }

    // Always update ragdolls (even during game over for visual effect)
    const expired = this.physics.updateRagdolls(dt);
    for (const mesh of expired) {
      this.renderer.scene.remove(mesh);
    }

    // Update camera and render
    if (this.state === GAME_STATES.PLAYING || this.state === GAME_STATES.GAME_OVER) {
      this.renderer.updateCamera(
        this.player.x, this.player.y, this.player.z,
        this.stack.stackSize
      );
      this.renderer.updateLightPosition(this.player.z);
    }

    this.renderer.render();
  }

  _updatePlaying(dt) {
    // Difficulty
    this.difficulty.update(this.player.distanceTraveled);
    this.player.forwardSpeed = this.difficulty.getSpeed();

    // Apply stack modifiers
    this.player.speedMultiplier = this.stack.getSpeedModifier();

    // Player movement
    this.player.update(this.input.lateralInput, dt);

    // Level generation
    this.level.update(this.player.z);

    // NPC spawning and collection
    this.npcs.update(this.player.z, this.difficulty.npcInterval, this.time);
    const collected = this.npcs.checkCollection(
      this.player.x, this.player.z, 0.4
    );
    for (const c of collected) {
      if (this.stack.addCharacter(c.npcType)) {
        this.score += SCORING.COLLECT_BASE * (c.npcType.scoreMult || 1);
        this.audio.playCollect();
        this.ui.showToast(`+${c.npcType.label}!`, 800);
      }
    }

    // Obstacle spawning
    if (this.player.z < this._nextObstacleZ) {
      this.obstacles.spawn(
        this.player.z - 35 - Math.random() * 10,
        this.difficulty.level
      );
      this._nextObstacleZ = this.player.z - this.difficulty.obstacleInterval;
    }

    // Obstacle updates and collisions
    this.obstacles.update(this.player.z, this.time);
    const collisions = this.obstacles.checkCollisions(
      this.player.x, this.player.z,
      this.stack.height, this.stack.stackSize
    );

    for (const col of collisions) {
      switch (col.type) {
        case 'bridge_cut': {
          const removed = this.stack.removeAbove(col.cutIndex);
          for (const entry of removed) {
            this.audio.playHit();
            this.audio.playScream();
            this.physics.launchRagdoll(
              entry.mesh,
              entry.worldPos,
              { x: (Math.random() - 0.5) * 0.06, y: 0.04, z: 0.06 }
            );
            this.renderer.scene.add(entry.mesh);
          }
          if (this.stack.stackSize <= 0) {
            this.player.alive = false;
          }
          break;
        }
        case 'blade_hit':
        case 'crate_hit':
        case 'traffic_hit': {
          // Remove top 1-3 characters
          const removeCount = col.type === 'traffic_hit' ? 3 : 2;
          for (let r = 0; r < removeCount; r++) {
            const entry = this.stack.removeTop();
            if (entry) {
              this.audio.playHit();
              this.physics.launchRagdoll(
                entry.mesh,
                entry.worldPos,
                {
                  x: (Math.random() - 0.5) * 0.1,
                  y: 0.06 + Math.random() * 0.04,
                  z: (Math.random() - 0.5) * 0.06,
                }
              );
              this.renderer.scene.add(entry.mesh);
            }
          }
          this.audio.playScream();
          if (this.stack.stackSize <= 0) {
            this.player.alive = false;
          }
          break;
        }
        case 'wind_push':
          this.physics.applyWindForce(col.force);
          this.audio.playWind();
          break;
      }
    }

    // Physics wobble
    const wobbleMod = this.stack.getWobbleModifier();
    const wobble = this.physics.updateWobble(
      this.stack.stackSize * wobbleMod,
      this.input.lateralInput,
      dt
    );

    // Check topple
    if (this.physics.isToppled() && this.stack.stackSize > 3) {
      this.player.alive = false;
    }

    // Stack visuals
    this.stack.setPosition(this.player.x, this.player.y, this.player.z);
    this.stack.updateVisuals(this.time, wobble.z, wobble.x);

    // Score
    this.score += this.player.forwardSpeed * SCORING.DISTANCE_FACTOR;
    this.score += this.stack.stackSize * SCORING.HEIGHT_BONUS * dt;

    // UI
    this.ui.updateScore(this.score);
    this.ui.updateStackHeight(this.stack.stackSize, STACK.MAX_CHARS);

    // Check death
    if (!this.player.alive) {
      this._gameOver();
    }
  }
}
