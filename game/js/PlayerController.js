/**
 * PlayerController.js — Handles forward movement, lateral position, and collision box.
 */
import { PLAYER, WORLD } from './Constants.js';

export class PlayerController {
  constructor() {
    this.x = 0;
    this.y = WORLD.GROUND_Y;
    this.z = 0;
    this.lateralVel = 0;
    this.forwardSpeed = PLAYER.BASE_SPEED;
    this.speedMultiplier = 1.0;
    this.distanceTraveled = 0;
    this.alive = true;
  }

  update(lateralInput, dt) {
    if (!this.alive) return;

    // Forward movement
    const speed = this.forwardSpeed * this.speedMultiplier;
    this.z -= speed;
    this.distanceTraveled += speed;

    // Lateral movement with drag
    this.lateralVel += lateralInput * PLAYER.LATERAL_SPEED;
    this.lateralVel *= PLAYER.LATERAL_DRAG;
    this.x += this.lateralVel;

    // Clamp to road bounds
    const bound = WORLD.LANE_WIDTH;
    if (this.x < -bound) { this.x = -bound; this.lateralVel = 0; }
    if (this.x > bound) { this.x = bound; this.lateralVel = 0; }
  }

  /** Apply speed modifier from collected NPC */
  applySpeedMod(mod) {
    this.speedMultiplier *= mod;
    // Clamp to reasonable range
    this.speedMultiplier = Math.max(0.7, Math.min(1.5, this.speedMultiplier));
  }

  /** Get collision bounds for obstacle checks */
  getBounds() {
    return {
      x: this.x,
      z: this.z,
      halfW: PLAYER.BODY_WIDTH,
      halfD: 0.2,
    };
  }

  reset() {
    this.x = 0;
    this.y = WORLD.GROUND_Y;
    this.z = 0;
    this.lateralVel = 0;
    this.forwardSpeed = PLAYER.BASE_SPEED;
    this.speedMultiplier = 1.0;
    this.distanceTraveled = 0;
    this.alive = true;
  }
}
