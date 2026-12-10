// Tiny procedural music engine (Web Audio API).
// The catalogue has no audio files, so every track gets its own short
// generated loop: key from the track id, tempo from its BPM,
// major/minor from its mood and instrument colour from its genre.
const MAJOR = [0, 2, 4, 5, 7, 9, 11];
const MINOR = [0, 2, 3, 5, 7, 8, 10];
const PROGRESSIONS = { major: [0, 4, 5, 3], minor: [0, 5, 2, 6] };
const ARP = [0, 1, 2, 1, 3, 2, 1, 2];

const STYLES = {
  Electronic: { wave: 'sawtooth', cutoff: 2400, kick: true, hat: true },
  'Hip-Hop': { wave: 'square', cutoff: 1100, kick: true, hat: true },
  Rock: { wave: 'sawtooth', cutoff: 1700, kick: true, hat: true },
  'Lo-Fi': { wave: 'triangle', cutoff: 850, kick: true, hat: false },
  Pop: { wave: 'triangle', cutoff: 2600, kick: true, hat: true },
  Indie: { wave: 'triangle', cutoff: 2000, kick: true, hat: false },
  Jazz: { wave: 'sine', cutoff: 1600, kick: false, hat: true },
  'R&B': { wave: 'sine', cutoff: 1400, kick: true, hat: false },
  Classical: { wave: 'sine', cutoff: 2200, kick: false, hat: false },
  Acoustic: { wave: 'triangle', cutoff: 1800, kick: false, hat: false },
  Desi: { wave: 'triangle', cutoff: 2300, kick: true, hat: true },
};

const freq = (midi) => 440 * 2 ** ((midi - 69) / 12);
const hash = (s) => [...String(s)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

class Synth {
  constructor() {
    this.volume = 0.7;
    this.timer = null;
  }

  ensure() {
    if (this.ctx) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    this.ctx = new Ctx();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.volume * 0.22;
    this.filter = this.ctx.createBiquadFilter();
    this.filter.type = 'lowpass';
    this.filter.connect(this.master);
    this.master.connect(this.ctx.destination);
    // White-noise buffer for hi-hats
    const len = this.ctx.sampleRate * 0.1;
    this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = this.noise.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
  }

  play(track) {
    this.ensure();
    if (!this.ctx) return;
    clearInterval(this.timer);
    const h = hash(track._id);
    const minor = ['Sad', 'Chill', 'Focus'].includes(track.mood);
    this.cfg = {
      root: 50 + (h % 9),
      scale: minor ? MINOR : MAJOR,
      prog: PROGRESSIONS[minor ? 'minor' : 'major'],
      stepDur: 60 / (track.bpm || 100) / 2,
      style: STYLES[track.genre] || STYLES.Pop,
    };
    this.filter.frequency.value = this.cfg.style.cutoff;
    this.step = 0;
    this.nextTime = this.ctx.currentTime + 0.06;
    this.ctx.resume();
    this.timer = setInterval(() => this.schedule(), 25);
  }

  schedule() {
    if (!this.ctx || this.ctx.state !== 'running') return;
    while (this.nextTime < this.ctx.currentTime + 0.12) {
      this.playStep(this.step, this.nextTime);
      this.nextTime += this.cfg.stepDur;
      this.step += 1;
    }
  }

  note(scaleIndex, octave = 0) {
    const { scale, root } = this.cfg;
    const oct = Math.floor(scaleIndex / 7);
    return root + scale[((scaleIndex % 7) + 7) % 7] + 12 * (oct + octave);
  }

  tone(midi, t, dur, { wave = 'sine', gain = 0.1, attack = 0.01 } = {}) {
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = wave;
    osc.frequency.value = freq(midi);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(this.filter);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  playStep(step, t) {
    const { prog, style, stepDur } = this.cfg;
    const degree = prog[Math.floor(step / 8) % prog.length];
    const chord = [degree, degree + 2, degree + 4, degree + 7];

    if (step % 8 === 0) chord.slice(0, 3).forEach((d) => this.tone(this.note(d, -1), t, stepDur * 8.5, { gain: 0.05, attack: 0.25 }));
    if (step % 4 === 0) this.tone(this.note(degree, -2), t, stepDur * 3.5, { gain: 0.16, attack: 0.02 });
    this.tone(this.note(chord[ARP[step % 8]], 0), t, stepDur * 1.8, { wave: style.wave, gain: 0.07 });

    if (style.kick && step % 4 === 0) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.frequency.setValueAtTime(130, t);
      osc.frequency.exponentialRampToValueAtTime(40, t + 0.14);
      g.gain.setValueAtTime(0.55, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
      osc.connect(g).connect(this.master);
      osc.start(t);
      osc.stop(t + 0.22);
    }
    if (style.hat && step % 2 === 1) {
      const src = this.ctx.createBufferSource();
      const hp = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      src.buffer = this.noise;
      hp.type = 'highpass';
      hp.frequency.value = 7000;
      g.gain.setValueAtTime(0.05, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
      src.connect(hp).connect(g).connect(this.master);
      src.start(t);
      src.stop(t + 0.06);
    }
  }

  pause() { this.ctx?.suspend(); }
  resume() { this.ctx?.resume(); }

  stop() {
    clearInterval(this.timer);
    this.timer = null;
    this.ctx?.suspend();
  }

  setVolume(v) {
    this.volume = v;
    if (this.master) this.master.gain.setTargetAtTime(v * 0.22, this.ctx.currentTime, 0.05);
  }
}

export const synth = new Synth();
