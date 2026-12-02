'use client';

import type { FarmAnimalId } from './FarmGraphics';

type SfxType =
  | 'chime'
  | 'boing'
  | 'pop'
  | 'crunch'
  | 'knock'
  | 'fanfare'
  | 'tick'
  | 'whoosh'
  | 'whistle'
  | 'sparkle';

class FarmAudioEngine {
  private ctx: AudioContext | null = null;
  private bgmTimer: number | null = null;
  private bgmStep = 0;
  private isBgmPlaying = false;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public playSfx(type: SfxType, enabled = true) {
    if (!enabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    switch (type) {
      case 'chime': {
        // Happy marimba triad (C5 - E5 - G5 - C6)
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now + idx * 0.08);
          gain.gain.setValueAtTime(0.18, now + idx * 0.08);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.35);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + idx * 0.08);
          osc.stop(now + idx * 0.08 + 0.36);
        });
        break;
      }

      case 'boing': {
        // Gentle cartoon spring boing
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(140, now + 0.14);
        osc.frequency.exponentialRampToValueAtTime(260, now + 0.28);
        osc.frequency.exponentialRampToValueAtTime(175, now + 0.42);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.45);
        break;
      }

      case 'pop': {
        // Crisp soap bubble pop
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(360, now);
        osc.frequency.exponentialRampToValueAtTime(980, now + 0.09);
        gain.gain.setValueAtTime(0.24, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.12);
        break;
      }

      case 'crunch': {
        // Happy apple munch / crunch (two quick bursts)
        [0, 0.13].forEach((offset, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(340 + i * 110, now + offset);
          osc.frequency.exponentialRampToValueAtTime(180, now + offset + 0.09);
          gain.gain.setValueAtTime(0.22, now + offset);
          gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.1);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + offset);
          osc.stop(now + offset + 0.11);
        });
        break;
      }

      case 'knock': {
        // Wooden barn door knock-knock
        [0, 0.14].forEach((offset) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(180, now + offset);
          osc.frequency.exponentialRampToValueAtTime(75, now + offset + 0.08);
          gain.gain.setValueAtTime(0.28, now + offset);
          gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.09);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + offset);
          osc.stop(now + offset + 0.1);
        });
        break;
      }

      case 'tick': {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(740, now);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.06);
        break;
      }

      case 'whoosh': {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(280, now);
        osc.frequency.exponentialRampToValueAtTime(620, now + 0.18);
        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.21);
        break;
      }

      case 'whistle': {
        // Dual-tone Steam Train Whistle ("Choo-Choo!")
        [0, 0.34].forEach((offset) => {
          [587.33, 739.99].forEach((freq) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, now + offset);
            osc.frequency.linearRampToValueAtTime(freq * 1.03, now + offset + 0.24);
            gain.gain.setValueAtTime(0.14, now + offset);
            gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.28);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now + offset);
            osc.stop(now + offset + 0.29);
          });
        });
        break;
      }

      case 'sparkle': {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.exponentialRampToValueAtTime(1760, now + 0.12);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.15);
        break;
      }

      case 'fanfare': {
        // Celebration melody (C5 - E5 - G5 - C6 - G5 - C6)
        const melody = [
          { f: 523.25, t: 0, d: 0.14 },
          { f: 659.25, t: 0.14, d: 0.14 },
          { f: 783.99, t: 0.28, d: 0.14 },
          { f: 1046.5, t: 0.42, d: 0.24 },
          { f: 783.99, t: 0.68, d: 0.14 },
          { f: 1046.5, t: 0.84, d: 0.45 },
        ];
        melody.forEach((n) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(n.f, now + n.t);
          gain.gain.setValueAtTime(0.2, now + n.t);
          gain.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.d);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + n.t);
          osc.stop(now + n.t + n.d + 0.02);
        });
        break;
      }
    }
  }

  public playScaleNote(step: number, enabled = true) {
    if (!enabled) return;
    const ctx = this.getContext();
    if (!ctx) return;
    const scale = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 987.77, 1046.5];
    const freq = scale[Math.max(0, Math.min(scale.length - 1, step))];
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  public playAnimalCue(animal: FarmAnimalId, enabled = true) {
    if (!enabled) return;
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    switch (animal) {
      case 'cow': {
        // Low resonant "Moooo"
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(145, now);
        osc.frequency.linearRampToValueAtTime(165, now + 0.22);
        osc.frequency.linearRampToValueAtTime(125, now + 0.55);
        gain.gain.setValueAtTime(0.09, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
        osc.start(now);
        osc.stop(now + 0.6);
        break;
      }
      case 'pig': {
        // Double "Oink-oink"
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(280, now);
        osc.frequency.exponentialRampToValueAtTime(420, now + 0.1);
        osc.frequency.setValueAtTime(290, now + 0.15);
        osc.frequency.exponentialRampToValueAtTime(450, now + 0.26);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        osc.start(now);
        osc.stop(now + 0.3);
        break;
      }
      case 'sheep': {
        // Vibrato "Baaaa"
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(340, now);
        osc.frequency.setValueAtTime(365, now + 0.08);
        osc.frequency.setValueAtTime(335, now + 0.16);
        osc.frequency.setValueAtTime(360, now + 0.24);
        osc.frequency.setValueAtTime(320, now + 0.34);
        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
        osc.start(now);
        osc.stop(now + 0.44);
        break;
      }
      case 'duck': {
        // Quick nasal "Quack-quack"
        osc.type = 'square';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(360, now + 0.1);
        osc.frequency.setValueAtTime(540, now + 0.14);
        osc.frequency.exponentialRampToValueAtTime(350, now + 0.24);
        gain.gain.setValueAtTime(0.07, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
        osc.start(now);
        osc.stop(now + 0.28);
        break;
      }
      case 'horse': {
        // High whinny cascade
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(660, now);
        osc.frequency.linearRampToValueAtTime(760, now + 0.1);
        osc.frequency.linearRampToValueAtTime(520, now + 0.25);
        osc.frequency.linearRampToValueAtTime(390, now + 0.42);
        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        osc.start(now);
        osc.stop(now + 0.46);
        break;
      }
      case 'chicken': {
        // Plucky "Cluck-cluck-cluck"
        osc.type = 'sine';
        osc.frequency.setValueAtTime(620, now);
        osc.frequency.setValueAtTime(740, now + 0.08);
        osc.frequency.setValueAtTime(880, now + 0.16);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
        osc.start(now);
        osc.stop(now + 0.28);
        break;
      }
    }
  }

  public startBgm() {
    if (this.isBgmPlaying || typeof window === 'undefined') return;
    const ctx = this.getContext();
    if (!ctx) return;

    this.isBgmPlaying = true;
    // Gentle pastoral pentatonic marimba loop (Old MacDonald / Sunny Pasture feel)
    const pattern = [
      392.0, // G4
      392.0, // G4
      392.0, // G4
      293.66, // D4
      329.63, // E4
      329.63, // E4
      293.66, // D4
      0, // rest
      493.88, // B4
      493.88, // B4
      440.0, // A4
      440.0, // A4
      392.0, // G4
      0, // rest
      293.66, // D4
      0, // rest
    ];

    const tick = () => {
      if (!this.isBgmPlaying) return;
      const activeCtx = this.getContext();
      if (!activeCtx) return;

      const freq = pattern[this.bgmStep % pattern.length];
      this.bgmStep += 1;

      if (freq > 0) {
        const now = activeCtx.currentTime;
        const osc = activeCtx.createOscillator();
        const gain = activeCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        // Very soft classroom background volume so voice prompts stand out clearly
        gain.gain.setValueAtTime(0.045, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
        osc.connect(gain);
        gain.connect(activeCtx.destination);
        osc.start(now);
        osc.stop(now + 0.34);
      }
    };

    tick();
    this.bgmTimer = window.setInterval(tick, 380);
  }

  public stopBgm() {
    this.isBgmPlaying = false;
    if (this.bgmTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }
}

export const farmAudio = new FarmAudioEngine();

export function speakEnglish(text: string, enabled = true) {
  if (!enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const enUsVoice =
      voices.find((v) => v.lang === 'en-US' && v.name.toLowerCase().includes('Samantha')) ||
      voices.find((v) => v.lang === 'en-US') ||
      voices.find((v) => v.lang.startsWith('en'));
    if (enUsVoice) utter.voice = enUsVoice;
    utter.lang = 'en-US';
    utter.rate = 0.88;
    utter.pitch = 1.08;
    window.speechSynthesis.speak(utter);
  } catch {
    // Graceful progressive enhancement
  }
}
