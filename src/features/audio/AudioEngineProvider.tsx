import { createContext, useRef, useCallback } from 'react';
import type { NoteName } from '../chords/types';
import { AudioEngine } from './AudioEngine';
import { DEFAULT_NOTE_DURATION, DEFAULT_CHORD_DURATION } from './constants';

interface AudioSynthesisAPI {
  playNote: (note: NoteName, octave: number, duration?: number) => void;
  playChord: (notes: Array<{ note: NoteName; octave: number }>, duration?: number) => void;
  stopAll: () => void;
}

const AudioEngineContext = createContext<AudioSynthesisAPI | null>(null);

/**
 * Provides a single AudioEngine instance to the entire subtree.
 */
export function AudioEngineProvider({ children }: { children: React.ReactNode }) {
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

  return (
    <AudioEngineContext.Provider value={{ playNote, playChord, stopAll }}>
      {children}
    </AudioEngineContext.Provider>
  );
}

export { AudioEngineContext };
