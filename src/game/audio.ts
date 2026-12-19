import type { TurretStyle, WeaponId } from './types';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  public muted = false;
  private lastShotAt = 0;
  private lastHitAt = 0;
  private pickupStreak = 0;
  private lastPickupAt = 0;

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    if (!this.noiseBuffer && this.ctx) {
      const sampleRate = this.ctx.sampleRate;
      const length = Math.floor(sampleRate * 0.45);
      const buffer = this.ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }
    return this.ctx;
  }

  public unlock(): void {
    this.ensureContext();
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
  }

  public playShot(weapon: WeaponId, turretStyle?: TurretStyle): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    if (now - this.lastShotAt < 0.032) return;
    this.lastShotAt = now;

    let profile = weapon;
    if (
      profile !== 'dshk' &&
      profile !== 'vulcan' &&
      profile !== 'shotgun' &&
      profile !== 'railgun' &&
      profile !== 'plasma' &&
      profile !== 'viper' &&
      profile !== 'flak' &&
      profile !== 'hydra' &&
      profile !== 'solar' &&
      profile !== 'thunder' &&
      profile !== 'gauss' &&
      profile !== 'cryo' &&
      profile !== 'sawblade' &&
      profile !== 'tesla' &&
      profile !== 'mortar_mg' &&
      profile !== 'laser' &&
      profile !== 'vortex' &&
      profile !== 'omega'
    ) {
      const styleMap: Record<TurretStyle, string> = {
        heavy_mg: 'dshk',
        shotgun: 'shotgun',
        minigun: 'vulcan',
        twin_acid: 'viper',
        railgun: 'railgun',
        flak: 'flak',
        plasma: 'plasma',
        hydra: 'hydra',
        flamer: 'solar',
        thunder: 'thunder',
        cryo: 'cryo',
        sawblade: 'sawblade',
        tesla: 'tesla',
        mortar: 'mortar_mg',
        laser: 'laser',
        vortex: 'vortex',
        omega: 'omega',
      };
      profile = turretStyle ? styleMap[turretStyle] : 'dshk';
    }

    if (profile === 'dshk') {
      this.playTone(ctx, 'sawtooth', 165, 52, 0.09, 0.08);
      this.playNoiseBurst(ctx, 0.055, 950, 0.07);
    } else if (profile === 'vulcan') {
      this.playTone(ctx, 'square', 220 + Math.random() * 35, 85, 0.04, 0.032);
      this.playNoiseBurst(ctx, 0.03, 1800, 0.04);
    } else if (profile === 'shotgun') {
      this.playTone(ctx, 'triangle', 140, 38, 0.14, 0.13);
      this.playNoiseBurst(ctx, 0.13, 620, 0.12);
    } else if (profile === 'railgun') {
      this.playTone(ctx, 'sawtooth', 880, 120, 0.16, 0.085);
      this.playTone(ctx, 'sine', 1320, 260, 0.14, 0.055);
    } else if (profile === 'plasma') {
      this.playTone(ctx, 'sine', 340, 80, 0.14, 0.1);
      this.playTone(ctx, 'triangle', 510, 140, 0.1, 0.05);
    } else if (profile === 'viper') {
      this.playTone(ctx, 'square', 380 + Math.random() * 45, 130, 0.05, 0.045);
      this.playNoiseBurst(ctx, 0.04, 2100, 0.04);
    } else if (profile === 'flak') {
      this.playTone(ctx, 'sawtooth', 120, 42, 0.11, 0.1);
      this.playNoiseBurst(ctx, 0.085, 760, 0.09);
    } else if (profile === 'hydra') {
      this.playNoiseBurst(ctx, 0.12, 1600, 0.06);
      this.playTone(ctx, 'triangle', 420, 760, 0.1, 0.05);
    } else if (profile === 'solar') {
      this.playNoiseBurst(ctx, 0.09, 1250, 0.07);
      this.playTone(ctx, 'sawtooth', 260, 180, 0.07, 0.03);
    } else if (profile === 'thunder') {
      this.playTone(ctx, 'sawtooth', 620, 75, 0.2, 0.12);
      this.playNoiseBurst(ctx, 0.14, 980, 0.09);
      this.playTone(ctx, 'sine', 1100, 190, 0.16, 0.06);
    } else if (profile === 'gauss') {
      this.playTone(ctx, 'sawtooth', 1120, 140, 0.15, 0.1);
      this.playTone(ctx, 'sine', 420, 110, 0.11, 0.07);
    } else if (profile === 'cryo') {
      this.playTone(ctx, 'sine', 780, 480, 0.09, 0.06);
      this.playNoiseBurst(ctx, 0.055, 2800, 0.045);
    } else if (profile === 'sawblade') {
      this.playTone(ctx, 'sawtooth', 520, 290, 0.09, 0.07);
      this.playTone(ctx, 'square', 840, 620, 0.06, 0.03);
    } else if (profile === 'tesla') {
      this.playTone(ctx, 'square', 680 + Math.random() * 140, 190, 0.08, 0.055);
      this.playNoiseBurst(ctx, 0.05, 3200, 0.05);
    } else if (profile === 'mortar_mg') {
      this.playTone(ctx, 'triangle', 105, 35, 0.18, 0.14);
      this.playNoiseBurst(ctx, 0.12, 520, 0.11);
    } else if (profile === 'laser') {
      this.playTone(ctx, 'sine', 1380, 740, 0.08, 0.06);
      this.playTone(ctx, 'triangle', 920, 560, 0.07, 0.04);
    } else if (profile === 'vortex') {
      this.playTone(ctx, 'sine', 240, 620, 0.18, 0.11);
      this.playTone(ctx, 'sawtooth', 120, 65, 0.22, 0.08);
    } else if (profile === 'omega') {
      this.playTone(ctx, 'sawtooth', 420, 960, 0.14, 0.09);
      this.playNoiseBurst(ctx, 0.13, 1800, 0.08);
    }
  }

  public playHit(armored = false): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    if (now - this.lastHitAt < 0.045) return;
    this.lastHitAt = now;
    if (armored) {
      this.playTone(ctx, 'triangle', 520, 280, 0.045, 0.035);
    } else {
      this.playTone(ctx, 'sine', 260, 120, 0.035, 0.03);
    }
  }

  public playExplosion(scale = 1): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const dur = Math.min(0.45, 0.18 + scale * 0.14);
    this.playTone(ctx, 'sawtooth', 95, 24, dur, Math.min(0.18, 0.09 * scale));
    this.playNoiseBurst(ctx, dur, 380 / Math.max(0.7, scale * 0.6), Math.min(0.16, 0.1 * scale));
  }

  public playPickup(isRepair = false): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    if (isRepair) {
      this.playTone(ctx, 'sine', 440, 660, 0.14, 0.08);
      this.playTone(ctx, 'sine', 660, 880, 0.18, 0.07, 0.08);
      return;
    }
    if (now - this.lastPickupAt < 0.8) {
      this.pickupStreak = Math.min(10, this.pickupStreak + 1);
    } else {
      this.pickupStreak = 0;
    }
    this.lastPickupAt = now;
    const freq = 520 + this.pickupStreak * 42;
    this.playTone(ctx, 'sine', freq, freq * 1.25, 0.075, 0.048);
  }

  public playCoin(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.playTone(ctx, 'triangle', 980, 1320, 0.08, 0.06);
    this.playTone(ctx, 'sine', 1320, 1760, 0.11, 0.055, 0.045);
  }

  public playPurchase(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, idx) => {
      this.playTone(ctx, 'triangle', f, f * 1.02, 0.2, 0.08, idx * 0.055);
    });
  }

  public playLevelUp(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((f, idx) => {
      this.playTone(ctx, 'triangle', f, f * 1.01, 0.28, 0.075, idx * 0.065);
    });
  }

  public playSkill(skill: 'nitro' | 'emp' | 'missiles' | 'overdrive'): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (skill === 'nitro') {
      this.playNoiseBurst(ctx, 0.32, 700, 0.12);
      this.playTone(ctx, 'sawtooth', 120, 320, 0.28, 0.075);
    } else if (skill === 'emp') {
      this.playTone(ctx, 'sine', 920, 70, 0.42, 0.13);
      this.playTone(ctx, 'square', 460, 55, 0.34, 0.05);
    } else if (skill === 'missiles') {
      this.playNoiseBurst(ctx, 0.22, 1300, 0.08);
      this.playTone(ctx, 'triangle', 320, 640, 0.18, 0.06);
    } else if (skill === 'overdrive') {
      this.playTone(ctx, 'sawtooth', 260, 780, 0.24, 0.07);
      this.playTone(ctx, 'sine', 520, 1040, 0.28, 0.06, 0.08);
    }
  }

  public playPlayerDamage(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.playTone(ctx, 'sawtooth', 150, 42, 0.22, 0.13);
    this.playNoiseBurst(ctx, 0.16, 480, 0.1);
  }

  public playWeaponSwitch(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.playTone(ctx, 'triangle', 360, 520, 0.06, 0.045);
  }

  public playBossHorn(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.playTone(ctx, 'sawtooth', 82, 76, 0.65, 0.11);
    this.playTone(ctx, 'sawtooth', 123, 114, 0.65, 0.08, 0.05);
  }

  public playGameOver(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const notes = [330, 293.66, 246.94, 196];
    notes.forEach((f, idx) => {
      this.playTone(ctx, 'sawtooth', f, f * 0.96, 0.3, 0.065, idx * 0.1);
    });
  }

  public playVictory(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const notes = [392, 493.88, 587.33, 783.99, 987.77];
    notes.forEach((f, idx) => {
      this.playTone(ctx, 'triangle', f, f * 1.01, 0.32, 0.09, idx * 0.085);
    });
  }

  public playReloadStart(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.playTone(ctx, 'triangle', 280, 150, 0.06, 0.055);
    this.playNoiseBurst(ctx, 0.045, 900, 0.045);
  }

  public playReloadDone(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.playTone(ctx, 'square', 420, 620, 0.05, 0.045);
    this.playTone(ctx, 'triangle', 740, 880, 0.07, 0.055, 0.055);
  }

  public playAchievement(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const notes = [587.33, 783.99, 987.77, 1174.66];
    notes.forEach((f, idx) => {
      this.playTone(ctx, 'sine', f, f * 1.005, 0.25, 0.08, idx * 0.07);
    });
  }

  private playTone(
    ctx: AudioContext,
    type: OscillatorType,
    startFreq: number,
    endFreq: number,
    duration: number,
    gainPeak: number,
    delay = 0
  ): void {
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, startFreq), t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t0 + duration);

    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(gainPeak, t0 + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  private playNoiseBurst(
    ctx: AudioContext,
    duration: number,
    filterFreq: number,
    gainPeak: number
  ): void {
    if (!this.noiseBuffer) return;
    const t0 = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterFreq, t0);
    filter.frequency.exponentialRampToValueAtTime(Math.max(120, filterFreq * 0.25), t0 + duration);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(gainPeak, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(t0);
    src.stop(t0 + duration + 0.02);
  }
}

export const soundEngine = new SoundEngine();
