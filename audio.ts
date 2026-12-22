/**
 * Procedural Web Audio arcade sound engine + synchronized Ukrainian dialogue voice handler.
 * Supports optional audio file hooks if recorded voice lines are later supplied.
 */
export class GymAudioEngine {
  private ctx: AudioContext | null = null;
  private musicTimer: number | null = null;
  private stepIdx = 0;
  public musicEnabled = true;
  public sfxEnabled = true;
  public voiceEnabled = true;
  private isPaused = false;
  private isPlaying = false;
  private rageActive = false;

  private ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public isUnlocked(): boolean {
    return this.ctx !== null && this.ctx.state === 'running';
  }

  public markPlayingIntent() {
    this.isPlaying = true;
    this.isPaused = false;
  }

  public unlock() {
    this.ensureContext();
    if (this.isPlaying && this.musicEnabled && this.musicTimer === null) {
      this.startMusicLoop();
    }
  }

  public startMusic() {
    this.isPlaying = true;
    this.isPaused = false;
    this.ensureContext();
    if (this.musicTimer !== null || !this.musicEnabled) return;
    this.startMusicLoop();
  }

  public setRageActive(active: boolean) {
    this.rageActive = active;
  }

  private startMusicLoop() {
    if (this.musicTimer !== null || !this.musicEnabled) return;

    const normalBass = [110, 110, 130.81, 146.83, 110, 110, 164.81, 146.83];
    const normalLead = [440, 0, 523.25, 0, 587.33, 523.25, 440, 392];

    const rageBass = [146.83, 146.83, 174.61, 196.0, 146.83, 220.0, 196.0, 174.61];
    const rageLead = [587.33, 659.25, 698.46, 587.33, 880.0, 698.46, 659.25, 587.33];

    this.musicTimer = window.setInterval(() => {
      if (!this.musicEnabled || !this.isPlaying || this.isPaused || !this.ctx || this.ctx.state !== 'running') {
        return;
      }
      const now = this.ctx.currentTime;
      const idx = this.stepIdx % normalBass.length;

      if (this.rageActive) {
        // Double-intensity aggressive Rage Mode driving riff
        this.playTone(rageBass[idx], 0.12, 'sawtooth', 0.048, now);
        this.playTone(rageLead[idx], 0.085, 'square', 0.028, now);
        this.playNoise(0.045, 0.024, 2400, now);
      } else {
        this.playTone(normalBass[idx], 0.14, 'triangle', 0.045, now);
        const leadFreq = normalLead[idx];
        if (leadFreq > 0 && this.stepIdx % 16 >= 4) {
          this.playTone(leadFreq, 0.09, 'square', 0.018, now);
        }
        if (this.stepIdx % 2 === 0) {
          this.playNoise(0.035, 0.016, 1800, now);
        }
      }

      this.stepIdx++;
    }, 185);
  }

