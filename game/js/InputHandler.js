/**
 * InputHandler.js — Touch/mouse drag input for horizontal lane movement.
 * Outputs a normalised lateral value in [-1, 1].
 */
export class InputHandler {
  constructor(element) {
    this.element = element;
    this.active = false;
    this.lateralInput = 0; // -1 left … +1 right
    this._startX = 0;
    this._currentX = 0;
    this._sensitivity = 0.008; // px -> normalised

    this._onTouchStart = this._onTouchStart.bind(this);
    this._onTouchMove = this._onTouchMove.bind(this);
    this._onTouchEnd = this._onTouchEnd.bind(this);
    this._onMouseDown = this._onMouseDown.bind(this);
    this._onMouseMove = this._onMouseMove.bind(this);
    this._onMouseUp = this._onMouseUp.bind(this);

    element.addEventListener('touchstart', this._onTouchStart, { passive: true });
    element.addEventListener('touchmove', this._onTouchMove, { passive: true });
    element.addEventListener('touchend', this._onTouchEnd, { passive: true });
    element.addEventListener('mousedown', this._onMouseDown);
    element.addEventListener('mousemove', this._onMouseMove);
    element.addEventListener('mouseup', this._onMouseUp);

    // Tap callback for UI (menu play button etc.)
    this.onTap = null;
  }

  /* ── Touch ─────────────────────────────────── */
  _onTouchStart(e) {
    const t = e.touches[0];
    this._startX = t.clientX;
    this._currentX = t.clientX;
    this.active = true;
  }

  _onTouchMove(e) {
    if (!this.active) return;
    const t = e.touches[0];
    this._currentX = t.clientX;
    const dx = this._currentX - this._startX;
    this.lateralInput = Math.max(-1, Math.min(1, dx * this._sensitivity));
  }

  _onTouchEnd(e) {
    // Detect tap (minimal movement)
    if (this.active && Math.abs(this._currentX - this._startX) < 10) {
      if (this.onTap) this.onTap();
    }
    this.active = false;
    this.lateralInput = 0;
  }

  /* ── Mouse (for desktop testing) ───────────── */
  _onMouseDown(e) {
    this._startX = e.clientX;
    this._currentX = e.clientX;
    this.active = true;
  }

  _onMouseMove(e) {
    if (!this.active) return;
    this._currentX = e.clientX;
    const dx = this._currentX - this._startX;
    this.lateralInput = Math.max(-1, Math.min(1, dx * this._sensitivity));
  }

  _onMouseUp() {
    if (this.active && Math.abs(this._currentX - this._startX) < 10) {
      if (this.onTap) this.onTap();
    }
    this.active = false;
    this.lateralInput = 0;
  }

  dispose() {
    this.element.removeEventListener('touchstart', this._onTouchStart);
    this.element.removeEventListener('touchmove', this._onTouchMove);
    this.element.removeEventListener('touchend', this._onTouchEnd);
    this.element.removeEventListener('mousedown', this._onMouseDown);
    this.element.removeEventListener('mousemove', this._onMouseMove);
    this.element.removeEventListener('mouseup', this._onMouseUp);
  }
}
