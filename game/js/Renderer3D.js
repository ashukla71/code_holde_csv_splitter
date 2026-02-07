/**
 * Renderer3D.js — Three.js scene, camera, lighting, and render loop setup.
 */
import * as THREE from 'three';
import { WORLD } from './Constants.js';

export class Renderer3D {
  constructor(container) {
    this.container = container;

    // Scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x87CEEB);
    this.scene.fog = new THREE.Fog(0x87CEEB, WORLD.FOG_NEAR, WORLD.FOG_FAR);

    // Camera — portrait-friendly perspective
    const aspect = window.innerWidth / window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(55, aspect, 0.1, 200);
    this.camera.position.set(0, WORLD.CAMERA_HEIGHT, WORLD.CAMERA_DISTANCE);

    // Renderer
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    this._setupLighting();
    this._onResize = this._onResize.bind(this);
    window.addEventListener('resize', this._onResize);
  }

  _setupLighting() {
    this.ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(this.ambientLight);

    this.dirLight = new THREE.DirectionalLight(0xffffff, 1.0);
    this.dirLight.position.set(5, 15, 8);
    this.dirLight.castShadow = true;
    this.dirLight.shadow.mapSize.set(1024, 1024);
    this.dirLight.shadow.camera.left = -20;
    this.dirLight.shadow.camera.right = 20;
    this.dirLight.shadow.camera.top = 20;
    this.dirLight.shadow.camera.bottom = -20;
    this.dirLight.shadow.camera.near = 1;
    this.dirLight.shadow.camera.far = 50;
    this.scene.add(this.dirLight);

    this.hemiLight = new THREE.HemisphereLight(0x87CEEB, 0x556B2F, 0.4);
    this.scene.add(this.hemiLight);
  }

  /** Move directional light to follow player for correct shadows */
  updateLightPosition(playerZ) {
    this.dirLight.position.z = playerZ + 8;
    this.dirLight.target.position.z = playerZ;
    this.dirLight.target.updateMatrixWorld();
  }

  /** Move camera to follow the player stack */
  updateCamera(playerX, playerY, playerZ, stackHeight) {
    const lookY = 1.5 + stackHeight * 0.15;
    const camY = WORLD.CAMERA_HEIGHT + stackHeight * 0.12;
    this.camera.position.x += (playerX * 0.4 - this.camera.position.x) * 0.06;
    this.camera.position.y += (camY - this.camera.position.y) * 0.05;
    this.camera.position.z += ((playerZ + WORLD.CAMERA_DISTANCE) - this.camera.position.z) * 0.08;
    this.camera.lookAt(playerX * 0.3, lookY, playerZ - WORLD.CAMERA_LOOK_AHEAD);
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }

  _onResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  dispose() {
    window.removeEventListener('resize', this._onResize);
    this.renderer.dispose();
  }
}
