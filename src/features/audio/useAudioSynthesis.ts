import { useRef, useCallback } from 'react';
import type { NoteName } from '../chords/types';
import { AudioEngine } from './AudioEngine';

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
    (note: NoteName, octave: number, duration: number = 0.5) => {
      getEngine().playNote(note, octave, duration);
    },
    [],
  );

  const playChord = useCallback(
    (notes: Array<{ note: NoteName; octave: number }>, duration: number = 1.0) => {
      getEngine().playChord(notes, duration);
    },
    [],
  );

  const stopAll = useCallback(() => {
    getEngine().stopAll();
  }, []);

  return { playNote, playChord, stopAll };
}
