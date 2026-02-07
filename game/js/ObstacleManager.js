/**
 * ObstacleManager.js — Spawns, animates, and collision-checks 3D obstacles.
 */
import * as THREE from 'three';
import { OBSTACLE, WORLD } from './Constants.js';

const _mat = (color) => new THREE.MeshLambertMaterial({ color });

export class ObstacleManager {
  constructor(scene) {
    this.scene = scene;
    this.obstacles = [];
    this.spawnDistance = 0;
  }

  /** Create a low bridge obstacle */
  _createBridge(z, cutHeight) {
    const group = new THREE.Group();
    group.position.set(0, 0, z);

    const cfg = OBSTACLE.LOW_BRIDGE;
    // Pillars
    const pillarH = cutHeight * 0.55 + 1.0;
    for (const side of [-1, 1]) {
      const pillar = new THREE.Mesh(
        new THREE.BoxGeometry(0.4, pillarH, 0.4),
        _mat(cfg.color)
      );
      pillar.position.set(side * 2.6, pillarH / 2, 0);
      pillar.castShadow = true;
      group.add(pillar);
    }

    // Beam
    const beamY = pillarH;
    const beam = new THREE.Mesh(
      new THREE.BoxGeometry(cfg.width, 0.35, 0.5),
      _mat(0xA0522D)
    );
    beam.position.y = beamY;
    beam.castShadow = true;
    group.add(beam);

    // Warning stripes
    const stripeMat = new THREE.MeshBasicMaterial({ color: 0xFFEB3B });
    for (let sx = -2.5; sx <= 2.5; sx += 0.7) {
      const stripe = new THREE.Mesh(
        new THREE.PlaneGeometry(0.3, 0.34),
        stripeMat
      );
      stripe.position.set(sx, beamY, 0.26);
      group.add(stripe);
    }

    this.scene.add(group);
    return {
      type: 'low_bridge',
      group,
      z,
      cutHeight, // stack index above which chars are removed
      beamY,
    };
  }

