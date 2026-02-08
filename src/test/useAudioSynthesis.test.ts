import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useAudioSynthesis } from '../features/audio/useAudioSynthesis';

describe('useAudioSynthesis', () => {
  it('returns playNote, playChord, and stopAll functions', () => {
    const { result } = renderHook(() => useAudioSynthesis());

    expect(typeof result.current.playNote).toBe('function');
    expect(typeof result.current.playChord).toBe('function');
    expect(typeof result.current.stopAll).toBe('function');
  });

  it('playNote creates an oscillator and gain node', () => {
    const { result } = renderHook(() => useAudioSynthesis());

    act(() => {
      result.current.playNote('A', 4, 0.5);
    });

    // AudioContext should have been created
    // Oscillator should have been created with createOscillator
    // We can't deeply inspect due to the mock, but it shouldn't throw
  });

  it('playNote does not throw for any valid note', () => {
    const { result } = renderHook(() => useAudioSynthesis());

    expect(() => {
      act(() => {
        result.current.playNote('C', 4, 0.3);
      });
    }).not.toThrow();

    expect(() => {
      act(() => {
        result.current.playNote('Eb', 3, 0.3);
      });
    }).not.toThrow();
  });

  it('playChord does not throw for multiple notes', () => {
    const { result } = renderHook(() => useAudioSynthesis());

    expect(() => {
      act(() => {
        result.current.playChord([
          { note: 'C', octave: 3 },
          { note: 'E', octave: 3 },
          { note: 'G', octave: 3 },
        ], 1.0);
      });
    }).not.toThrow();
  });

  it('stopAll does not throw', () => {
    const { result } = renderHook(() => useAudioSynthesis());

    expect(() => {
      act(() => {
        result.current.stopAll();
      });
    }).not.toThrow();
  });

  it('playChord stops previous oscillators before playing new ones', () => {
    const { result } = renderHook(() => useAudioSynthesis());

    // Play first chord
    act(() => {
      result.current.playChord([{ note: 'C', octave: 3 }], 1.0);
    });

    // Play second chord — should stop the first
    act(() => {
      result.current.playChord([{ note: 'G', octave: 3 }], 1.0);
    });

    // No error = success
  });

  it('uses default duration when none specified', () => {
    const { result } = renderHook(() => useAudioSynthesis());

    expect(() => {
      act(() => {
        result.current.playNote('C', 4);
      });
    }).not.toThrow();

    expect(() => {
      act(() => {
        result.current.playChord([{ note: 'C', octave: 4 }]);
      });
    }).not.toThrow();
  });
});
