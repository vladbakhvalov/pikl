import { useRef, useCallback } from 'react';
import type { NoteName } from '../chords/types';
import { AudioEngine } from './AudioEngine';
import { DEFAULT_NOTE_DURATION, DEFAULT_CHORD_DURATION } from './constants';

/**
 * React hook wrapping AudioEngine — provides stable callbacks for components.
 */
export function useAudioSynthesis() {
  const engineRef = useRef<AudioEngine | null>(null);

  const getEngine = (): AudioEngine => {
    if (!engineRef.current) {
      engineRef.current = new AudioEngine();
    }
    return engineRef.current;
  };

  const playNote = useCallback(
    (note: NoteName, octave: number, duration: number = DEFAULT_NOTE_DURATION) => {
      getEngine().playNote(note, octave, duration);
    },
    [],
  );

  const playChord = useCallback(
    (notes: Array<{ note: NoteName; octave: number }>, duration: number = DEFAULT_CHORD_DURATION) => {
      getEngine().playChord(notes, duration);
    },
    [],
  );

  const stopAll = useCallback(() => {
    getEngine().stopAll();
  }, []);

  return { playNote, playChord, stopAll };
}
