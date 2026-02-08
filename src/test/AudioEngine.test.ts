import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { AudioEngine } from '../features/audio/AudioEngine';

describe('AudioEngine', () => {
  it('can be instantiated', () => {
    const engine = new AudioEngine();
    expect(engine).toBeInstanceOf(AudioEngine);
  });

  it('playNote does not throw', () => {
    const engine = new AudioEngine();
    expect(() => engine.playNote('C', 4, 0.5)).not.toThrow();
  });

  it('playChord does not throw', () => {
    const engine = new AudioEngine();
    const notes = [
      { note: 'C' as const, octave: 3 },
      { note: 'E' as const, octave: 3 },
      { note: 'G' as const, octave: 3 },
    ];
    expect(() => engine.playChord(notes, 0.5)).not.toThrow();
  });

  it('stopAll does not throw even without playing notes', () => {
    const engine = new AudioEngine();
    expect(() => engine.stopAll()).not.toThrow();
  });

  it('stopAll after playNote does not throw', () => {
    const engine = new AudioEngine();
    engine.playNote('A', 4, 1.0);
    expect(() => engine.stopAll()).not.toThrow();
  });
});
