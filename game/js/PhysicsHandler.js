/**
 * PhysicsHandler.js — Tower wobble simulation and ragdoll falling.
 */
import { STACK, PHYSICS } from './Constants.js';

export class PhysicsHandler {
  constructor() {
    this.wobbleAngle = 0;   // current z-axis lean
    this.wobbleVel = 0;     // angular velocity
    this.wobbleAngleX = 0;  // forward/back lean
    this.wobbleVelX = 0;
    this.fallingBodies = []; // ragdoll bodies in the scene
  }

  /** Apply lateral input and stack size to wobble. Called every frame. */
  updateWobble(stackSize, lateralInput, dt) {
    const stiffness = STACK.WOBBLE_BASE + stackSize * STACK.WOBBLE_PER_CHAR;

    // Lateral input pushes the wobble
    this.wobbleVel += lateralInput * stiffness * 2.5;

    // Spring force back to center
    this.wobbleVel -= this.wobbleAngle * stiffness * 0.5;

    // Damping
    this.wobbleVel *= STACK.WOBBLE_DAMPING;
    this.wobbleAngle += this.wobbleVel;

    // Forward wobble (random gentle sway)
    this.wobbleVelX += (Math.random() - 0.5) * 0.0003 * stackSize;
    this.wobbleVelX -= this.wobbleAngleX * STACK.WOBBLE_BASE * 0.3;
    this.wobbleVelX *= STACK.WOBBLE_DAMPING;
    this.wobbleAngleX += this.wobbleVelX;

    // Clamp
    this.wobbleAngle = Math.max(-STACK.WOBBLE_MAX, Math.min(STACK.WOBBLE_MAX, this.wobbleAngle));
    this.wobbleAngleX = Math.max(-STACK.WOBBLE_MAX * 0.5, Math.min(STACK.WOBBLE_MAX * 0.5, this.wobbleAngleX));

    return { z: this.wobbleAngle, x: this.wobbleAngleX };
  }

  /** Check if the wobble exceeds topple threshold (instant game-over worthy). */
  isToppled() {
    return Math.abs(this.wobbleAngle) > STACK.WOBBLE_MAX * 0.95;
  }

  /** Apply wind force to wobble. */
  applyWindForce(force) {
    this.wobbleVel += force;
  }

  /**
   * Launch a character mesh as a ragdoll.
   * @param {THREE.Group} mesh — the character group
   * @param {object} origin — { x, y, z } world position
   * @param {object} velocity — { x, y, z } initial velocity
   */
  launchRagdoll(mesh, origin, velocity) {
    mesh.position.set(origin.x, origin.y, origin.z);
    this.fallingBodies.push({
      mesh,
      vx: velocity.x + (Math.random() - 0.5) * STACK.FALL_SPREAD * 2,
      vy: velocity.y + Math.random() * 0.03,
      vz: velocity.z + (Math.random() - 0.5) * STACK.FALL_SPREAD,
      spin: (Math.random() - 0.5) * PHYSICS.RAGDOLL_SPIN,
      spinAxis: Math.random() > 0.5 ? 'x' : 'z',
      bounced: false,
      life: 0,
    });
  }

  /** Update all ragdoll bodies. Returns meshes that have expired. */
  updateRagdolls(dt) {
    const expired = [];
    for (let i = this.fallingBodies.length - 1; i >= 0; i--) {
      const b = this.fallingBodies[i];
      b.vy -= PHYSICS.GRAVITY;
      b.mesh.position.x += b.vx;
      b.mesh.position.y += b.vy;
      b.mesh.position.z += b.vz;
      b.mesh.rotation[b.spinAxis] += b.spin;
      b.life++;

      // Ground bounce
      if (b.mesh.position.y < 0.15 && !b.bounced) {
        b.mesh.position.y = 0.15;
        b.vy = Math.abs(b.vy) * PHYSICS.BOUNCE;
        b.vx *= PHYSICS.FRICTION;
        b.vz *= PHYSICS.FRICTION;
        b.spin *= 0.5;
        b.bounced = true;
      }

      // Remove after timeout
      if (b.life > 180) {
        expired.push(b.mesh);
        this.fallingBodies.splice(i, 1);
      }
    }
    return expired;
  }

  /** Reset state for new game */
  reset() {
    this.wobbleAngle = 0;
    this.wobbleVel = 0;
    this.wobbleAngleX = 0;
    this.wobbleVelX = 0;
    const meshes = this.fallingBodies.map(b => b.mesh);
    this.fallingBodies = [];
    return meshes;
  }
}
