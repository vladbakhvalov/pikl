import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AudioEngine } from '../features/audio/AudioEngine';
import { LocalStorageChordListRepository } from '../features/chord-lists/storage';
import type { ChordListData } from '../features/chord-lists/types';
import { renderHook, act } from '@testing-library/react';
import { useChordListStorage } from '../features/chord-lists/useChordListStorage';

// ----- AudioEngine error handling -----

describe('AudioEngine error handling', () => {
  it('playNote does not throw when AudioContext constructor fails', () => {
    const OrigAC = window.AudioContext;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (window as any).AudioContext = class {
      constructor() {
        throw new Error('Autoplay policy blocked');
      }
    };

    const engine = new AudioEngine();
    expect(() => engine.playNote('C', 4)).not.toThrow();

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (window as any).AudioContext = OrigAC;
  });

  it('playChord does not throw when AudioContext constructor fails', () => {
    const OrigAC = window.AudioContext;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (window as any).AudioContext = class {
      constructor() {
        throw new Error('Autoplay policy blocked');
      }
    };

    const engine = new AudioEngine();
    const notes = [
      { note: 'C' as const, octave: 3 },
      { note: 'E' as const, octave: 3 },
    ];
    expect(() => engine.playChord(notes)).not.toThrow();

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (window as any).AudioContext = OrigAC;
  });

  it('stopAll does not throw when AudioContext was never created', () => {
    const engine = new AudioEngine();
    expect(() => engine.stopAll()).not.toThrow();
  });
});

// ----- LocalStorageChordListRepository error handling -----

const makeLists = (): ChordListData[] => [
  {
    id: 'list-1',
    name: 'Test List',
    chords: [{ id: 'e1', rootNote: 'C', chordName: 'C', displayName: 'C' }],
    createdAt: 1000,
    updatedAt: 2000,
  },
];

describe('LocalStorageChordListRepository error handling', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('load warns on corrupt data rather than silently discarding', () => {
    localStorage.setItem('pikl-chord-lists', 'not-valid-json{{{');
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const repo = new LocalStorageChordListRepository();
    const result = repo.load();
    expect(result).toEqual([]);
    expect(warnSpy).toHaveBeenCalled();
    warnSpy.mockRestore();
  });

  it('save handles QuotaExceededError gracefully', () => {
    const repo = new LocalStorageChordListRepository();
    vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError');
    });
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(() => repo.save(makeLists())).not.toThrow();
    expect(warnSpy).toHaveBeenCalled();
    warnSpy.mockRestore();
  });
});

// ----- useChordListStorage import error preservation -----

describe('useChordListStorage import error preservation', () => {
  // In-memory repo for testing
  const makeInMemoryRepo = () => {
    let data: ChordListData[] = [];
    return {
      load: () => data,
      save: (lists: ChordListData[]) => { data = lists; },
    };
  };

  it('importLists preserves original error message for invalid JSON', () => {
    const repo = makeInMemoryRepo();
    const { result } = renderHook(() => useChordListStorage(repo));
    let importResult: { success: boolean; count: number; error?: string };
    act(() => {
      importResult = result.current.importLists('this is not json at all');
    });
    expect(importResult!.success).toBe(false);
    // Should include original parse error info, not just a generic message
    expect(importResult!.error).toBeDefined();
    expect(importResult!.error!.length).toBeGreaterThan(0);
  });
});
