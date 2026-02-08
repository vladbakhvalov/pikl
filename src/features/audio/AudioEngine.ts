import type { NoteName } from '../chords/types';
import { getNoteFrequency } from '../chords/noteUtils';
import {
  DEFAULT_NOTE_DURATION,
  NOTE_ATTACK_GAIN,
  NOTE_ATTACK_TIME,
  NOTE_SUSTAIN_GAIN,
  NOTE_RELEASE_TIME,
  DEFAULT_CHORD_DURATION,
  CHORD_ATTACK_GAIN,
  CHORD_ATTACK_TIME,
  CHORD_SUSTAIN_GAIN,
  CHORD_RELEASE_TIME,
  OSCILLATOR_TYPE,
} from './constants';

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

  playNote(note: NoteName, octave: number, duration: number = DEFAULT_NOTE_DURATION): void {
    let ctx: AudioContext;
    try {
      ctx = this.getContext();
    } catch {
      // AudioContext may be blocked by autoplay policy — silently bail out
      return;
    }
    const frequency = getNoteFrequency(note, octave);

    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();

    oscillator.frequency.value = frequency;
    oscillator.type = OSCILLATOR_TYPE;

    const now = ctx.currentTime;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(NOTE_ATTACK_GAIN, now + NOTE_ATTACK_TIME);
    gain.gain.linearRampToValueAtTime(NOTE_SUSTAIN_GAIN, now + duration - NOTE_RELEASE_TIME);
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

  playChord(notes: Array<{ note: NoteName; octave: number }>, duration: number = DEFAULT_CHORD_DURATION): void {
    let ctx: AudioContext;
    try {
      ctx = this.getContext();
    } catch {
      // AudioContext may be blocked by autoplay policy — silently bail out
      return;
    }
    const now = ctx.currentTime;

    // Stop any currently playing notes first
    this.stopAll();

    notes.forEach(({ note, octave }) => {
      const frequency = getNoteFrequency(note, octave);

      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();

      oscillator.frequency.value = frequency;
      oscillator.type = OSCILLATOR_TYPE;

      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(CHORD_ATTACK_GAIN, now + CHORD_ATTACK_TIME);
      gain.gain.linearRampToValueAtTime(CHORD_SUSTAIN_GAIN, now + duration - CHORD_RELEASE_TIME);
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
