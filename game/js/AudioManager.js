/**
 * AudioManager.js — Procedurally generated sounds using Web Audio API.
 * No external audio files needed — everything is synthesised.
 */
import { AUDIO } from './Constants.js';

export class AudioManager {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.musicOsc = null;
    this.enabled = true;
    this._initialized = false;
  }

  /** Must be called from a user gesture (tap/click) to unlock audio */
  init() {
    if (this._initialized) return;
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = AUDIO.MASTER;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = AUDIO.MUSIC;
      this.musicGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = AUDIO.SFX;
      this.sfxGain.connect(this.masterGain);

      this._initialized = true;
    } catch (e) {
      console.warn('AudioManager: Web Audio not supported', e);
    }
  }

  /** Resume audio context (needed after user gesture on mobile) */
  resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  /** Start background music loop — simple chiptune-style melody */
  startMusic() {
    if (!this._initialized || !this.enabled) return;
    this.stopMusic();
    this._playMusicLoop();
  }

  _playMusicLoop() {
    if (!this.enabled) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Simple bass + melody pattern
    const notes = [261, 329, 392, 329, 349, 440, 392, 349]; // C4, E4, G4 etc.
    const bassNotes = [130, 130, 164, 164, 174, 174, 130, 130];
    const noteDuration = 0.25;
    const totalDuration = notes.length * noteDuration;

    // Melody
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.12, now + i * noteDuration);
      gain.gain.exponentialRampToValueAtTime(0.01, now + (i + 0.9) * noteDuration);
      osc.connect(gain);
      gain.connect(this.musicGain);
      osc.start(now + i * noteDuration);
      osc.stop(now + (i + 1) * noteDuration);
    });

    // Bass
    bassNotes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.15, now + i * noteDuration);
      gain.gain.exponentialRampToValueAtTime(0.01, now + (i + 0.9) * noteDuration);
      osc.connect(gain);
      gain.connect(this.musicGain);
      osc.start(now + i * noteDuration);
      osc.stop(now + (i + 1) * noteDuration);
    });

    // Schedule next loop
    this._musicTimer = setTimeout(() => this._playMusicLoop(), totalDuration * 1000);
  }

  stopMusic() {
    if (this._musicTimer) {
      clearTimeout(this._musicTimer);
      this._musicTimer = null;
    }
  }

  /** Collect character sound — rising pitch chirp */
  playCollect() {
    if (!this._initialized || !this.enabled) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(500, now);
    osc.frequency.exponentialRampToValueAtTime(1200, now + 0.12);
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  /** Obstacle hit sound — noise burst */
  playHit() {
    if (!this._initialized || !this.enabled) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const bufferSize = ctx.sampleRate * 0.15;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.4, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
    source.connect(gain);
    gain.connect(this.sfxGain);
    source.start(now);
  }

  /** Game over fail sound — descending tone */
  playFail() {
    if (!this._initialized || !this.enabled) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(400, now);
    osc.frequency.exponentialRampToValueAtTime(80, now + 0.5);
    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.5);
  }

  /** Funny scream / reaction sound */
  playScream() {
    if (!this._initialized || !this.enabled) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, now);
    osc.frequency.setValueAtTime(1200, now + 0.05);
    osc.frequency.setValueAtTime(600, now + 0.1);
    osc.frequency.setValueAtTime(1000, now + 0.15);
    osc.frequency.exponentialRampToValueAtTime(300, now + 0.3);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.35);
  }

  /** Wind sound effect */
  playWind() {
    if (!this._initialized || !this.enabled) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const bufferSize = ctx.sampleRate * 0.3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.15 * Math.sin(i / bufferSize * Math.PI);
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 400;
    filter.Q.value = 2;
    source.connect(filter);
    filter.connect(this.sfxGain);
    source.start(now);
  }

  setEnabled(val) {
    this.enabled = val;
    if (!val) this.stopMusic();
  }

  toggle() {
    this.setEnabled(!this.enabled);
    return this.enabled;
  }
}
