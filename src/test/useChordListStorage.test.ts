import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useChordListStorage } from '../features/chord-lists/useChordListStorage';
import type { ChordListRepository } from '../features/chord-lists/storage';
import type { ChordListData } from '../features/chord-lists/types';

function makeInMemoryRepo(initial: ChordListData[] = []): ChordListRepository {
  let data = [...initial];
  return {
    load: () => [...data],
    save: (lists) => { data = [...lists]; },
  };
}

describe('useChordListStorage', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('starts with lists from repo', () => {
    const repo = makeInMemoryRepo([{
      id: 'x', name: 'Pre', chords: [], createdAt: 1, updatedAt: 1,
    }]);
    const { result } = renderHook(() => useChordListStorage(repo));
    expect(result.current.savedLists).toHaveLength(1);
    expect(result.current.savedLists[0].name).toBe('Pre');
  });

  it('saveList adds a new list', () => {
    const repo = makeInMemoryRepo();
    const { result } = renderHook(() => useChordListStorage(repo));
    act(() => {
      result.current.saveList({
        id: 'a', name: 'Test', chords: [], createdAt: 1, updatedAt: 1,
      });
    });
    expect(result.current.savedLists).toHaveLength(1);
  });

  it('saveList updates existing list by id', () => {
    const repo = makeInMemoryRepo([{
      id: 'a', name: 'Old', chords: [], createdAt: 1, updatedAt: 1,
    }]);
    const { result } = renderHook(() => useChordListStorage(repo));
    act(() => {
      result.current.saveList({
        id: 'a', name: 'New', chords: [], createdAt: 1, updatedAt: 2,
      });
    });
    expect(result.current.savedLists).toHaveLength(1);
    expect(result.current.savedLists[0].name).toBe('New');
  });

  it('deleteList removes by id', () => {
    const repo = makeInMemoryRepo([{
      id: 'a', name: 'X', chords: [], createdAt: 1, updatedAt: 1,
    }]);
    const { result } = renderHook(() => useChordListStorage(repo));
    act(() => {
      result.current.deleteList('a');
    });
    expect(result.current.savedLists).toHaveLength(0);
  });

  it('isListSaved checks existence', () => {
    const repo = makeInMemoryRepo([{
      id: 'a', name: 'X', chords: [], createdAt: 1, updatedAt: 1,
    }]);
    const { result } = renderHook(() => useChordListStorage(repo));
    expect(result.current.isListSaved('a')).toBe(true);
    expect(result.current.isListSaved('nope')).toBe(false);
  });

  it('exportList returns JSON for a list', () => {
    const repo = makeInMemoryRepo([{
      id: 'a', name: 'Export', chords: [], createdAt: 1, updatedAt: 1,
    }]);
    const { result } = renderHook(() => useChordListStorage(repo));
    const json = result.current.exportList('a');
    const parsed = JSON.parse(json);
    expect(parsed.type).toBe('pikl-chord-list');
    expect(parsed.lists[0].name).toBe('Export');
  });

  it('exportAllLists returns all lists', () => {
    const repo = makeInMemoryRepo([
      { id: 'a', name: 'A', chords: [], createdAt: 1, updatedAt: 1 },
      { id: 'b', name: 'B', chords: [], createdAt: 2, updatedAt: 2 },
    ]);
    const { result } = renderHook(() => useChordListStorage(repo));
    const json = result.current.exportAllLists();
    const parsed = JSON.parse(json);
    expect(parsed.lists).toHaveLength(2);
  });

  it('importLists merges correctly', () => {
    const repo = makeInMemoryRepo([{
      id: 'a', name: 'Existing', chords: [], createdAt: 1, updatedAt: 1,
    }]);
    const { result } = renderHook(() => useChordListStorage(repo));
    const importJson = JSON.stringify({
      type: 'pikl-chord-list',
      version: 1,
      lists: [
        { id: 'b', name: 'New', chords: [], createdAt: 2, updatedAt: 2 },
      ],
    });
    let importResult: any;
    act(() => {
      importResult = result.current.importLists(importJson);
    });
    expect(importResult.success).toBe(true);
    expect(result.current.savedLists).toHaveLength(2);
  });

  it('importLists rejects invalid format', () => {
    const repo = makeInMemoryRepo();
    const { result } = renderHook(() => useChordListStorage(repo));
    let importResult: any;
    act(() => {
      importResult = result.current.importLists('{"type":"wrong"}');
    });
    expect(importResult.success).toBe(false);
  });

  it('findList returns the matching list', () => {
    const repo = makeInMemoryRepo([{
      id: 'a', name: 'Found', chords: [], createdAt: 1, updatedAt: 1,
    }]);
    const { result } = renderHook(() => useChordListStorage(repo));
    expect(result.current.findList('a')?.name).toBe('Found');
    expect(result.current.findList('nope')).toBeUndefined();
  });
});
