/**
 * StackManager.js — Manages the vertical stack of characters on the player.
 * Handles adding, removing, visual positioning, and wobble propagation.
 */
import * as THREE from 'three';
import { STACK, NPC_TYPES, PLAYER } from './Constants.js';
import { CharacterFactory } from './CharacterFactory.js';

export class StackManager {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group(); // root group that moves with player
    scene.add(this.group);

    this.characters = [];  // array of { mesh, npcType, index }
    this.totalWeight = 1.0;

    this._buildPlayerChar();
  }

  _buildPlayerChar() {
    const mesh = CharacterFactory.create({
      bodyColor: PLAYER.COLOR,
      headColor: PLAYER.HEAD_COLOR,
      shortsColor: 0xCC4400,
      id: 'player',
    });
    mesh.position.y = 0;
    this.group.add(mesh);
    this.characters.push({ mesh, npcType: null, index: 0 });
  }

  get stackSize() { return this.characters.length; }
  get height() { return this.characters.length * STACK.CHAR_HEIGHT; }

  /** Add a collected NPC to the top of the stack */
  addCharacter(npcType) {
    if (this.characters.length >= STACK.MAX_CHARS) return false;

    const mesh = CharacterFactory.create({
      bodyColor: npcType.bodyColor,
      headColor: npcType.headColor,
      shortsColor: npcType.shortsColor,
      scaleX: npcType.scaleX,
      id: npcType.id,
    });

    const idx = this.characters.length;
    mesh.position.y = idx * STACK.CHAR_HEIGHT;
    this.group.add(mesh);
    this.characters.push({ mesh, npcType, index: idx });
    this.totalWeight += npcType.weight;
    return true;
  }

  /**
   * Remove characters above a given stack index (for bridge collision).
   * Returns the removed meshes and their world positions.
   */
  removeAbove(cutIndex) {
    const removed = [];
    while (this.characters.length > cutIndex) {
      const entry = this.characters.pop();
      this.group.remove(entry.mesh);
      // Get world position for ragdoll launch
      const worldPos = new THREE.Vector3();
      entry.mesh.getWorldPosition(worldPos);
      removed.push({ mesh: entry.mesh, worldPos, npcType: entry.npcType });
      if (entry.npcType) this.totalWeight -= entry.npcType.weight;
    }
    return removed;
  }

  /** Remove the topmost character. Returns { mesh, worldPos } or null. */
  removeTop() {
    if (this.characters.length <= 1) return null; // keep player
    const entry = this.characters.pop();
    this.group.remove(entry.mesh);
    const worldPos = new THREE.Vector3();
    entry.mesh.getWorldPosition(worldPos);
    if (entry.npcType) this.totalWeight -= entry.npcType.weight;
    return { mesh: entry.mesh, worldPos, npcType: entry.npcType };
  }

  /** Update visual wobble and animation */
  updateVisuals(time, wobbleZ, wobbleX) {
    this.group.rotation.z = wobbleZ;
    this.group.rotation.x = wobbleX;

    for (let i = 0; i < this.characters.length; i++) {
      const entry = this.characters[i];
      // Each character wobbles more the higher it is
      const heightFactor = i * 0.012;
      entry.mesh.rotation.z = Math.sin(time * 2 + i * 0.5) * heightFactor;
      entry.mesh.rotation.x = Math.cos(time * 1.7 + i * 0.3) * heightFactor * 0.5;

      // Jiggle for clown
      if (entry.npcType && entry.npcType.jiggle) {
        entry.mesh.position.x = Math.sin(time * 5 + i) * entry.npcType.jiggle;
      }

      // Running animation
      CharacterFactory.animateRunning(entry.mesh, time, i);
    }
  }

  /** Position the stack group in the world */
  setPosition(x, y, z) {
    this.group.position.set(x, y, z);
  }

  /** Get weighted wobble modifier from all stacked characters */
  getWobbleModifier() {
    let mod = 1.0;
    for (const entry of this.characters) {
      if (entry.npcType) mod *= entry.npcType.wobbleMod;
    }
    return Math.max(0.3, Math.min(2.0, mod));
  }

  /** Get weighted speed modifier */
  getSpeedModifier() {
    let mod = 1.0;
    for (const entry of this.characters) {
      if (entry.npcType) mod *= entry.npcType.speedMod;
    }
    return Math.max(0.6, Math.min(1.5, mod));
  }

  /** Reset for new game */
  reset() {
    // Remove all meshes from group
    while (this.group.children.length > 0) {
      this.group.remove(this.group.children[0]);
    }
    this.characters = [];
    this.totalWeight = 1.0;
    this._buildPlayerChar();
  }

  /** Remove all and return meshes (for game over ragdoll) */
  removeAll() {
    const removed = [];
    for (const entry of this.characters) {
      const worldPos = new THREE.Vector3();
      entry.mesh.getWorldPosition(worldPos);
      this.group.remove(entry.mesh);
      removed.push({ mesh: entry.mesh, worldPos, npcType: entry.npcType });
    }
    this.characters = [];
    this.totalWeight = 0;
    return removed;
  }
}
