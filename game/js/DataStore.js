/**
 * DataStore.js — Persist best scores and unlocked characters via localStorage.
 */

const STORAGE_KEY = 'human_stack_run_data';

const DEFAULT_DATA = {
  bestScore: 0,
  totalPlays: 0,
  unlockedSkins: ['default'],
  selectedSkin: 'default',
};

export class DataStore {
  constructor() {
    this._data = this._load();
  }

  _load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return { ...DEFAULT_DATA, ...JSON.parse(raw) };
      }
    } catch (_) { /* ignore */ }
    return { ...DEFAULT_DATA };
  }

  _save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this._data));
    } catch (_) { /* ignore */ }
  }

  get bestScore() { return this._data.bestScore; }

  submitScore(score) {
    this._data.totalPlays++;
    if (score > this._data.bestScore) {
      this._data.bestScore = score;
    }
    this._save();
    return this._data.bestScore;
  }

  get unlockedSkins() { return this._data.unlockedSkins; }

  unlockSkin(skinId) {
    if (!this._data.unlockedSkins.includes(skinId)) {
      this._data.unlockedSkins.push(skinId);
      this._save();
    }
  }

  get selectedSkin() { return this._data.selectedSkin; }
  set selectedSkin(id) {
    this._data.selectedSkin = id;
    this._save();
  }

  reset() {
    this._data = { ...DEFAULT_DATA };
    this._save();
  }
}
