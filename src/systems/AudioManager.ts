import type { SettingsManager } from './Settings';

type SoundName =
  | 'jump'
  | 'slide'
  | 'switch'
  | 'collect'
  | 'rare'
  | 'powerup'
  | 'hit'
  | 'shield'
  | 'menu'
  | 'select'
  | 'countdown'
  | 'go'
  | 'achievement';

interface ToneSpec {
  freq: number;
  endFreq?: number;
  duration: number;
  type: OscillatorType;
  gain?: number;
}

/**
 * Procedural audio using the Web Audio API — no external asset files required.
 * Each SFX is a short synthesised tone/sweep. A slow ambient drone provides
 * atmosphere. Everything respects the user's volume + mute settings.
 */
const SOUNDS: Record<SoundName, ToneSpec> = {
  jump: { freq: 440, endFreq: 720, duration: 0.14, type: 'square', gain: 0.5 },
  slide: {
    freq: 320,
    endFreq: 160,
    duration: 0.18,
    type: 'sawtooth',
    gain: 0.4,
  },
  switch: { freq: 600, duration: 0.06, type: 'triangle', gain: 0.35 },
  collect: {
    freq: 880,
    endFreq: 1180,
    duration: 0.09,
    type: 'triangle',
    gain: 0.45,
  },
  rare: {
    freq: 1046,
    endFreq: 1568,
    duration: 0.16,
    type: 'triangle',
    gain: 0.5,
  },
  powerup: {
    freq: 523,
    endFreq: 1046,
    duration: 0.28,
    type: 'sawtooth',
    gain: 0.5,
  },
  hit: { freq: 200, endFreq: 60, duration: 0.32, type: 'sawtooth', gain: 0.6 },
  shield: { freq: 700, endFreq: 400, duration: 0.22, type: 'sine', gain: 0.5 },
  menu: { freq: 500, duration: 0.05, type: 'sine', gain: 0.3 },
  select: {
    freq: 660,
    endFreq: 990,
    duration: 0.1,
    type: 'triangle',
    gain: 0.4,
  },
  countdown: { freq: 440, duration: 0.12, type: 'sine', gain: 0.5 },
  go: { freq: 880, endFreq: 1320, duration: 0.25, type: 'square', gain: 0.55 },
  achievement: {
    freq: 784,
    endFreq: 1568,
    duration: 0.4,
    type: 'triangle',
    gain: 0.5,
  },
};

export class AudioManager {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private ambientNodes: OscillatorNode[] = [];
  private ready = false;

  constructor(private settings: SettingsManager) {
    this.settings.onChange(() => this.applyVolume());
  }

  /** Lazily create the AudioContext on first user gesture (autoplay policy). */
  unlock(): void {
    if (this.ready) {
      void this.ctx?.resume();
      return;
    }
    const Ctor =
      typeof window !== 'undefined'
        ? (window.AudioContext ??
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext)
        : undefined;
    if (!Ctor) return;
    try {
      this.ctx = new Ctor();
      this.master = this.ctx.createGain();
      this.master.connect(this.ctx.destination);
      this.ambientGain = this.ctx.createGain();
      this.ambientGain.connect(this.master);
      this.ready = true;
      this.applyVolume();
    } catch {
      this.ready = false;
    }
  }

  private effectiveMaster(): number {
    const s = this.settings.get();
    return s.muted ? 0 : s.masterVolume;
  }

  private applyVolume(): void {
    if (!this.master || !this.ctx) return;
    this.master.gain.setTargetAtTime(
      this.effectiveMaster(),
      this.ctx.currentTime,
      0.02,
    );
    if (this.ambientGain) {
      const s = this.settings.get();
      this.ambientGain.gain.setTargetAtTime(
        s.muted ? 0 : s.musicVolume * 0.12,
        this.ctx.currentTime,
        0.1,
      );
    }
  }

  play(name: SoundName): void {
    if (!this.ready || !this.ctx || !this.master) return;
    const s = this.settings.get();
    if (s.muted || s.sfxVolume <= 0) return;
    const spec = SOUNDS[name];
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = spec.type;
    osc.frequency.setValueAtTime(spec.freq, now);
    if (spec.endFreq) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(1, spec.endFreq),
        now + spec.duration,
      );
    }
    const peak = (spec.gain ?? 0.4) * s.sfxVolume;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + spec.duration);

    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + spec.duration + 0.02);
  }

  /** Start a low ambient drone (tunnel atmosphere). */
  startAmbient(): void {
    if (!this.ready || !this.ctx || !this.ambientGain) return;
    if (this.ambientNodes.length) return;
    const freqs = [55, 82.5, 110];
    for (const f of freqs) {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = f;
      const g = this.ctx.createGain();
      g.gain.value = 0.5;
      osc.connect(g);
      g.connect(this.ambientGain);
      osc.start();
      this.ambientNodes.push(osc);
    }
    this.applyVolume();
  }

  stopAmbient(): void {
    for (const osc of this.ambientNodes) {
      try {
        osc.stop();
      } catch {
        /* already stopped */
      }
    }
    this.ambientNodes = [];
  }
}
