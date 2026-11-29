// Ember Clash — game loop and mode wiring.
// Fixed timestep (1/60 s) so the fight plays the same on every machine.
// Modes: title -> game. ?shot=… stages a frozen scene for screenshots.
import { World } from './world.js';
import { Input } from './input.js';
import { Sound } from './sound.js';
import { render } from './render.js';
import { FIGHTERS, CFG } from './config.js';
import { stage } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const world = new World();
const input = new Input();
const sfx = new Sound();
window.addEventListener('keydown', () => sfx.unlock());

let mode = 'title';
let paused = false;
let frozen = false;

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) {
  stage(world, shot, params.get('seed'));
  if (shot !== 'start') mode = 'game';
  frozen = true;
}

function updateStatus() {
  if (mode === 'title') {
    statusEl.textContent = 'EMBER CLASH — Kira vs Volt — press Enter to fight';
    return;
  }
  const [a, b] = world.fighters;
  if (world.phase === 'matchEnd') {
    statusEl.textContent = `${FIGHTERS[world.matchWinner].name} wins the match — press Enter to fight again`;
    return;
  }
  statusEl.textContent =
    `Round ${world.round} — Kira ${Math.max(0, Math.ceil(a.hp))} · Volt ${Math.max(0, Math.ceil(b.hp))}` +
    ` — ${Math.max(0, Math.ceil(world.timer))}s — first to ${CFG.winsNeeded} rounds`;
}

function tick(step) {
  const snap = input.snapshot();
  if (mode === 'title') {
    if (snap.start) {
      mode = 'game';
      world.resetMatch();
      sfx.unlock();
      sfx.bell();
    }
    return;
  }
  if (snap.pause) {
    paused = true;
    return;
  }
  if (snap.restart) {
    world.resetMatch();
    return;
  }
  if (world.phase === 'matchEnd') {
    if (snap.start) {
      world.resetMatch();
      sfx.bell();
    }
    world.update(step, snap);
    return;
  }
  world.update(step, snap);
  for (const ev of world.events) {
    if (ev === 'punchHit') sfx.punch();
    else if (ev === 'kickHit') sfx.kick();
    else if (ev === 'swing') sfx.swing();
    else if (ev === 'block') sfx.block();
    else if (ev === 'ko') sfx.ko();
    else if (ev === 'bell') sfx.bell();
  }
  window.__dbg = {
    mode,
    phase: world.phase,
    round: world.round,
    hp: world.fighters.map((f) => Math.round(f.hp)),
    wins: world.fighters.map((f) => f.wins),
    timer: Math.ceil(world.timer),
  };
}

let last = performance.now();
let acc = 0;
const STEP = 1 / 60;

function frame(now) {
  requestAnimationFrame(frame);
  const dtms = Math.min(100, now - last);
  last = now;
  if (paused) {
    if (input.consume('KeyP') || input.consume('Escape')) paused = false;
    input.drain();
  } else if (!frozen) {
    acc += dtms / 1000;
    let n = 0;
    while (acc >= STEP && n < 5) {
      acc -= STEP;
      n += 1;
      tick(STEP);
    }
    if (n === 5) acc = 0;
  }
  render(ctx, world, mode, paused);
  updateStatus();
  if (shot && !window.__shotReady) window.__shotReady = true;
}

requestAnimationFrame(frame);
