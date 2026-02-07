/**
 * DifficultyController.js — Gradually increases difficulty based on distance traveled.
 */
import { DIFFICULTY, PLAYER } from './Constants.js';

export class DifficultyController {
  constructor() {
    this.level = 0;  // 0-based difficulty level
    this.speedMultiplier = 1.0;
    this.obstacleInterval = DIFFICULTY.BASE_OBSTACLE_DIST;
    this.npcInterval = DIFFICULTY.BASE_NPC_DIST;
    this._lastDistance = 0;
  }

  /** Update difficulty based on distance traveled */
  update(distance) {
    this._lastDistance = distance;

    // Level increases every ~500 distance units
    this.level = Math.floor(distance / 50);

    // Speed gradually increases
    this.speedMultiplier = 1.0 + distance * DIFFICULTY.SPEED_INCREASE;
    this.speedMultiplier = Math.min(this.speedMultiplier, DIFFICULTY.MAX_SPEED_MULT);

    // Obstacle interval decreases
    this.obstacleInterval = Math.max(
      DIFFICULTY.MIN_OBSTACLE_DIST,
      DIFFICULTY.BASE_OBSTACLE_DIST - this.level * DIFFICULTY.INTERVAL_DECREASE_RATE * 8
    );

    // NPC interval decreases (more NPCs)
    this.npcInterval = Math.max(
      DIFFICULTY.MIN_NPC_DIST,
      DIFFICULTY.BASE_NPC_DIST - this.level * DIFFICULTY.INTERVAL_DECREASE_RATE * 4
    );
  }

  /** Get current forward speed */
  getSpeed() {
    return PLAYER.BASE_SPEED * this.speedMultiplier;
  }

  reset() {
    this.level = 0;
    this.speedMultiplier = 1.0;
    this.obstacleInterval = DIFFICULTY.BASE_OBSTACLE_DIST;
    this.npcInterval = DIFFICULTY.BASE_NPC_DIST;
    this._lastDistance = 0;
  }
}
