/**
 * NPCManager.js — Spawns and manages collectable NPC characters on the road.
 */
import * as THREE from 'three';
import { NPC_TYPES, WORLD, DIFFICULTY } from './Constants.js';
import { CharacterFactory } from './CharacterFactory.js';

export class NPCManager {
  constructor(scene) {
    this.scene = scene;
    this.npcs = [];           // active NPC objects
    this.spawnDistance = 0;    // distance until next NPC spawn
    this.nextSpawnDist = DIFFICULTY.BASE_NPC_DIST;

    // Ring geometry for glow (shared)
    this._ringGeo = new THREE.RingGeometry(0.3, 0.45, 16);
    this._ringMat = new THREE.MeshBasicMaterial({
      color: 0xFFD700, transparent: true, opacity: 0.5, side: THREE.DoubleSide,
    });
  }

  /** Pick a random NPC type using weighted selection */
  _pickType() {
    const totalWeight = NPC_TYPES.reduce((sum, t) => sum + t.spawnWeight, 0);
    let r = Math.random() * totalWeight;
    for (const t of NPC_TYPES) {
      r -= t.spawnWeight;
      if (r <= 0) return t;
    }
    return NPC_TYPES[0];
  }

  /** Spawn a single NPC at given z position */
  _spawn(z) {
    const npcType = this._pickType();
    const mesh = CharacterFactory.create({
      bodyColor: npcType.bodyColor,
      headColor: npcType.headColor,
      shortsColor: npcType.shortsColor,
      scaleX: npcType.scaleX,
      id: npcType.id,
    });

    const x = (Math.random() - 0.5) * WORLD.LANE_WIDTH * 2;
    mesh.position.set(x, 0, z);
    this.scene.add(mesh);

    // Glow ring
    const ring = new THREE.Mesh(this._ringGeo, this._ringMat.clone());
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, 0.02, z);
    this.scene.add(ring);

    this.npcs.push({
      mesh,
      ring,
      npcType,
      x,
      z,
      floatOffset: Math.random() * Math.PI * 2,
      collected: false,
    });
  }

  /** Update: spawn new NPCs, animate existing, check collections */
  update(playerZ, spawnInterval, time) {
    // Spawn ahead of player
    const spawnAhead = playerZ - 40;
    if (spawnAhead < -this.spawnDistance) {
      this._spawn(spawnAhead);
      this.spawnDistance += spawnInterval;
    }

    // Animate and check for cleanup
    for (let i = this.npcs.length - 1; i >= 0; i--) {
      const npc = this.npcs[i];
      if (npc.collected) continue;

      // Float animation
      npc.mesh.position.y = 0.15 + Math.sin(time * 3 + npc.floatOffset) * 0.15;
      npc.mesh.rotation.y = Math.sin(time + npc.floatOffset) * 0.3;
      npc.ring.material.opacity = 0.3 + Math.sin(time * 4 + npc.floatOffset) * 0.2;

      // Remove if far behind player
      if (npc.z > playerZ + 15) {
        this.scene.remove(npc.mesh);
        this.scene.remove(npc.ring);
        this.npcs.splice(i, 1);
      }
    }
  }

  /** Check collection against player bounds. Returns array of collected NPC types. */
  checkCollection(playerX, playerZ, stackWidth) {
    const collected = [];
    const collectRadius = stackWidth + 0.4;

    for (const npc of this.npcs) {
      if (npc.collected) continue;
      const dx = Math.abs(npc.x - playerX);
      const dz = Math.abs(npc.z - playerZ);
      if (dx < collectRadius && dz < 0.8) {
        npc.collected = true;
        this.scene.remove(npc.mesh);
        this.scene.remove(npc.ring);
        collected.push({ npcType: npc.npcType, mesh: npc.mesh });
      }
    }

    // Clean up collected
    this.npcs = this.npcs.filter(n => !n.collected);
    return collected;
  }

  /** Remove all NPCs */
  reset() {
    for (const npc of this.npcs) {
      this.scene.remove(npc.mesh);
      this.scene.remove(npc.ring);
    }
    this.npcs = [];
    this.spawnDistance = 0;
  }
}
