/**
 * Procedural Web Audio synthesizer for StrikeDash v2.0:
 * - Zero external asset dependencies or licensing issues
 * - Never autoplays before explicit user interaction
 * - Independent SFX and Cyberpunk Synthwave Music toggles
 */
class SoundManager {
  constructor() {
    this.ctx = null;
    this.sfxGain = null;
    this.musicGain = null;
    this.soundEnabled = true;
    this.musicEnabled = true;
    this.hasInteracted = false;
    this.musicTimer = null;
    this.stepIndex = 0;
  }

  initContext() {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.sfxGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.soundEnabled ? 0.9 : 0;
      this.musicGain.gain.value = this.musicEnabled ? 0.22 : 0;
      this.sfxGain.connect(this.ctx.destination);
      this.musicGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  unlockByUserGesture() {
    this.hasInteracted = true;
    const ctx = this.initContext();
    if (ctx && this.musicEnabled && !this.musicTimer) {
      this.startMusicLoop();
    }
  }

  setEnabled(enabled) {
    this.soundEnabled = Boolean(enabled);
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(
        this.soundEnabled ? 0.9 : 0,
        this.ctx.currentTime,
        0.02
      );
    }
  }

  setMusicEnabled(enabled) {
    this.musicEnabled = Boolean(enabled);
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(
        this.musicEnabled ? 0.22 : 0,
        this.ctx.currentTime,
        0.04
      );
    }
    if (!this.musicEnabled) {
      this.stopMusicLoop();
    } else if (this.hasInteracted) {
      this.initContext();
      this.startMusicLoop();
    }
  }

  startMusicLoop() {
    if (this.musicTimer || !this.musicEnabled || !this.hasInteracted) return;
    const ctx = this.initContext();
    if (!ctx) return;

    // 120 BPM night-run pulse with a restrained low-end pattern.
    const bassNotes = [55, 55, 55, 55, 43.65, 43.65, 49, 41.2]; // A1 -> F1 -> G1 -> E1
    const arpNotes = [220, 261.63, 329.63, 392, 174.61, 220, 293.66, 329.63];

    this.musicTimer = setInterval(() => {
      if (!this.ctx || !this.musicEnabled || this.ctx.state !== "running") return;
      const now = this.ctx.currentTime;
      const idx = this.stepIndex % 8;
      this.stepIndex++;

      // Driving sub-saw bass pulse
      const bassOsc = this.ctx.createOscillator();
      const bassFilter = this.ctx.createBiquadFilter();
      const bassEnv = this.ctx.createGain();
      bassOsc.type = "sawtooth";
      bassOsc.frequency.setValueAtTime(bassNotes[idx], now);
      bassFilter.type = "lowpass";
      bassFilter.frequency.setValueAtTime(idx % 2 === 0 ? 420 : 280, now);
      bassEnv.gain.setValueAtTime(0.001, now);
      bassEnv.gain.linearRampToValueAtTime(0.28, now + 0.015);
      bassEnv.gain.exponentialRampToValueAtTime(0.001, now + 0.21);
      bassOsc.connect(bassFilter);
      bassFilter.connect(bassEnv);
      bassEnv.connect(this.musicGain);
      bassOsc.start(now);
      bassOsc.stop(now + 0.22);

      // Subtle atmospheric cyber arp every other step
      if (idx % 2 === 0 || idx === 7) {
        const arpOsc = this.ctx.createOscillator();
        const arpEnv = this.ctx.createGain();
        arpOsc.type = "triangle";
        arpOsc.frequency.setValueAtTime(arpNotes[idx], now);
        arpEnv.gain.setValueAtTime(0.001, now);
        arpEnv.gain.linearRampToValueAtTime(0.12, now + 0.01);
        arpEnv.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        arpOsc.connect(arpEnv);
        arpEnv.connect(this.musicGain);
        arpOsc.start(now);
        arpOsc.stop(now + 0.19);
      }

      // Soft electronic kick on beats 0 and 4
      if (idx % 4 === 0) {
        const kick = this.ctx.createOscillator();
        const kickEnv = this.ctx.createGain();
        kick.type = "sine";
        kick.frequency.setValueAtTime(115, now);
        kick.frequency.exponentialRampToValueAtTime(38, now + 0.11);
        kickEnv.gain.setValueAtTime(0.32, now);
        kickEnv.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        kick.connect(kickEnv);
        kickEnv.connect(this.musicGain);
        kick.start(now);
        kick.stop(now + 0.13);
      }
    }, 235);
  }

  stopMusicLoop() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  ensureSfxContext() {
    if (!this.soundEnabled) return null;
    this.hasInteracted = true;
    return this.initContext();
  }

  playClick() {
    const ctx = this.ensureSfxContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(980, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.045);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  playJump() {
    const ctx = this.ensureSfxContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(610, now + 0.13);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  playLanding() {
    const ctx = this.ensureSfxContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.08);
    gain.gain.setValueAtTime(0.13, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.095);
  }

  playScore() {
    const ctx = this.ensureSfxContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(720, now);
    osc.frequency.exponentialRampToValueAtTime(1040, now + 0.07);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  playEnvironmentUnlock() {
    const ctx = this.ensureSfxContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [440, 554.37, 659.25, 880].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + idx * 0.055);
      gain.gain.setValueAtTime(0.08, now + idx * 0.055);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.055 + 0.18);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now + idx * 0.055);
      osc.stop(now + idx * 0.055 + 0.19);
    });
  }

  playCollision() {
    const ctx = this.ensureSfxContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Punchy low impact
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = "sawtooth";
    sub.frequency.setValueAtTime(150, now);
    sub.frequency.exponentialRampToValueAtTime(36, now + 0.18);
    subGain.gain.setValueAtTime(0.24, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    sub.connect(subGain);
    subGain.connect(this.sfxGain);
    sub.start(now);
    sub.stop(now + 0.21);

    // Brief filtered electric crackle
    const bufferSize = Math.floor(ctx.sampleRate * 0.14);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1200;
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.18, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(this.sfxGain);
    noise.start(now);
  }

  playGameOver() {
    const ctx = this.ensureSfxContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [330, 261.63, 196, 110].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.72, now + idx * 0.08 + 0.16);
      gain.gain.setValueAtTime(0.11, now + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.18);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.2);
    });
  }
}

export const soundManager = new SoundManager();