  public stopMusic() {
    this.isPlaying = false;
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  public setPaused(paused: boolean) {
    this.isPaused = paused;
  }

  public setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    if (!enabled) {
      if (this.musicTimer !== null) {
        window.clearInterval(this.musicTimer);
        this.musicTimer = null;
      }
    } else if (this.isPlaying) {
      this.startMusic();
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    startTime?: number,
    endFreq?: number,
  ) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const t = startTime ?? this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + duration);
    }
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.0008, t + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  private playNoise(duration: number, volume: number, cutoffHz: number, startTime?: number) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const t = startTime ?? this.ctx.currentTime;
    const bufferSize = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoffHz, t);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(t);
  }

  public playFootstep() {
    if (!this.sfxEnabled) return;
    // Soft hollow thump mimicking bare feet on EVA foam mats
    const pitchJitter = 0.92 + Math.random() * 0.16;
    this.playTone(95 * pitchJitter, 0.055, 'sine', 0.05, undefined, 45);
    this.playNoise(0.03, 0.015, 550);
  }

  public playLaneShift() {
    if (!this.sfxEnabled) return;
    this.playTone(220, 0.07, 'triangle', 0.045, undefined, 330);
  }

  public playJump() {
    if (!this.sfxEnabled) return;
    this.playTone(210, 0.18, 'square', 0.045, undefined, 540);
  }

  public playLand() {
    if (!this.sfxEnabled) return;
    this.playTone(130, 0.09, 'sine', 0.075, undefined, 48);
    this.playNoise(0.06, 0.03, 420);
  }

  public playSlide() {
    if (!this.sfxEnabled) return;
    this.playNoise(0.24, 0.04, 1100);
    this.playTone(260, 0.16, 'triangle', 0.035, undefined, 120);
  }

  public playCoin() {
    if (!this.sfxEnabled) return;
    const t = this.ctx?.currentTime ?? 0;
    const jitter = 0.95 + Math.random() * 0.1;
    this.playTone(987.77 * jitter, 0.08, 'square', 0.055, t);
    this.playTone(1318.5 * jitter, 0.14, 'square', 0.055, t + 0.055);
  }

  public playObstacleBump() {
    if (!this.sfxEnabled) return;
    this.playTone(165, 0.18, 'sawtooth', 0.08, undefined, 55);
    this.playNoise(0.12, 0.05, 680);
  }

  public playCoachSwingAndBonk() {
    if (!this.sfxEnabled) return;
    const t = this.ctx?.currentTime ?? 0;
    // Stick whoosh
    this.playNoise(0.12, 0.055, 1600, t);
    // Comedic cartoon bonk!
    this.playTone(480, 0.12, 'triangle', 0.12, t + 0.06, 120);
    this.playTone(240, 0.16, 'square', 0.065, t + 0.08, 620);
  }

  public playShieldActivate() {
    if (!this.sfxEnabled) return;
    const t = this.ctx?.currentTime ?? 0;
    this.playTone(392, 0.22, 'triangle', 0.09, t, 784);
    this.playTone(587.33, 0.26, 'sine', 0.08, t + 0.06, 1174.66);
    this.playTone(784, 0.32, 'square', 0.04, t + 0.11, 1568);
  }

  public playShieldBlock() {
    if (!this.sfxEnabled) return;
    const t = this.ctx?.currentTime ?? 0;
    this.playTone(720, 0.1, 'triangle', 0.065, t, 1240);
    this.playNoise(0.05, 0.025, 2200, t);
  }

  public playRageActivate() {
    if (!this.sfxEnabled) return;
    const t = this.ctx?.currentTime ?? 0;
    this.playTone(196, 0.28, 'sawtooth', 0.09, t, 293.66);
    this.playTone(130.81, 0.35, 'sawtooth', 0.09, t + 0.04, 110);
    this.playTone(392, 0.22, 'square', 0.06, t + 0.16, 261.63);
  }

  public playChocolateThrow() {
    if (!this.sfxEnabled) return;
    const t = this.ctx?.currentTime ?? 0;
    this.playTone(320, 0.12, 'triangle', 0.075, t, 690);
    this.playNoise(0.06, 0.03, 1900, t + 0.04);
  }

  public playCoachSlip() {
    if (!this.sfxEnabled) return;
    const t = this.ctx?.currentTime ?? 0;
    this.playTone(540, 0.16, 'sine', 0.1, t, 1420);
    this.playTone(1280, 0.18, 'sine', 0.09, t + 0.14, 240);
    this.playTone(220, 0.22, 'triangle', 0.11, t + 0.3, 460);
    this.playNoise(0.14, 0.055, 780, t + 0.28);
  }

  public playFoodThrow() {
    if (!this.sfxEnabled) return;
    const t = this.ctx?.currentTime ?? 0;
    this.playTone(290, 0.11, 'square', 0.06, t, 640);
    this.playNoise(0.08, 0.038, 1500, t + 0.02);
  }

  public playFoodHit() {
    if (!this.sfxEnabled) return;
    const t = this.ctx?.currentTime ?? 0;
    // Funny cartoon splat + boing!
    this.playNoise(0.13, 0.085, 920, t);
    this.playTone(340, 0.1, 'sawtooth', 0.09, t, 110);
    this.playTone(520, 0.14, 'triangle', 0.08, t + 0.07, 860);
  }

  public playPurchase() {
    if (!this.sfxEnabled) return;
    const t = this.ctx?.currentTime ?? 0;
    this.playTone(523.25, 0.09, 'square', 0.07, t);
    this.playTone(659.25, 0.09, 'square', 0.07, t + 0.07);
    this.playTone(783.99, 0.11, 'square', 0.07, t + 0.14);
    this.playTone(1046.5, 0.22, 'triangle', 0.085, t + 0.22);
  }

  public playGameOver() {
    if (!this.sfxEnabled) return;
    const t = this.ctx?.currentTime ?? 0;
    this.playTone(392, 0.2, 'sawtooth', 0.06, t);
    this.playTone(349.23, 0.2, 'sawtooth', 0.06, t + 0.2);
    this.playTone(311.13, 0.22, 'sawtooth', 0.06, t + 0.4);
    this.playTone(261.63, 0.55, 'sawtooth', 0.065, t + 0.62, 180);
  }

  /**
   * Plays synchronized voice line via Web Speech API if available.
   * - Hit 1 & 2: "Coach Артур!"
   * - Hit 3 / Game Over: "Простите меня... coach..."
   */
  public speakLine(text: string, isFinalApology: boolean) {
    if (!this.voiceEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      const isRussianLine =
        text.includes('Простите') || text.includes('Coach Артур');
      utter.lang = isRussianLine ? 'ru-RU' : 'uk-UA';
      const voices = window.speechSynthesis.getVoices();
      const preferredVoice = isRussianLine
        ? voices.find((v) => v.lang.toLowerCase().startsWith('ru'))
        : voices.find((v) => v.lang.toLowerCase().startsWith('uk'));
      if (preferredVoice) {
        utter.voice = preferredVoice;
      }
      utter.rate = isFinalApology ? 0.84 : 1.15;
      utter.pitch = isFinalApology ? 0.8 : 1.2;
      utter.volume = 0.85;
      window.speechSynthesis.speak(utter);
    } catch {
      // Safe no-op fallback if speech synthesis is unsupported in headless browser
    }
  }

  public dispose() {
    this.stopMusic();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
