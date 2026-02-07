/**
 * LevelGenerator.js — Procedurally generates the infinite road, scenery,
 * and coordinates NPC / obstacle spawning via their managers.
 */
import * as THREE from 'three';
import { WORLD } from './Constants.js';

const _mat = (color) => new THREE.MeshLambertMaterial({ color });

export class LevelGenerator {
  constructor(scene) {
    this.scene = scene;
    this.roadSegments = [];
    this.sceneryObjects = [];
    this.lastRoadZ = 10;       // furthest road z generated
    this.lastSceneryZ = 10;
    this.segmentLength = 20;

    this._roadGeo = new THREE.PlaneGeometry(WORLD.ROAD_WIDTH, this.segmentLength);
    this._roadMat = new THREE.MeshLambertMaterial({ color: 0x555555 });
    this._grassGeo = new THREE.PlaneGeometry(30, this.segmentLength);
    this._grassMat = new THREE.MeshLambertMaterial({ color: 0x4CAF50 });
    this._sidewalkGeo = new THREE.BoxGeometry(1.0, 0.15, this.segmentLength);
    this._sidewalkMat = _mat(0x999999);
    this._dashGeo = new THREE.PlaneGeometry(0.08, 1.2);
    this._dashMat = new THREE.MeshBasicMaterial({ color: 0xFFFFFF });

    this._buildingColors = [0x5C6BC0, 0xEF5350, 0x26A69A, 0xFF7043, 0x78909C, 0xAB47BC, 0x42A5F5, 0xFFA726];
    this._windowMat = new THREE.MeshBasicMaterial({ color: 0xFFEB3B });
    this._windowGeo = new THREE.PlaneGeometry(0.3, 0.4);

    // Pre-generate initial road
    for (let i = 0; i < 12; i++) {
      this._generateRoadSegment();
      this._generateScenery();
    }
  }

  _generateRoadSegment() {
    const z = this.lastRoadZ - this.segmentLength;

    // Road
    const road = new THREE.Mesh(this._roadGeo, this._roadMat);
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0.01, z);
    road.receiveShadow = true;
    this.scene.add(road);

    // Grass
    const grass = new THREE.Mesh(this._grassGeo, this._grassMat);
    grass.rotation.x = -Math.PI / 2;
    grass.position.set(0, -0.01, z);
    grass.receiveShadow = true;
    this.scene.add(grass);

    // Sidewalks
    const sw1 = new THREE.Mesh(this._sidewalkGeo, this._sidewalkMat);
    sw1.position.set(-3.0, 0.075, z);
    sw1.receiveShadow = true;
    this.scene.add(sw1);
    const sw2 = new THREE.Mesh(this._sidewalkGeo, this._sidewalkMat);
    sw2.position.set(3.0, 0.075, z);
    sw2.receiveShadow = true;
    this.scene.add(sw2);

    // Lane dashes
    for (let dz = z - this.segmentLength / 2; dz < z + this.segmentLength / 2; dz += 3) {
      for (const lx of [-0.8, 0.8]) {
        const dash = new THREE.Mesh(this._dashGeo, this._dashMat);
        dash.rotation.x = -Math.PI / 2;
        dash.position.set(lx, 0.02, dz);
        this.scene.add(dash);
        this.roadSegments.push(dash);
      }
    }

    this.roadSegments.push(road, grass, sw1, sw2);
    this.lastRoadZ = z;
  }

  _generateScenery() {
    const z = this.lastSceneryZ - this.segmentLength;

    // Buildings on both sides
    for (const side of [-1, 1]) {
      if (Math.random() > 0.6) {
        const bw = 1.5 + Math.random() * 2.5;
        const bh = 2 + Math.random() * 7;
        const bd = 2 + Math.random() * 3;
        const color = this._buildingColors[Math.floor(Math.random() * this._buildingColors.length)];
        const bld = new THREE.Mesh(
          new THREE.BoxGeometry(bw, bh, bd),
          _mat(color)
        );
        const bx = side * (5 + Math.random() * 3);
        bld.position.set(bx, bh / 2, z + Math.random() * this.segmentLength);
        bld.castShadow = true;
        bld.receiveShadow = true;
        this.scene.add(bld);
        this.sceneryObjects.push(bld);

        // Windows
        for (let wy = 1; wy < bh - 0.5; wy += 1.2) {
          const win = new THREE.Mesh(this._windowGeo, this._windowMat);
          win.position.set(
            bx + (side === 1 ? -bw / 2 - 0.01 : bw / 2 + 0.01),
            wy,
            bld.position.z
          );
          win.rotation.y = side === 1 ? Math.PI / 2 : -Math.PI / 2;
          this.scene.add(win);
          this.sceneryObjects.push(win);
        }
      }

      // Trees
      if (Math.random() > 0.4) {
        const tx = side * (3.8 + Math.random() * 1);
        const tz = z + Math.random() * this.segmentLength;
        const trunk = new THREE.Mesh(
          new THREE.CylinderGeometry(0.08, 0.1, 0.7, 6),
          _mat(0x795548)
        );
        trunk.position.set(tx, 0.35, tz);
        trunk.castShadow = true;
        this.scene.add(trunk);
        this.sceneryObjects.push(trunk);

        const leaves = new THREE.Mesh(
          new THREE.SphereGeometry(0.4 + Math.random() * 0.3, 6, 5),
          _mat(0x2E7D32)
        );
        leaves.position.set(tx, 0.95, tz);
        leaves.castShadow = true;
        this.scene.add(leaves);
        this.sceneryObjects.push(leaves);
      }
    }

    this.lastSceneryZ = z;
  }

  /** Call each frame — extends road and removes old segments */
  update(playerZ) {
    // Generate more road ahead
    while (this.lastRoadZ > playerZ - WORLD.ROAD_LENGTH) {
      this._generateRoadSegment();
      this._generateScenery();
    }

    // Remove road/scenery far behind player
    const cullZ = playerZ + 30;
    for (let i = this.roadSegments.length - 1; i >= 0; i--) {
      if (this.roadSegments[i].position.z > cullZ) {
        this.scene.remove(this.roadSegments[i]);
        this.roadSegments.splice(i, 1);
      }
    }
    for (let i = this.sceneryObjects.length - 1; i >= 0; i--) {
      if (this.sceneryObjects[i].position.z > cullZ) {
        this.scene.remove(this.sceneryObjects[i]);
        this.sceneryObjects.splice(i, 1);
      }
    }
  }

  reset() {
    for (const obj of this.roadSegments) this.scene.remove(obj);
    for (const obj of this.sceneryObjects) this.scene.remove(obj);
    this.roadSegments = [];
    this.sceneryObjects = [];
    this.lastRoadZ = 10;
    this.lastSceneryZ = 10;
    for (let i = 0; i < 12; i++) {
      this._generateRoadSegment();
      this._generateScenery();
    }
  }
}
