/**
 * Zero-dependency Web Audio API festive synthesizer.
 * Generates soft music-box / celesta Christmas chimes safe for iOS & Android Safari/Chrome.
 */
class FestiveAudioManager {
  private ctx: AudioContext | null = null;
  private muted = false;
  private ambientTimer: number | null = null;
  private melodyIndex = 0;

  // Gentle music-box Christmas chime motif (Hz)
  private readonly ambientNotes = [
    523.25, // C5
    659.25, // E5
    783.99, // G5
    659.25, // E5
    587.33, // D5
    783.99, // G5
    880.0,  // A5
    783.99, // G5
    659.25, // E5
    523.25, // C5
    587.33, // D5
    659.25, // E5
  ];

  public unlock(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    this.startAmbientLoop();
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(next: boolean): void {
    this.muted = next;
    if (next) {
      this.stopAmbientLoop();
    } else {
      this.unlock();
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  private playTone(
    freq: number,
    duration = 1.2,
    volume = 0.08,
    delay = 0,
    type: OscillatorType = 'sine',
  ): void {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const overtoneGain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    // Subtle bell harmonic at 2x frequency
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    overtoneGain.gain.setValueAtTime(0.0001, now);
    overtoneGain.gain.exponentialRampToValueAtTime(volume * 0.25, now + 0.02);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.55);

    osc.connect(gain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + duration + 0.05);
    overtone.stop(now + duration + 0.05);
  }

  private startAmbientLoop(): void {
    if (this.ambientTimer !== null || this.muted) return;
    this.ambientTimer = window.setInterval(() => {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      const note = this.ambientNotes[this.melodyIndex % this.ambientNotes.length];
      this.melodyIndex += 1;
      this.playTone(note, 1.8, 0.032, 0, 'sine');
    }, 1650);
  }

  private stopAmbientLoop(): void {
    if (this.ambientTimer !== null) {
      window.clearInterval(this.ambientTimer);
      this.ambientTimer = null;
    }
  }

  public playStartChime(): void {
    this.playTone(523.25, 1.3, 0.09, 0);
    this.playTone(659.25, 1.3, 0.09, 0.14);
    this.playTone(783.99, 1.5, 0.1, 0.28);
    this.playTone(1046.5, 1.9, 0.1, 0.42);
  }

  public playGiftReveal(): void {
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51];
    notes.forEach((n, idx) => {
      this.playTone(n, 1.4, 0.095, idx * 0.095, 'sine');
    });
  }

  public playFrameOpen(): void {
    this.playTone(659.25, 0.9, 0.075, 0);
    this.playTone(880.0, 1.1, 0.08, 0.1);
  }

  public playHeartBurst(): void {
    this.playTone(587.33, 1.1, 0.08, 0);
    this.playTone(739.99, 1.1, 0.08, 0.08);
    this.playTone(880.0, 1.4, 0.09, 0.16);
    this.playTone(1174.66, 1.6, 0.08, 0.24);
  }
}

export const audioManager = new FestiveAudioManager();
