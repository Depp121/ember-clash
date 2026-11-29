// Ember Clash — tuning, palette and fighter definitions.
// All values chosen fresh for this build: a fast, punchy rooftop duel.
export const CFG = {
  width: 1280,
  height: 720,
  groundY: 600,
  gravity: 2600,
  walkSpeed: 335,
  jumpVel: 990,
  roundTime: 60,
  winsNeeded: 2,
  hitstopPunch: 0.05,
  hitstopKick: 0.085,
  shakePunch: 5,
  shakeKick: 10,
  attacks: {
    punch: { range: 105, damage: 8, startup: 0.07, active: 0.09, recover: 0.17, hitstun: 0.3, blockstun: 0.16, knockback: 250, chip: 1 },
    kick: { range: 145, damage: 13, startup: 0.15, active: 0.1, recover: 0.3, hitstun: 0.45, blockstun: 0.24, knockback: 540, chip: 3 },
  },
};

export const FIGHTERS = [
  {
    id: 'kira',
    name: 'KIRA',
    title: 'The Ember Fox',
    kind: 'fox',
    body: '#e8491d',
    dark: '#8f1d0b',
    light: '#ffb347',
    accent: '#ffd23f',
    fur: '#ff7a2f',
    bar: '#ff5a2a',
  },
  {
    id: 'volt',
    name: 'VOLT',
    title: 'The Storm Hawk',
    kind: 'hawk',
    body: '#1f7fe8',
    dark: '#0b3a6e',
    light: '#7fd4ff',
    accent: '#b8f1ff',
    fur: '#3f9bf0',
    bar: '#2f8fe8',
  },
];
