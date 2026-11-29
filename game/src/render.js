// Ember Clash — everything drawn on the canvas: sunset rooftop arena,
// two vector fighters (fox vs hawk), particles, HUD, banners, title screen.
// The skyline is generated once from a fixed seed so every load looks the same.
import { CFG, FIGHTERS } from './config.js';
import { makeRng } from './random.js';

const W = CFG.width;
const H = CFG.height;
const GY = CFG.groundY;

function buildSkyline(rng, count, minH, maxH, litChance) {
  const buildings = [];
  let x = -20;
  for (let i = 0; i < count; i++) {
    const w = 60 + rng() * 90;
    const h = minH + rng() * (maxH - minH);
    const windows = [];
    const cols = Math.floor(w / 22);
    const rows = Math.floor(h / 30);
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        if (rng() < litChance) windows.push([12 + c * 22, 16 + r * 30]);
      }
    }
    buildings.push({ x, w, h, windows, antenna: rng() < 0.3 });
    x += w + 8 + rng() * 30;
  }
  return buildings;
}

const skyRng = makeRng(20261129);
const FAR = buildSkyline(skyRng, 16, 120, 300, 0.5);
const NEAR = buildSkyline(skyRng, 12, 60, 190, 0.35);

function limb(ctx, x1, y1, x2, y2, w, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function drawSky(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, GY);
  g.addColorStop(0, '#2b1a4e');
  g.addColorStop(0.45, '#7a2d63');
  g.addColorStop(0.75, '#e85d3d');
  g.addColorStop(1, '#ffb347');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, GY + 2);
}

