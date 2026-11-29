// Ember Clash — the fight itself: fighters, physics, combat and rounds.
// Phases: intro -> fight -> roundEnd -> (next round | matchEnd).
// The world only simulates; main.js turns world.events into sounds and
// the status line, render.js draws everything.
import { CFG } from './config.js';

function clamp(v, min, max) {
  return v < min ? min : v > max ? v : v;
}

function blankFighter(def, x, facing) {
  return {
    def,
    x,
    y: CFG.groundY,
    vx: 0,
    vy: 0,
    facing,
    hp: 100,
    wins: 0,
    state: 'idle', // idle | walk | jump | block | attack | hit | blockstun | ko | win
    stateT: 0,
    stunDur: 0,
    attack: null, // { kind, t, hasHit }
    blocking: false,
    onGround: true,
    walkCycle: 0,
    flash: 0,
  };
}

export class World {
  constructor() {
    this.particles = [];
    this.events = [];
    this.shake = 0;
    this.hitstop = 0;
    this.time = 0;
    this.endKind = 'ko'; // ko | time | draw
    this.resetMatch();
  }

  resetMatch() {
    this.round = 1;
    this.matchWinner = -1;
    this.fighters = [blankFighter(0, 430, 1), blankFighter(1, 850, -1)];
    this.resetRound();
  }

  resetRound() {
    const [a, b] = this.fighters;
    for (const f of this.fighters) {
      f.x = f === a ? 430 : 850;
      f.y = CFG.groundY;
      f.vx = 0;
      f.vy = 0;
      f.hp = 100;
      f.state = 'idle';
      f.stateT = 0;
      f.attack = null;
      f.blocking = false;
      f.onGround = true;
      f.flash = 0;
    }
    a.facing = 1;
    b.facing = -1;
    this.timer = CFG.roundTime;
    this.phase = 'intro';
    this.phaseT = 0;
    this.introBell = false;
    this.endKind = 'ko';
    this.particles.length = 0;
    this.hitstop = 0;
    this.shake = 0;
  }

  update(dt, snap) {
    this.time += dt;
    this.events.length = 0;
    // Hitstop freezes the whole fight for a few frames — the punch lands hard.
    if (this.hitstop > 0) {
      this.hitstop -= dt;
      return;
    }
    this.shake = Math.max(0, this.shake - dt * 26);
    this.updateParticles(dt);

    if (this.phase === 'intro') {
      this.phaseT += dt;
      if (this.phaseT >= 0.7 && !this.introBell) {
        this.introBell = true;
        this.events.push('bell');
      }
      if (this.phaseT >= 1.35) {
        this.phase = 'fight';
        this.phaseT = 0;
      }
      return;
    }
    if (this.phase === 'fight') {
      this.timer -= dt;
      if (this.timer <= 0) {
        this.timer = 0;
        this.endRoundByTime();
        return;
      }
      this.updateFighter(this.fighters[0], this.fighters[1], snap.p1, dt);
      this.updateFighter(this.fighters[1], this.fighters[0], snap.p2, dt);
      this.separate();
      return;
    }
    if (this.phase === 'roundEnd') {
      this.phaseT += dt;
      if (this.phaseT >= 2.1) {
        if (this.matchWinner >= 0) {
          this.phase = 'matchEnd';
          this.phaseT = 0;
        } else {
          this.round += 1;
          this.resetRound();
        }
      }
      return;
    }
    // matchEnd: the scene just sits there until the player restarts.
    this.phaseT += dt;
  }

  updateFighter(f, o, s, dt) {
    f.stateT += dt;
    if (f.flash > 0) f.flash -= dt;
    let moveDir = 0;

    if (f.state === 'ko' || f.state === 'win') {
      f.vx = 0;
    } else if (f.state === 'hit' || f.state === 'blockstun') {
      f.vx *= Math.max(0, 1 - 5 * dt);
      if (f.stateT >= f.stunDur) {
        f.state = 'idle';
        f.stateT = 0;
      }
    } else if (f.state === 'attack') {
      const atk = f.attack;
      const def = CFG.attacks[atk.kind];
      atk.t += dt;
      if (!atk.hasHit && atk.t >= def.startup && atk.t < def.startup + def.active) {
        if (this.tryHit(f, o, atk.kind)) atk.hasHit = true;
      }
      if (atk.t >= def.startup + def.active + def.recover) {
        f.state = 'idle';
        f.stateT = 0;
        f.attack = null;
      }
    } else {
      // idle | walk | jump | block — free to act.
      f.facing = o.x >= f.x ? 1 : -1;
      if (s.block && f.onGround) {
        f.state = 'block';
        f.blocking = true;
        f.vx = 0;
      } else {
        f.blocking = false;
        if (s.jump && f.onGround) {
          f.vy = -CFG.jumpVel;
          f.onGround = false;
          f.state = 'jump';
          f.stateT = 0;
        } else if (s.punch && f.onGround) {
          this.startAttack(f, 'punch');
        } else if (s.kick && f.onGround) {
          this.startAttack(f, 'kick');
        } else {
          moveDir = (s.right ? 1 : 0) - (s.left ? 1 : 0);
          if (moveDir !== 0) {
            f.state = f.onGround ? 'walk' : 'jump';
            f.walkCycle += dt * 11;
          } else if (f.onGround) {
            f.state = 'idle';
          } else {
            f.state = 'jump';
          }
        }
      }
    }

    // Horizontal velocity by state.
    if (f.state === 'walk') {
      f.vx = moveDir * CFG.walkSpeed;
    } else if (!f.onGround && f.state === 'jump') {
      const dir = (s.right ? 1 : 0) - (s.left ? 1 : 0);
      if (dir !== 0) f.vx = dir * CFG.walkSpeed * 0.8;
    } else if (f.state !== 'hit' && f.state !== 'blockstun' && f.onGround) {
      f.vx = 0;
    }

    // Vertical physics.
    if (!f.onGround) f.vy += CFG.gravity * dt;
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    if (f.y >= CFG.groundY) {
      const landedHard = !f.onGround && f.vy > 520;
      f.y = CFG.groundY;
      f.vy = 0;
      f.onGround = true;
      if (f.state === 'jump') {
        f.state = 'idle';
        f.stateT = 0;
      }
      if (landedHard) this.spawnDust(f.x, CFG.groundY);
    }
    f.x = clamp(f.x, 70, CFG.width - 70);
  }