  /** Create a spinning blade obstacle */
  _createBlade(z, x) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);

    const cfg = OBSTACLE.BLADE;
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 1.8, 8),
      _mat(cfg.poleColor)
    );
    pole.position.y = 0.9;
    group.add(pole);

    const blade = new THREE.Mesh(
      new THREE.CylinderGeometry(cfg.radius, cfg.radius, 0.06, 16),
      _mat(cfg.color)
    );
    blade.position.y = 1.2;
    blade.castShadow = true;
    group.add(blade);

    this.scene.add(group);
    return {
      type: 'blade',
      group,
      blade,
      z,
      x,
      radius: cfg.radius,
    };
  }

  /** Create a moving traffic car */
  _createTraffic(z) {
    const group = new THREE.Group();
    const startX = Math.random() > 0.5 ? -3 : 3;
    group.position.set(startX, 0, z);

    const cfg = OBSTACLE.TRAFFIC;
    const colors = [0xF44336, 0x2196F3, 0xFFC107, 0x4CAF50];
    const color = colors[Math.floor(Math.random() * colors.length)];

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(cfg.width, cfg.height, cfg.depth),
      _mat(color)
    );
    body.position.y = 0.35;
    body.castShadow = true;
    group.add(body);

    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(cfg.width * 0.8, cfg.height * 0.5, cfg.depth * 0.5),
      _mat(color - 0x222222)
    );
    roof.position.y = 0.7;
    group.add(roof);

    this.scene.add(group);
    return {
      type: 'traffic',
      group,
      z,
      x: startX,
      direction: startX > 0 ? -1 : 1,
      speed: cfg.lateralSpeed + Math.random() * 0.03,
      width: cfg.width,
      depth: cfg.depth,
    };
  }

  /** Create a wind zone */
  _createWindZone(z) {
    const cfg = OBSTACLE.WIND_ZONE;
    const side = Math.random() > 0.5 ? 1 : -1;
    const x = side * 0.5;

    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(cfg.width, cfg.height, cfg.depth),
      new THREE.MeshBasicMaterial({
        color: cfg.color, transparent: true, opacity: 0.12,
      })
    );
    mesh.position.set(x, cfg.height / 2, z);
    this.scene.add(mesh);

    // Wind particles
    const particles = [];
    for (let i = 0; i < 10; i++) {
      const p = new THREE.Mesh(
        new THREE.BoxGeometry(0.04, 0.12, 0.02),
        new THREE.MeshBasicMaterial({ color: 0x90CAF9, transparent: true, opacity: 0.5 })
      );
      p.position.set(
        x + (Math.random() - 0.5) * cfg.width,
        0.5 + Math.random() * 3,
        z + (Math.random() - 0.5) * cfg.depth
      );
      p.userData.baseX = p.position.x;
      this.scene.add(p);
      particles.push(p);
    }

    return {
      type: 'wind_zone',
      mesh,
      particles,
      z,
      x,
      width: cfg.width,
      depth: cfg.depth,
      force: cfg.force * side,
    };
  }

  /** Create a falling crate */
  _createFallingCrate(z) {
    const cfg = OBSTACLE.FALLING_CRATE;
    const x = (Math.random() - 0.5) * WORLD.LANE_WIDTH * 1.5;

    const crate = new THREE.Mesh(
      new THREE.BoxGeometry(cfg.size, cfg.size, cfg.size),
      _mat(cfg.color)
    );
    crate.position.set(x, 8, z);
    crate.castShadow = true;
    this.scene.add(crate);

    // Warning shadow
    const warning = new THREE.Mesh(
      new THREE.RingGeometry(0.15, 0.45, 16),
      new THREE.MeshBasicMaterial({ color: 0xFF0000, transparent: true, opacity: 0.4, side: THREE.DoubleSide })
    );
    warning.rotation.x = -Math.PI / 2;
    warning.position.set(x, 0.02, z);
    this.scene.add(warning);

    return {
      type: 'falling_crate',
      crate,
      warning,
      z,
      x,
      fallSpeed: cfg.fallSpeed,
      size: cfg.size,
      state: 'warning', // warning -> falling -> landed
      timer: cfg.warningTime,
    };
  }

  /** Spawn an obstacle at a given z. Picks randomly based on distance. */
  spawn(z, difficultyLevel) {
    const types = ['low_bridge', 'blade', 'traffic', 'wind_zone', 'falling_crate'];
    // More obstacle variety at higher difficulty
    const maxIdx = Math.min(types.length, 2 + Math.floor(difficultyLevel));
    const typeIdx = Math.floor(Math.random() * maxIdx);
    const type = types[typeIdx];

    let obs;
    switch (type) {
      case 'low_bridge': {
        const cutH = Math.floor(Math.random() * (OBSTACLE.LOW_BRIDGE.maxCut - OBSTACLE.LOW_BRIDGE.minCut))
                      + OBSTACLE.LOW_BRIDGE.minCut;
        obs = this._createBridge(z, cutH);
        break;
      }
      case 'blade': {
        const x = (Math.random() - 0.5) * WORLD.LANE_WIDTH * 1.5;
        obs = this._createBlade(z, x);
        break;
      }
      case 'traffic':
        obs = this._createTraffic(z);
        break;
      case 'wind_zone':
        obs = this._createWindZone(z);
        break;
      case 'falling_crate':
        obs = this._createFallingCrate(z);
        break;
    }

    if (obs) this.obstacles.push(obs);
  }

  /** Per-frame update: animate obstacles, remove far ones */
  update(playerZ, time) {
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      const obs = this.obstacles[i];

      // Remove if far behind player
      if (obs.z > playerZ + 20) {
        this._removeObstacle(obs, i);
        continue;
      }

      // Type-specific animation
      switch (obs.type) {
        case 'blade':
          obs.blade.rotation.y += OBSTACLE.BLADE.speed;
          break;
        case 'traffic':
          obs.x += obs.direction * obs.speed;
          obs.group.position.x = obs.x;
          if (Math.abs(obs.x) > 3.5) obs.direction *= -1;
          break;
        case 'wind_zone':
          if (obs.particles) {
            for (const p of obs.particles) {
              p.position.x += obs.force * 0.3;
              if (Math.abs(p.position.x - obs.x) > obs.width) {
                p.position.x = obs.x - Math.sign(obs.force) * obs.width / 2;
              }
              p.material.opacity = 0.3 + Math.sin(time * 5 + p.position.y) * 0.2;
            }
          }
          break;
        case 'falling_crate':
          if (obs.state === 'warning') {
            obs.timer--;
            obs.warning.material.opacity = 0.2 + Math.sin(time * 8) * 0.4;
            if (obs.timer <= 0) obs.state = 'falling';
          } else if (obs.state === 'falling') {
            obs.crate.position.y -= obs.fallSpeed;
            obs.crate.rotation.z += 0.05;
            if (obs.crate.position.y <= obs.size / 2) {
              obs.crate.position.y = obs.size / 2;
              obs.state = 'landed';
            }
          }
          break;
      }
    }
  }

  /**
   * Check collisions with player.
   * Returns array of collision events: { type, obstacle, ... }
   */
  checkCollisions(playerX, playerZ, stackHeight, stackSize) {
    const events = [];
    const hitDist = 0.5;

    for (const obs of this.obstacles) {
      const dz = Math.abs(obs.z - playerZ);

      switch (obs.type) {
        case 'low_bridge':
          if (dz < 0.6 && stackSize > obs.cutHeight) {
            events.push({ type: 'bridge_cut', cutIndex: obs.cutHeight, obstacle: obs });
          }
          break;
        case 'blade':
          if (dz < obs.radius + 0.3) {
            const dx = Math.abs(obs.x - playerX);
            if (dx < obs.radius + 0.3) {
              events.push({ type: 'blade_hit', obstacle: obs });
            }
          }
          break;
        case 'traffic':
          if (dz < obs.depth / 2 + 0.3) {
            const dx = Math.abs(obs.x - playerX);
            if (dx < obs.width / 2 + 0.3) {
              events.push({ type: 'traffic_hit', obstacle: obs });
            }
          }
          break;
        case 'wind_zone':
          if (dz < obs.depth / 2) {
            const dx = Math.abs(obs.x - playerX);
            if (dx < obs.width / 2 + 0.5) {
              events.push({ type: 'wind_push', force: obs.force, obstacle: obs });
            }
          }
          break;
        case 'falling_crate':
          if (obs.state === 'falling' || obs.state === 'landed') {
            if (dz < obs.size + 0.3) {
              const dx = Math.abs(obs.x - playerX);
              if (dx < obs.size + 0.3 && obs.crate.position.y < stackHeight + 0.5) {
                events.push({ type: 'crate_hit', obstacle: obs });
              }
            }
          }
          break;
      }
    }
    return events;
  }

  _removeObstacle(obs, index) {
    switch (obs.type) {
      case 'low_bridge':
        this.scene.remove(obs.group);
        break;
      case 'blade':
        this.scene.remove(obs.group);
        break;
      case 'traffic':
        this.scene.remove(obs.group);
        break;
      case 'wind_zone':
        this.scene.remove(obs.mesh);
        if (obs.particles) obs.particles.forEach(p => this.scene.remove(p));
        break;
      case 'falling_crate':
        this.scene.remove(obs.crate);
        this.scene.remove(obs.warning);
        break;
    }
    this.obstacles.splice(index, 1);
  }

  reset() {
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      this._removeObstacle(this.obstacles[i], i);
    }
    this.obstacles = [];
    this.spawnDistance = 0;
  }
}