function drawSun(ctx) {
  const sx = 640;
  const sy = 300;
  const glow = ctx.createRadialGradient(sx, sy, 10, sx, sy, 220);
  glow.addColorStop(0, 'rgba(255, 214, 120, 0.9)');
  glow.addColorStop(0.4, 'rgba(255, 150, 80, 0.35)');
  glow.addColorStop(1, 'rgba(255, 150, 80, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sx - 220, sy - 220, 440, 440);
  ctx.fillStyle = '#ffd97a';
  ctx.beginPath();
  ctx.arc(sx, sy, 62, 0, Math.PI * 2);
  ctx.fill();
}

function drawSkyline(ctx, list, color, litColor) {
  ctx.fillStyle = color;
  for (const b of list) {
    ctx.fillRect(b.x, GY - b.h, b.w, b.h);
    if (b.antenna) {
      ctx.fillRect(b.x + b.w / 2 - 1, GY - b.h - 26, 2, 26);
      ctx.fillStyle = '#ff5a5a';
      ctx.fillRect(b.x + b.w / 2 - 2, GY - b.h - 30, 4, 4);
      ctx.fillStyle = color;
    }
  }
  ctx.fillStyle = litColor;
  for (const b of list) {
    for (const [wx, wy] of b.windows) {
      ctx.fillRect(b.x + wx, GY - b.h + wy, 9, 12);
    }
  }
}

function drawRoof(ctx) {
  // Rooftop slab, edge highlight and a couple of vents / AC boxes.
  ctx.fillStyle = '#3d2b4d';
  ctx.fillRect(0, GY, W, H - GY);
  ctx.fillStyle = '#5a3f6e';
  ctx.fillRect(0, GY, W, 8);
  ctx.fillStyle = '#2a1d38';
  ctx.fillRect(60, GY - 34, 90, 34);
  ctx.fillRect(1120, GY - 26, 110, 26);
  ctx.fillStyle = '#241631';
  ctx.fillRect(60, GY - 40, 90, 6);
  ctx.fillRect(1120, GY - 32, 110, 6);
  // Safety line down the middle of the roof.
  ctx.strokeStyle = 'rgba(255, 210, 63, 0.5)';
  ctx.lineWidth = 3;
  ctx.setLineDash([18, 14]);
  ctx.beginPath();
  ctx.moveTo(0, GY + 62);
  ctx.lineTo(W, GY + 62);
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawFighter(ctx, f, now) {
  const def = FIGHTERS[f.def];
  ctx.save();
  ctx.translate(f.x, f.y);

  if (f.state === 'ko') {
    // Lying flat on the roof, stars circling the head.
    ctx.scale(f.facing, 1);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 95, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = def.body;
    ctx.beginPath();
    ctx.ellipse(-10, -16, 78, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = def.light;
    ctx.beginPath();
    ctx.ellipse(-10, -22, 60, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = def.body;
    ctx.beginPath();
    ctx.arc(72, -18, 22, 0, Math.PI * 2);
    ctx.fill();
    if (def.kind === 'fox') {
      ctx.beginPath();
      ctx.moveTo(58, -34);
      ctx.lineTo(64, -56);
      ctx.lineTo(74, -36);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = def.accent;
      ctx.beginPath();
      ctx.moveTo(90, -22);
      ctx.lineTo(108, -14);
      ctx.lineTo(90, -8);
      ctx.closePath();
      ctx.fill();
    }
    // Dizzy stars.
    ctx.fillStyle = '#ffd23f';
    for (let i = 0; i < 3; i++) {
      const a = now * 2 + (i * Math.PI * 2) / 3;
      ctx.beginPath();
      ctx.arc(72 + Math.cos(a) * 34, -52 + Math.sin(a) * 10, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  // Shadow.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 56, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.scale(f.facing, 1);
  if (f.state === 'hit') ctx.rotate(-0.16);
  if (f.state === 'block') ctx.translate(0, 8);

  const t = f.walkCycle;
  const swing = f.state === 'walk' ? Math.sin(t) * 16 : 0;
  const airborne = !f.onGround;
  const atk = f.attack;
  const atkDef = atk ? { punch: 0, kick: 0 } : null;
  void atkDef;

  // Tail (fox) / wing (hawk) on the back side.
  if (def.kind === 'fox') {
    ctx.fillStyle = def.fur;
    ctx.beginPath();
    ctx.moveTo(-14, -92);
    ctx.quadraticCurveTo(-78, -110, -86, -52);
    ctx.quadraticCurveTo(-60, -46, -34, -66);
    ctx.quadraticCurveTo(-24, -72, -14, -78);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff3e0';
    ctx.beginPath();
    ctx.moveTo(-72, -64);
    ctx.quadraticCurveTo(-84, -58, -86, -52);
    ctx.quadraticCurveTo(-70, -48, -58, -56);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = def.dark;
    ctx.beginPath();
    ctx.moveTo(-12, -140);
    ctx.quadraticCurveTo(-66, -128, -74, -84);
    ctx.quadraticCurveTo(-44, -88, -26, -104);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = def.light;
    ctx.beginPath();
    ctx.moveTo(-20, -128);
    ctx.quadraticCurveTo(-52, -118, -58, -96);
    ctx.quadraticCurveTo(-38, -98, -24, -108);
    ctx.closePath();
    ctx.fill();
  }

  // Legs.
  const hipY = -96;
  if (atk && atk.kind === 'kick') {
    const ext = Math.min(1, Math.max(0, (atk.t - 0.1) / 0.08));
    const legX = 18 + ext * 62;
    limb(ctx, 0, hipY, legX, -52 + ext * 18, 15, def.dark);
    ctx.fillStyle = def.accent;
    ctx.beginPath();
    ctx.arc(legX + 8, -50 + ext * 18, 9, 0, Math.PI * 2);
    ctx.fill();
    limb(ctx, -6, hipY, -22, -6, 14, def.dark);
  } else if (airborne) {
    limb(ctx, 0, hipY, 20, -42, 14, def.dark);
    limb(ctx, -4, hipY, -26, -50, 14, def.dark);
  } else {
    limb(ctx, 0, hipY, 14 + swing, -4, 14, def.dark);
    limb(ctx, -4, hipY, -16 - swing, -4, 14, def.dark);
  }

  // Torso.
  ctx.fillStyle = def.body;
  ctx.beginPath();
  ctx.moveTo(-26, -150);
  ctx.quadraticCurveTo(-30, -96, -14, -88);
  ctx.lineTo(16, -88);
  ctx.quadraticCurveTo(28, -96, 26, -150);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = def.light;
  ctx.beginPath();
  ctx.ellipse(4, -118, 13, 24, 0, 0, Math.PI * 2);
  ctx.fill();

  // Back arm.
  limb(ctx, -8, -138, -30, -108, 11, def.dark);

  // Front arm: punch extends, block crosses, win raises it.
  if (atk && atk.kind === 'punch') {
    const ext = Math.min(1, Math.max(0, (atk.t - 0.04) / 0.06));
    const fistX = 22 + ext * 58;
    limb(ctx, 10, -136, fistX, -132, 12, def.body);
    ctx.fillStyle = def.accent;
    ctx.beginPath();
    ctx.arc(fistX + 6, -132, 10, 0, Math.PI * 2);
    ctx.fill();
  } else if (f.state === 'win') {
    const bounce = Math.sin(now * 6) * 4;
    limb(ctx, 10, -136, 30, -196 + bounce, 12, def.body);
    ctx.fillStyle = def.accent;
    ctx.beginPath();
    ctx.arc(32, -200 + bounce, 11, 0, Math.PI * 2);
    ctx.fill();
  } else if (f.state === 'block') {
    limb(ctx, 10, -136, 34, -116, 12, def.body);
    limb(ctx, -6, -136, 30, -128, 11, def.dark);
  } else {
    limb(ctx, 10, -136, 30, -104, 12, def.body);
  }

  // Head.
  ctx.fillStyle = def.body;
  ctx.beginPath();
  ctx.arc(8, -168, 26, 0, Math.PI * 2);
  ctx.fill();
  if (def.kind === 'fox') {
    ctx.fillStyle = def.body;
    ctx.beginPath();
    ctx.moveTo(-12, -186);
    ctx.lineTo(-6, -212);
    ctx.lineTo(4, -188);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(12, -190);
    ctx.lineTo(22, -212);
    ctx.lineTo(28, -186);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = def.light;
    ctx.beginPath();
    ctx.moveTo(28, -168);
    ctx.lineTo(48, -160);
    ctx.lineTo(28, -152);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = def.dark;
    ctx.beginPath();
    ctx.moveTo(-4, -190);
    ctx.lineTo(6, -210);
    ctx.lineTo(14, -190);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = def.accent;
    ctx.beginPath();
    ctx.moveTo(30, -172);
    ctx.lineTo(50, -164);
    ctx.lineTo(30, -156);
    ctx.closePath();
    ctx.fill();
  }
  // Eye.
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(18, -172, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1026';
  ctx.beginPath();
  ctx.arc(20, -172, 3, 0, Math.PI * 2);
  ctx.fill();

  // Hit flash: a white veil over the fighter for a few frames.
  if (f.flash > 0) {
    ctx.globalAlpha = Math.min(0.7, f.flash * 5);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(0, -100, 42, 100, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function drawParticles(ctx, world) {
  for (const p of world.particles) {
    const a = Math.max(0, Math.min(1, p.life / 0.4));
    ctx.globalAlpha = a;
    ctx.fillStyle = p.color;
    if (p.spark) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(Math.atan2(p.vy, p.vx));
      ctx.fillRect(-p.size * 2, -p.size / 2, p.size * 4, p.size);
      ctx.restore();
    } else {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

function healthBar(ctx, x, y, w, h, f, flip) {
  ctx.fillStyle = 'rgba(10, 4, 18, 0.8)';
  ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
  ctx.fillStyle = '#3a2440';
  ctx.fillRect(x, y, w, h);
  const frac = Math.max(0, f.hp / 100);
  const fw = w * frac;
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, FIGHTERS[f.def].bar);
  grad.addColorStop(1, FIGHTERS[f.def].light);
  ctx.fillStyle = grad;
  if (flip) ctx.fillRect(x + w - fw, y, fw, h);
  else ctx.fillRect(x, y, fw, h);
  // Low-health pulse.
  if (f.hp <= 25 && f.hp > 0) {
    ctx.strokeStyle = 'rgba(255, 60, 60, 0.8)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 3, y - 3, w + 6, h + 6);
  }
}

function drawHud(ctx, world) {
  const [a, b] = world.fighters;
  healthBar(ctx, 40, 30, 480, 26, a, false);
  healthBar(ctx, 760, 30, 480, 26, b, true);
  ctx.font = 'bold 24px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('KIRA', 42, 84);
  ctx.textAlign = 'right';
  ctx.fillText('VOLT', 1238, 84);
  ctx.textAlign = 'center';
  // Round pips.
  for (let i = 0; i < 2; i++) {
    ctx.fillStyle = i < a.wins ? '#ffd23f' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(180 + i * 30, 84, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = i < b.wins ? '#ffd23f' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(1100 - i * 30, 84, 9, 0, Math.PI * 2);
    ctx.fill();
  }
  // Timer.
  ctx.fillStyle = 'rgba(10, 4, 18, 0.8)';
  ctx.beginPath();
  ctx.arc(640, 46, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffd23f';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px Arial, sans-serif';
  ctx.fillText(String(Math.max(0, Math.ceil(world.timer))), 640, 56);
}

function banner(ctx, text, sub, color, size) {
  ctx.textAlign = 'center';
  ctx.font = `bold ${size}px Arial, sans-serif`;
  ctx.lineWidth = 10;
  ctx.strokeStyle = 'rgba(20, 6, 30, 0.9)';
  ctx.strokeText(text, 640, 330);
  ctx.fillStyle = color;
  ctx.fillText(text, 640, 330);
  if (sub) {
    ctx.font = '28px Arial, sans-serif';
    ctx.lineWidth = 6;
    ctx.strokeText(sub, 640, 380);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(sub, 640, 380);
  }
}

function drawBanners(ctx, world) {
  if (world.phase === 'intro') {
    if (world.phaseT < 0.75) banner(ctx, `ROUND ${world.round}`, null, '#ffffff', 84);
    else banner(ctx, 'FIGHT!', null, '#ffd23f', 104);
  } else if (world.phase === 'roundEnd') {
    if (world.endKind === 'ko') banner(ctx, 'K.O.!', null, '#ff4d2e', 120);
    else if (world.endKind === 'time') banner(ctx, 'TIME UP!', null, '#ffd23f', 96);
    else banner(ctx, 'DRAW', 'Round replayed', '#ffffff', 96);
  } else if (world.phase === 'matchEnd') {
    const winner = FIGHTERS[world.matchWinner];
    banner(ctx, `${winner.name} WINS!`, `${world.fighters[0].wins} — ${world.fighters[1].wins}  ·  Press Enter to fight again`, winner.accent, 88);
  }
}

function drawTitle(ctx, world, now) {
  const [a, b] = world.fighters;
  ctx.fillStyle = 'rgba(18, 6, 30, 0.45)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.font = 'bold 96px Arial, sans-serif';
  ctx.lineWidth = 12;
  ctx.strokeStyle = 'rgba(20, 6, 30, 0.95)';
  ctx.strokeText('EMBER CLASH', 640, 190);
  const grad = ctx.createLinearGradient(0, 120, 0, 200);
  grad.addColorStop(0, '#ffd23f');
  grad.addColorStop(1, '#ff5a2a');
  ctx.fillStyle = grad;
  ctx.fillText('EMBER CLASH', 640, 190);
  ctx.font = 'bold 30px Arial, sans-serif';
  ctx.fillStyle = '#ffb347';
  ctx.fillText('KIRA the Ember Fox', 400, 250);
  ctx.fillStyle = '#7fd4ff';
  ctx.fillText('VOLT the Storm Hawk', 880, 250);
  ctx.fillStyle = '#ffffff';
  ctx.font = '26px Arial, sans-serif';
  ctx.fillText('vs', 640, 250);
  ctx.font = '20px Arial, sans-serif';
  ctx.fillStyle = '#e8ddf2';
  ctx.fillText('P1  A/D move · W jump · S block · F punch · G kick', 640, 420);
  ctx.fillText('P2  ←/→ move · ↑ jump · ↓ block · , punch · . kick', 640, 450);
  ctx.fillText('First to 2 rounds wins · 60-second rounds · blocking stops almost all damage', 640, 486);
  if (Math.floor(now * 1.6) % 2 === 0) {
    ctx.font = 'bold 30px Arial, sans-serif';
    ctx.fillStyle = '#ffd23f';
    ctx.fillText('PRESS ENTER TO FIGHT', 640, 560);
  }
  void a;
  void b;
}

function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(10, 4, 18, 0.6)';
  ctx.fillRect(0, 0, W, H);
  banner(ctx, 'PAUSED', 'Press P to resume', '#ffffff', 72);
}

export function render(ctx, world, mode, paused) {
  const now = performance.now() / 1000;
  ctx.save();
  if (world.shake > 0.2) {
    ctx.translate((Math.random() - 0.5) * world.shake, (Math.random() - 0.5) * world.shake);
  }
  drawSky(ctx);
  drawSun(ctx);
  drawSkyline(ctx, FAR, '#3a2350', '#ffb347');
  drawSkyline(ctx, NEAR, '#241631', '#ff9a5c');
  drawRoof(ctx);
  if (mode === 'title') {
    drawFighter(ctx, world.fighters[0], now);
    drawFighter(ctx, world.fighters[1], now);
    drawTitle(ctx, world, now);
  } else {
    drawFighter(ctx, world.fighters[0], now);
    drawFighter(ctx, world.fighters[1], now);
    drawParticles(ctx, world);
    drawHud(ctx, world);
    drawBanners(ctx, world);
    if (paused) drawPaused(ctx);
  }
  ctx.restore();
}
