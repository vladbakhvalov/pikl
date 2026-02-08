import { useRef, useCallback, useContext } from 'react';
import type { NoteName } from '../chords/types';
import { AudioEngine } from './AudioEngine';
import { DEFAULT_NOTE_DURATION, DEFAULT_CHORD_DURATION } from './constants';
import { AudioEngineContext } from './AudioEngineProvider';

/**
 * React hook wrapping AudioEngine — provides stable callbacks for components.
 * Uses the shared AudioEngineContext when available; falls back to a local
 * instance so the hook still works outside a provider (e.g. in tests).
 */
export function useAudioSynthesis() {
  const ctx = useContext(AudioEngineContext);

  // Fallback: own engine when no provider is present
  const engineRef = useRef<AudioEngine | null>(null);

  const getEngine = (): AudioEngine => {
    if (!engineRef.current) {
      engineRef.current = new AudioEngine();
    }
    return engineRef.current;
  };

  const localPlayNote = useCallback(
    (note: NoteName, octave: number, duration: number = DEFAULT_NOTE_DURATION) => {
      getEngine().playNote(note, octave, duration);
    },
    [],
  );

  const localPlayChord = useCallback(
    (notes: Array<{ note: NoteName; octave: number }>, duration: number = DEFAULT_CHORD_DURATION) => {
      getEngine().playChord(notes, duration);
    },
    [],
  );

  const localStopAll = useCallback(() => {
    getEngine().stopAll();
  }, []);

  if (ctx) return ctx;
  return { playNote: localPlayNote, playChord: localPlayChord, stopAll: localStopAll };
}
