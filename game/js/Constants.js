/**
 * Constants.js — All tuning values for the 3D Human Stack Run game.
 */

export const GAME_STATES = {
  MENU: 'menu',
  PLAYING: 'playing',
  GAME_OVER: 'gameOver',
  PAUSED: 'paused',
};

// ── World / Camera ──────────────────────────────────────────
export const WORLD = {
  LANE_WIDTH: 1.6,        // total horizontal play area ±
  ROAD_WIDTH: 5,
  ROAD_LENGTH: 200,       // visible road segment length
  GROUND_Y: 0,
  FOG_NEAR: 20,
  FOG_FAR: 80,
  CAMERA_HEIGHT: 5,
  CAMERA_DISTANCE: 7,
  CAMERA_LOOK_AHEAD: 4,
};

// ── Player ──────────────────────────────────────────────────
export const PLAYER = {
  BASE_SPEED: 0.12,       // forward units per frame
  LATERAL_SPEED: 0.15,
  LATERAL_DRAG: 0.82,
  BODY_WIDTH: 0.35,
  BODY_HEIGHT: 0.5,
  HEAD_RADIUS: 0.18,
  LEG_LENGTH: 0.3,
  ARM_LENGTH: 0.3,
  COLOR: 0xFF6B35,
  HEAD_COLOR: 0xFFCC99,
};

// ── Stack ───────────────────────────────────────────────────
export const STACK = {
  CHAR_HEIGHT: 0.55,      // visual height per stacked char
  CHAR_BODY_HEIGHT: 0.38,
  CHAR_HEAD_RADIUS: 0.14,
  MAX_CHARS: 30,
  WOBBLE_BASE: 0.004,
  WOBBLE_PER_CHAR: 0.003,
  WOBBLE_DAMPING: 0.93,
  WOBBLE_MAX: 0.5,        // radians max lean
  COLLECT_BOUNCE: 0.3,
  FALL_GRAVITY: 0.018,
  FALL_SPREAD: 0.08,
};

// ── NPC Types ───────────────────────────────────────────────
export const NPC_TYPES = [
  {
    id: 'athlete',
    label: 'Athlete',
    bodyColor: 0x4CAF50,
    headColor: 0x66BB6A,
    shortsColor: 0x388E3C,
    weight: 0.7,
    speedMod: 1.08,
    wobbleMod: 0.8,
    scoreMult: 1.0,
    spawnWeight: 30,
    jiggle: 0,
  },
  {
    id: 'heavy',
    label: 'Heavy Guy',
    bodyColor: 0x795548,
    headColor: 0x8D6E63,
    shortsColor: 0x5D4037,
    weight: 1.5,
    speedMod: 0.95,
    wobbleMod: 0.6,
    scoreMult: 1.0,
    spawnWeight: 25,
    scaleX: 1.4,
    jiggle: 0,
  },
  {
    id: 'clown',
    label: 'Clown',
    bodyColor: 0xFF9800,
    headColor: 0xFFB74D,
    shortsColor: 0xE65100,
    weight: 1.0,
    speedMod: 1.0,
    wobbleMod: 1.4,
    scoreMult: 1.2,
    spawnWeight: 20,
    jiggle: 0.03,
  },
  {
    id: 'grandparent',
    label: 'Grandparent',
    bodyColor: 0x9C27B0,
    headColor: 0xBA68C8,
    shortsColor: 0x7B1FA2,
    weight: 1.1,
    speedMod: 0.97,
    wobbleMod: 1.2,
    scoreMult: 1.5,
    spawnWeight: 15,
    jiggle: 0.01,
  },
  {
    id: 'ninja',
    label: 'Ninja',
    bodyColor: 0x212121,
    headColor: 0x424242,
    shortsColor: 0x111111,
    weight: 0.6,
    speedMod: 1.12,
    wobbleMod: 0.7,
    scoreMult: 1.3,
    spawnWeight: 10,
    jiggle: 0,
  },
];

// ── Obstacle Types ──────────────────────────────────────────
export const OBSTACLE = {
  TYPES: ['low_bridge', 'blade', 'traffic', 'wind_zone', 'falling_crate'],

  LOW_BRIDGE: {
    color: 0x8B4513,
    width: 5.5,
    depth: 0.6,
    minCut: 2,   // min stack chars to cut
    maxCut: 10,
  },
  BLADE: {
    color: 0xB0BEC5,
    radius: 0.8,
    speed: 0.1,
    poleColor: 0x757575,
  },
  TRAFFIC: {
    color: 0xF44336,
    width: 0.7,
    height: 0.6,
    depth: 1.0,
    lateralSpeed: 0.06,
  },
  WIND_ZONE: {
    color: 0x64C8FF,
    width: 2.5,
    height: 5,
    depth: 3,
    force: 0.04,
  },
  FALLING_CRATE: {
    color: 0xFF5722,
    size: 0.5,
    fallSpeed: 0.12,
    warningTime: 60,
  },
};

// ── Difficulty ──────────────────────────────────────────────
export const DIFFICULTY = {
  BASE_OBSTACLE_DIST: 18,
  MIN_OBSTACLE_DIST: 7,
  BASE_NPC_DIST: 8,
  MIN_NPC_DIST: 4,
  SPEED_INCREASE: 0.00004,
  MAX_SPEED_MULT: 2.0,
  INTERVAL_DECREASE_RATE: 0.5,
};

// ── Scoring ─────────────────────────────────────────────────
export const SCORING = {
  DISTANCE_FACTOR: 0.5,
  COLLECT_BASE: 10,
  HEIGHT_BONUS: 5,
};

// ── Physics ─────────────────────────────────────────────────
export const PHYSICS = {
  GRAVITY: 0.012,
  BOUNCE: 0.25,
  FRICTION: 0.96,
  RAGDOLL_SPIN: 0.15,
};

// ── Audio ───────────────────────────────────────────────────
export const AUDIO = {
  MASTER: 0.5,
  MUSIC: 0.2,
  SFX: 0.55,
};
