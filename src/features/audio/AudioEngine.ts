import type { NoteName } from '../chords/types';
import { getNoteFrequency } from '../chords/noteUtils';

interface PlayingOscillator {
  oscillator: OscillatorNode;
  gain: GainNode;
}

/**
 * Pure audio engine — no React dependencies.
 * Manages WebAudio oscillators for playing single notes and chords.
 */
export class AudioEngine {
  private audioContext: AudioContext | null = null;
  private playingOscillators: PlayingOscillator[] = [];

  private getContext(): AudioContext {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    return this.audioContext;
  }

  playNote(note: NoteName, octave: number, duration: number = 0.5): void {
    const ctx = this.getContext();
    const frequency = getNoteFrequency(note, octave);

    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();

    oscillator.frequency.value = frequency;
    oscillator.type = 'sine';

    const now = ctx.currentTime;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.3, now + 0.02);
    gain.gain.linearRampToValueAtTime(0.2, now + duration - 0.1);
    gain.gain.linearRampToValueAtTime(0, now + duration);

    oscillator.connect(gain);
    gain.connect(ctx.destination);

    oscillator.start(now);
    oscillator.stop(now + duration);

    this.playingOscillators.push({ oscillator, gain });

    setTimeout(() => {
      this.playingOscillators = this.playingOscillators.filter(
        osc => osc.oscillator !== oscillator,
      );
    }, duration * 1000);
  }

  playChord(notes: Array<{ note: NoteName; octave: number }>, duration: number = 1.0): void {
    const ctx = this.getContext();
    const now = ctx.currentTime;

    // Stop any currently playing notes first
    this.stopAll();

    notes.forEach(({ note, octave }) => {
      const frequency = getNoteFrequency(note, octave);

      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();

      oscillator.frequency.value = frequency;
      oscillator.type = 'sine';

      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.25, now + 0.05);
      gain.gain.linearRampToValueAtTime(0.2, now + duration - 0.1);
      gain.gain.linearRampToValueAtTime(0, now + duration);

      oscillator.connect(gain);
      gain.connect(ctx.destination);

      oscillator.start(now);
      oscillator.stop(now + duration);

      this.playingOscillators.push({ oscillator, gain });
    });

    setTimeout(() => {
      this.playingOscillators = [];
    }, duration * 1000);
  }

  stopAll(): void {
    this.playingOscillators.forEach(({ oscillator }) => {
      try {
        oscillator.stop();
      } catch {
        // Already stopped
      }
    });
    this.playingOscillators = [];
  }
}
