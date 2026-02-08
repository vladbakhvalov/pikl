import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useActiveList } from '../features/chord-lists/useActiveList';

describe('useActiveList', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('starts with no active list and not dirty', () => {
    const { result } = renderHook(() => useActiveList());
    expect(result.current.activeList).toBeNull();
    expect(result.current.isDirty).toBe(false);
  });

  it('createList sets activeList and marks dirty', () => {
    const { result } = renderHook(() => useActiveList());
    let newList;
    act(() => {
      newList = result.current.createList('My List');
    });
    expect(result.current.activeList).not.toBeNull();
    expect(result.current.activeList!.name).toBe('My List');
    expect(result.current.activeList!.chords).toEqual([]);
    expect(result.current.isDirty).toBe(true);
  });

  it('createListWithChord creates list with one chord', () => {
    const { result } = renderHook(() => useActiveList());
    act(() => {
      result.current.createListWithChord('Jazz', 'A', 'Cm7', 'Am7');
    });
    expect(result.current.activeList!.name).toBe('Jazz');
    expect(result.current.activeList!.chords).toHaveLength(1);
    expect(result.current.activeList!.chords[0].displayName).toBe('Am7');
    expect(result.current.isDirty).toBe(true);
  });

  it('addChordToList appends a chord', () => {
    const { result } = renderHook(() => useActiveList());
    act(() => {
      result.current.createList('Test');
    });
    act(() => {
      result.current.addChordToList('C', 'C', 'C');
    });
    expect(result.current.activeList!.chords).toHaveLength(1);
    act(() => {
      result.current.addChordToList('G', 'C7', 'G7');
    });
    expect(result.current.activeList!.chords).toHaveLength(2);
  });

  it('removeChordFromList removes by entry id', () => {
    const { result } = renderHook(() => useActiveList());
    act(() => {
      result.current.createList('Test');
    });
    act(() => {
      result.current.addChordToList('C', 'C', 'C');
    });
    const id = result.current.activeList!.chords[0].id;
    act(() => {
      result.current.removeChordFromList(id);
    });
    expect(result.current.activeList!.chords).toHaveLength(0);
  });

  it('reorderChords moves chords', () => {
    const { result } = renderHook(() => useActiveList());
    act(() => {
      result.current.createList('Test');
    });
    act(() => {
      result.current.addChordToList('C', 'C', 'C');
      result.current.addChordToList('G', 'C7', 'G7');
      result.current.addChordToList('F', 'C', 'F');
    });
    act(() => {
      result.current.reorderChords(0, 2);
    });
    const names = result.current.activeList!.chords.map(c => c.displayName);
    expect(names).toEqual(['G7', 'F', 'C']);
  });

  it('renameList updates name', () => {
    const { result } = renderHook(() => useActiveList());
    act(() => {
      result.current.createList('Old Name');
    });
    act(() => {
      result.current.renameList('New Name');
    });
    expect(result.current.activeList!.name).toBe('New Name');
  });

  it('closeList clears activeList and isDirty', () => {
    const { result } = renderHook(() => useActiveList());
    act(() => {
      result.current.createList('Test');
    });
    act(() => {
      result.current.closeList();
    });
    expect(result.current.activeList).toBeNull();
    expect(result.current.isDirty).toBe(false);
  });

  it('markClean sets isDirty to false', () => {
    const { result } = renderHook(() => useActiveList());
    act(() => {
      result.current.createList('Test');
    });
    expect(result.current.isDirty).toBe(true);
    act(() => {
      result.current.markClean();
    });
    expect(result.current.isDirty).toBe(false);
  });

  it('openList sets activeList from provided list and marks clean', () => {
    const { result } = renderHook(() => useActiveList());
    const list = {
      id: 'x',
      name: 'Existing',
      chords: [{ id: 'e1', rootNote: 'C' as const, chordName: 'C', displayName: 'C' }],
      createdAt: 1000,
      updatedAt: 2000,
    };
    act(() => {
      result.current.openList(list);
    });
    expect(result.current.activeList!.name).toBe('Existing');
    expect(result.current.activeList!.chords).toHaveLength(1);
    expect(result.current.isDirty).toBe(false);
  });
});