  startAttack(f, kind) {
    f.state = 'attack';
    f.stateT = 0;
    f.attack = { kind, t: 0, hasHit: false };
    f.vx = 0;
    this.events.push('swing');
  }

  tryHit(f, o, kind) {
    const def = CFG.attacks[kind];
    const forward = (o.x - f.x) * f.facing;
    const verticalOk = Math.abs(o.y - f.y) < 120;
    if (forward < -20 || forward > def.range + 50 || !verticalOk) return false;

    const blocked = o.state === 'block' && o.facing === -f.facing;
    const impactX = o.x - f.facing * 28;
    const impactY = o.y - 130;
    if (blocked) {
      o.hp = Math.max(0, o.hp - def.chip);
      o.state = 'blockstun';
      o.stateT = 0;
      o.stunDur = def.blockstun;
      o.vx = f.facing * 150;
      this.spawnSparks(impactX, impactY, '#9fd8ff', 6);
      this.shake = Math.max(this.shake, 3);
      this.events.push('block');
      if (o.hp <= 0) this.endRound(f === this.fighters[0] ? 0 : 1);
      return true;
    }
    o.hp = Math.max(0, o.hp - def.damage);
    o.state = 'hit';
    o.stateT = 0;
    o.stunDur = def.hitstun;
    o.vx = f.facing * def.knockback;
    o.flash = 0.12;
    this.spawnSparks(impactX, impactY, '#ffd23f', kind === 'kick' ? 16 : 10);
    this.hitstop = kind === 'kick' ? CFG.hitstopKick : CFG.hitstopPunch;
    this.shake = Math.max(this.shake, kind === 'kick' ? CFG.shakeKick : CFG.shakePunch);
    this.events.push(kind === 'kick' ? 'kickHit' : 'punchHit');
    if (o.hp <= 0) this.endRound(f === this.fighters[0] ? 0 : 1);
    return true;
  }

  endRound(winnerIdx) {
    const winner = this.fighters[winnerIdx];
    const loser = this.fighters[1 - winnerIdx];
    winner.wins += 1;
    winner.state = 'win';
    winner.stateT = 0;
    winner.attack = null;
    winner.vx = 0;
    loser.state = 'ko';
    loser.stateT = 0;
    loser.attack = null;
    loser.vx = 0;
    this.endKind = 'ko';
    this.phase = 'roundEnd';
    this.phaseT = 0;
    this.events.push('ko');
    if (winner.wins >= CFG.winsNeeded) this.matchWinner = winnerIdx;
  }

  endRoundByTime() {
    const [a, b] = this.fighters;
    if (a.hp === b.hp) {
      // A draw replays the round: nobody scores.
      this.endKind = 'draw';
      a.state = 'idle';
      b.state = 'idle';
      this.phase = 'roundEnd';
      this.phaseT = 0;
      this.events.push('bell');
      return;
    }
    const winnerIdx = a.hp > b.hp ? 0 : 1;
    const winner = this.fighters[winnerIdx];
    const loser = this.fighters[1 - winnerIdx];
    winner.wins += 1;
    winner.state = 'win';
    winner.stateT = 0;
    loser.state = 'ko';
    loser.stateT = 0;
    this.endKind = 'time';
    this.phase = 'roundEnd';
    this.phaseT = 0;
    this.events.push('bell');
    if (winner.wins >= CFG.winsNeeded) this.matchWinner = winnerIdx;
  }

  // Fighters cannot walk through each other.
  separate() {
    const [a, b] = this.fighters;
    if (!a.onGround || !b.onGround) return;
    const min = 62;
    const dx = b.x - a.x;
    if (Math.abs(dx) < min) {
      const push = (min - Math.abs(dx)) / 2;
      const dir = dx >= 0 ? 1 : -1;
      a.x -= dir * push;
      b.x += dir * push;
    }
    a.x = clamp(a.x, 70, CFG.width - 70);
    b.x = clamp(b.x, 70, CFG.width - 70);
  }

  spawnSparks(x, y, color, n) {
    for (let i = 0; i < n; i++) {
      this.particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 560,
        vy: -Math.random() * 380 - 40,
        life: 0.32 + Math.random() * 0.16,
        size: 2 + Math.random() * 4,
        color,
        spark: true,
      });
    }
  }

  spawnDust(x, y) {
    for (let i = 0; i < 6; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 50,
        y: y - 4,
        vx: (Math.random() - 0.5) * 160,
        vy: -Math.random() * 90,
        life: 0.3 + Math.random() * 0.15,
        size: 3 + Math.random() * 4,
        color: '#8a7a96',
        spark: false,
      });
    }
  }

  updateParticles(dt) {
    for (const p of this.particles) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 1300 * dt;
      if (p.y > CFG.groundY - 2) {
        p.y = CFG.groundY - 2;
        p.vy *= -0.3;
      }
    }
    this.particles = this.particles.filter((p) => p.life > 0);
  }
}
