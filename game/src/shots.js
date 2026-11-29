// Ember Clash — staged scenes for the ?shot= screenshot contract.
// Each scene steps the real simulation (no hand-placed pixels) and freezes
// the moment a hit spark is actually on screen, so the captured frame shows it.
//   start (seed 1)  — title screen
//   clash (seed 3)  — mid-fight, cover shot, spark visible
//   end   (seed 11) — match-over screen, Kira wins 2-0 by K.O.
//   play  (seed 7)  — mid-fight, second angle
import { makeRng } from './random.js';

const STEP = 1 / 60;

function blankSnap() {
  return {
    p1: { left: false, right: false, jump: false, block: false, punch: false, kick: false },
    p2: { left: false, right: false, jump: false, block: false, punch: false, kick: false },
    start: false,
    pause: false,
    restart: false,
  };
}

function stageFight(world, seed) {
  world.resetMatch();
  world.phase = 'fight';
  world.phaseT = 0;
  world.timer = 55;
  const rng = makeRng(seed * 7919 + 13);
  let sparkOnScreen = false;
  for (let i = 0; i < 60 * 12 && !sparkOnScreen; i++) {
    const snap = blankSnap();
    const [a, b] = world.fighters;
    const dist = Math.abs(a.x - b.x);
    if (dist > 125) {
      // Walk into range.
      snap.p1.right = true;
      snap.p2.left = true;
    } else if (i % 24 === 0) {
      snap.p1.punch = true;
    } else if (i % 24 === 12) {
      snap.p2.kick = true;
    } else if (i % 24 === 6 && rng() < 0.5) {
      snap.p2.punch = true;
    } else if (i % 24 === 18 && rng() < 0.5) {
      snap.p1.kick = true;
    }
    if (rng() < 0.06) snap.p2.block = true;
    world.update(STEP, snap);
    if (world.phase !== 'fight') {
      // A round ended mid-staging: start a fresh round and keep going.
      world.resetRound();
      world.phase = 'fight';
      world.phaseT = 0;
      world.timer = 55;
    }
    // Only accept a spark that is alive right now, not one from earlier.
    if (i > 90 && world.particles.some((p) => p.life > 0.12)) sparkOnScreen = true;
  }
}

function stageEnd(world) {
  // Kira takes the match 2-0: Volt is down, Kira is celebrating.
  world.resetMatch();
  world.round = 2;
  world.fighters[0].wins = 2;
  world.fighters[1].wins = 0;
  world.fighters[0].hp = 62;
  world.fighters[1].hp = 0;
  world.fighters[0].state = 'win';
  world.fighters[0].stateT = 0;
  world.fighters[1].state = 'ko';
  world.fighters[1].stateT = 0;
  world.phase = 'matchEnd';
  world.phaseT = 0;
  world.matchWinner = 0;
  world.endKind = 'ko';
  world.timer = 0;
}

export function stage(world, scene, seedStr) {
  const seed = Number(seedStr) || 1;
  if (scene === 'start') return; // Title screen: nothing to stage.
  if (scene === 'end') {
    stageEnd(world);
    return;
  }
  stageFight(world, seed);
}
