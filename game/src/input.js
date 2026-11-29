// Ember Clash — keyboard input for two players on one keyboard.
// Movement keys are held; jump / punch / kick are edge-triggered and are
// consumed once per fixed step by snapshot(), so a tap never double-fires.
const GAME_KEYS = [
  'KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyF', 'KeyG',
  'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Comma', 'Period',
  'Enter', 'Space', 'KeyP', 'Escape', 'KeyR',
];

export class Input {
  constructor() {
    this.held = new Set();
    this.pressed = new Set();
    this._down = (e) => {
      if (GAME_KEYS.includes(e.code)) e.preventDefault();
      this.held.add(e.code);
      if (!e.repeat) this.pressed.add(e.code);
    };
    this._up = (e) => {
      this.held.delete(e.code);
    };
    window.addEventListener('keydown', this._down);
    window.addEventListener('keyup', this._up);
  }

  snapshot() {
    const h = this.held;
    const p = this.pressed;
    const snap = {
      p1: {
        left: h.has('KeyA'),
        right: h.has('KeyD'),
        jump: p.has('KeyW'),
        block: h.has('KeyS'),
        punch: p.has('KeyF'),
        kick: p.has('KeyG'),
      },
      p2: {
        left: h.has('ArrowLeft'),
        right: h.has('ArrowRight'),
        jump: p.has('ArrowUp'),
        block: h.has('ArrowDown'),
        punch: p.has('Comma'),
        kick: p.has('Period'),
      },
      start: p.has('Enter') || p.has('Space'),
      pause: p.has('KeyP') || p.has('Escape'),
      restart: p.has('KeyR'),
    };
    this.pressed.clear();
    return snap;
  }

  // True once if the key was pressed since the last snapshot; consumes it.
  consume(code) {
    if (this.pressed.has(code)) {
      this.pressed.delete(code);
      return true;
    }
    return false;
  }

  drain() {
    this.pressed.clear();
  }
}
