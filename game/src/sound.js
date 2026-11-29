// Ember Clash — synthesised sound effects with WebAudio. No audio files:
// every sound is an oscillator sweep and/or a filtered noise burst.
export class Sound {
  constructor() {
    this.ctx = null;
  }

  unlock() {
    if (!this.ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AC();
      } catch (e) {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  tone(freq0, freq1, dur, type, vol) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(1, freq0), t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, freq1), t + dur);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  noise(dur, vol, cutoff) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = cutoff;
    const gain = this.ctx.createGain();
    gain.gain.value = vol;
    src.connect(filter).connect(gain).connect(this.ctx.destination);
    src.start(t);
  }

  punch() {
    this.tone(170, 55, 0.12, 'sine', 0.5);
    this.noise(0.08, 0.35, 900);
  }

  kick() {
    this.tone(130, 38, 0.2, 'sine', 0.6);
    this.noise(0.14, 0.4, 600);
  }

  swing() {
    this.noise(0.09, 0.12, 2400);
  }

  block() {
    this.tone(880, 660, 0.07, 'square', 0.12);
    this.noise(0.05, 0.2, 3200);
  }

  ko() {
    this.tone(420, 55, 0.55, 'sawtooth', 0.4);
    this.noise(0.4, 0.3, 500);
  }

  bell() {
    this.tone(1180, 1180, 0.5, 'sine', 0.25);
    this.tone(1760, 1760, 0.4, 'sine', 0.12);
  }
}
