/**
 * main.js — Entry point for Human Stack Run 3D.
 * Initializes the GameManager once the DOM is ready.
 */
import { GameManager } from './GameManager.js';

window.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('game-container');
  if (!container) {
    console.error('Game container not found');
    return;
  }
  // Prevent default mobile behaviours
  document.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });

  window.game = new GameManager(container);
});
