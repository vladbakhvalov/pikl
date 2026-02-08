import { useRef, useCallback } from 'react';
import type { NoteName } from '../types';
import { getNoteFrequency } from '../utils/noteUtils';

interface PlayingOscillator {
  oscillator: OscillatorNode;
  gain: GainNode;
}

export function useAudioSynthesis() {
  const audioContextRef = useRef<AudioContext | null>(null);
  const playingOscillatorsRef = useRef<PlayingOscillator[]>([]);

  const getAudioContext = useCallback((): AudioContext => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    return audioContextRef.current;
  }, []);

  const playNote = useCallback(
    (note: NoteName, octave: number, duration: number = 0.5) => {
      const ctx = getAudioContext();
      const frequency = getNoteFrequency(note, octave);

      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();

      oscillator.frequency.value = frequency;
      oscillator.type = 'sine';

      // ADSR-like envelope
      const now = ctx.currentTime;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.3, now + 0.02); // Attack
      gain.gain.linearRampToValueAtTime(0.2, now + duration - 0.1); // Decay/sustain
      gain.gain.linearRampToValueAtTime(0, now + duration); // Release

      oscillator.connect(gain);
      gain.connect(ctx.destination);

      oscillator.start(now);
      oscillator.stop(now + duration);

      playingOscillatorsRef.current.push({ oscillator, gain });

      // Clean up after duration
      setTimeout(() => {
        playingOscillatorsRef.current = playingOscillatorsRef.current.filter(
          osc => osc.oscillator !== oscillator
        );
      }, duration * 1000);
    },
    [getAudioContext]
  );

  const playChord = useCallback(
    (notes: Array<{ note: NoteName; octave: number }>, duration: number = 1.0) => {
      const ctx = getAudioContext();
      const now = ctx.currentTime;

      // Stop any currently playing notes first
      playingOscillatorsRef.current.forEach(({ oscillator }) => {
        try {
          oscillator.stop();
        } catch (e) {
          // Already stopped
        }
      });
      playingOscillatorsRef.current = [];

      // Play all notes simultaneously
      notes.forEach(({ note, octave }) => {
        const frequency = getNoteFrequency(note, octave);

        const oscillator = ctx.createOscillator();
        const gain = ctx.createGain();

        oscillator.frequency.value = frequency;
        oscillator.type = 'sine';

        // ADSR envelope
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.25, now + 0.05); // Attack
        gain.gain.linearRampToValueAtTime(0.2, now + duration - 0.1); // Sustain
        gain.gain.linearRampToValueAtTime(0, now + duration); // Release

        oscillator.connect(gain);
        gain.connect(ctx.destination);

        oscillator.start(now);
        oscillator.stop(now + duration);

        playingOscillatorsRef.current.push({ oscillator, gain });
      });

      // Clean up after duration
      setTimeout(() => {
        playingOscillatorsRef.current = [];
      }, duration * 1000);
    },
    [getAudioContext]
  );

  const stopAll = useCallback(() => {
    playingOscillatorsRef.current.forEach(({ oscillator }) => {
      try {
        oscillator.stop();
      } catch (e) {
        // Already stopped
      }
    });
    playingOscillatorsRef.current = [];
  }, []);

  return { playNote, playChord, stopAll };
}
