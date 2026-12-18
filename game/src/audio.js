// Synthesised gamelan: pentatonic metallophone plucks and a deep gong,
// all WebAudio oscillators. No audio files, no network, mute with M.
const SCALE = [261.63, 293.66, 349.23, 392.0, 440.0, 523.25, 587.33, 698.46];

export const audio = {
  ctx: null,
  muted: false,
  step: 0,

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return true;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
      return true;
    } catch (err) {
      return false;
    }
  },

  pluck(freq, when, gain, decay) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime + (when || 0);
    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const amp = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    overtone.type = 'triangle';
    overtone.frequency.value = freq * 2.76; // inharmonic bronze partial
    const overAmp = this.ctx.createGain();
    overAmp.gain.value = 0.18;
    amp.gain.setValueAtTime(gain || 0.16, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + (decay || 0.9));
    osc.connect(amp);
    overtone.connect(overAmp);
    overAmp.connect(amp);
    amp.connect(this.ctx.destination);
    osc.start(t); overtone.start(t);
    osc.stop(t + (decay || 0.9) + 0.05);
    overtone.stop(t + (decay || 0.9) + 0.05);
  },

  gong(big) {
    if (!this.ctx || this.muted) return;
    const base = big ? 65.41 : 98.0;
    [1, 1.48, 2.09, 2.94].forEach((ratio, i) => {
      this.pluck(base * ratio, i * 0.012, 0.22 / (i + 1), big ? 2.6 : 1.5);
    });
  },

  cardSlide() { this.pluck(SCALE[this.step++ % SCALE.length] * 2, 0, 0.05, 0.25); },
  dealTick(i) { this.pluck(SCALE[i % SCALE.length], 0, 0.045, 0.3); },
  trickWin(combos) {
    const notes = combos && combos.length ? [0, 2, 4, 5, 7] : [0, 2, 4];
    notes.forEach((n, i) => this.pluck(SCALE[n], i * 0.09, 0.14, 1.0));
    if (combos && combos.length >= 2) this.gong(false);
  },
  trickLose() {
    this.pluck(SCALE[3] / 2, 0, 0.12, 0.8);
    this.pluck(SCALE[1] / 2, 0.14, 0.12, 1.0);
  },
  draft() { [4, 5, 7].forEach((n, i) => this.pluck(SCALE[n], i * 0.08, 0.12, 0.8)); },
  victory() {
    [0, 2, 4, 5, 7, 5, 4, 7].forEach((n, i) => this.pluck(SCALE[n], i * 0.16, 0.16, 1.4));
    this.gong(true);
  },
  defeat() {
    [4, 3, 2, 1, 0].forEach((n, i) => this.pluck(SCALE[n] / 2, i * 0.22, 0.14, 1.4));
    this.gong(true);
  },
  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  },
};
