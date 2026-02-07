/**
 * CharacterFactory.js — Builds 3D characters from primitives (no external assets).
 * Each character is a THREE.Group with body, head, eyes, legs, arms.
 */
import * as THREE from 'three';

const _mat = (color) => new THREE.MeshLambertMaterial({ color });
const _geo = {
  torso: new THREE.BoxGeometry(0.35, 0.32, 0.2),
  torsoWide: new THREE.BoxGeometry(0.49, 0.32, 0.25),
  head: new THREE.SphereGeometry(0.14, 8, 6),
  eyeWhite: new THREE.SphereGeometry(0.03, 6, 4),
  pupil: new THREE.SphereGeometry(0.015, 4, 4),
  shorts: new THREE.BoxGeometry(0.34, 0.12, 0.2),
  shortsWide: new THREE.BoxGeometry(0.48, 0.12, 0.25),
  leg: new THREE.CylinderGeometry(0.06, 0.05, 0.22, 6),
  arm: new THREE.CylinderGeometry(0.04, 0.04, 0.28, 6),
  nose: new THREE.SphereGeometry(0.05, 6, 4),
};

export class CharacterFactory {
  /**
   * Create a character group.
   * @param {object} cfg — { bodyColor, headColor, shortsColor, scaleX?, id? }
   * @returns {THREE.Group}
   */
  static create(cfg) {
    const sx = cfg.scaleX || 1.0;
    const wide = sx > 1.2;
    const group = new THREE.Group();
    group.userData.type = cfg.id || 'generic';

    // Torso
    const torso = new THREE.Mesh(wide ? _geo.torsoWide : _geo.torso, _mat(cfg.bodyColor));
    torso.position.y = 0.30;
    torso.castShadow = true;
    group.add(torso);

    // Head
    const head = new THREE.Mesh(_geo.head, _mat(cfg.headColor));
    head.position.y = 0.56;
    head.castShadow = true;
    group.add(head);

    // Eyes
    for (const side of [-1, 1]) {
      const eye = new THREE.Mesh(_geo.eyeWhite, _mat(0xFFFFFF));
      eye.position.set(side * 0.05, 0.58, 0.12);
      group.add(eye);
      const pupil = new THREE.Mesh(_geo.pupil, _mat(0x000000));
      pupil.position.set(side * 0.05, 0.58, 0.14);
      group.add(pupil);
    }

    // Clown nose
    if (cfg.id === 'clown') {
      const nose = new THREE.Mesh(_geo.nose, _mat(0xFF0000));
      nose.position.set(0, 0.54, 0.15);
      group.add(nose);
    }

    // Shorts
    const shorts = new THREE.Mesh(wide ? _geo.shortsWide : _geo.shorts, _mat(cfg.shortsColor));
    shorts.position.y = 0.12;
    group.add(shorts);

    // Legs (indices 6,7 in children for animation)
    for (const side of [-1, 1]) {
      const leg = new THREE.Mesh(_geo.leg, _mat(cfg.headColor));
      leg.position.set(side * 0.09 * sx, -0.03, 0);
      leg.castShadow = true;
      group.add(leg);
    }

    // Arms (indices 8,9 in children for animation)
    for (const side of [-1, 1]) {
      const arm = new THREE.Mesh(_geo.arm, _mat(cfg.headColor));
      arm.position.set(side * 0.24 * sx, 0.28, 0);
      arm.rotation.z = side * 0.3;
      arm.castShadow = true;
      group.add(arm);
    }

    return group;
  }

  /** Animate running legs + arms */
  static animateRunning(group, time, index = 0) {
    const children = group.children;
    // Legs are children[6] and children[7] (after torso, head, 4 eye parts, shorts)
    const legStart = group.userData.type === 'clown' ? 7 : 6;
    const leg0 = children[legStart];
    const leg1 = children[legStart + 1];
    const arm0 = children[legStart + 2];
    const arm1 = children[legStart + 3];
    if (leg0 && leg1) {
      leg0.rotation.x = Math.sin(time * 8 + index) * 0.45;
      leg1.rotation.x = -Math.sin(time * 8 + index) * 0.45;
    }
    if (arm0 && arm1) {
      arm0.rotation.x = -Math.sin(time * 8 + index) * 0.35;
      arm1.rotation.x = Math.sin(time * 8 + index) * 0.35;
    }
  }
}
