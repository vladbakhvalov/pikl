import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useChordSelection } from '../app/useChordSelection';

describe('useChordSelection', () => {
  it('starts with no note selected', () => {
    const { result } = renderHook(() => useChordSelection());
    expect(result.current.selectedNote).toBeNull();
    expect(result.current.selectedChordNotes).toBeNull();
    expect(result.current.displayChords).toEqual([]);
    expect(result.current.highlightedNotes).toEqual([]);
  });

  it('handleSelectNote sets the note and resets filter', () => {
    const { result } = renderHook(() => useChordSelection());
    act(() => {
      result.current.handleSelectNote('A');
    });
    expect(result.current.selectedNote).toBe('A');
    expect(result.current.filterCategory).toBe('Show all');
    expect(result.current.displayChords.length).toBeGreaterThan(0);
  });

  it('displayChords shows chords with correct display names', () => {
    const { result } = renderHook(() => useChordSelection());
    act(() => {
      result.current.handleSelectNote('G');
    });
    const majorChord = result.current.displayChords.find(c => c.name === 'C');
    expect(majorChord?.displayName).toBe('G');
    const m7 = result.current.displayChords.find(c => c.name === 'Cm7');
    expect(m7?.displayName).toBe('Gm7');
  });

  it('setFilterCategory filters displayed chords', () => {
    const { result } = renderHook(() => useChordSelection());
    act(() => {
      result.current.handleSelectNote('C');
    });
    const allCount = result.current.displayChords.length;
    act(() => {
      result.current.setFilterCategory('Minor');
    });
    expect(result.current.displayChords.length).toBeLessThan(allCount);
    expect(result.current.displayChords.every(c => c.category === 'Minor')).toBe(true);
  });

  it('handleSelectChord sets the selected chord', () => {
    const { result } = renderHook(() => useChordSelection());
    act(() => {
      result.current.handleSelectNote('C');
    });
    act(() => {
      result.current.handleSelectChord(result.current.displayChords[0]);
    });
    expect(result.current.selectedChordNotes).not.toBeNull();
    expect(result.current.selectedChordNotes!.rootNote).toBe('C');
    expect(result.current.highlightedNotes.length).toBeGreaterThan(0);
  });

  it('selectFromEntry sets note and chord from list entry data', () => {
    const { result } = renderHook(() => useChordSelection());
    act(() => {
      result.current.selectFromEntry('F', 'Cm');
    });
    expect(result.current.selectedNote).toBe('F');
    expect(result.current.selectedChordNotes).not.toBeNull();
    expect(result.current.selectedChordNotes!.displayName).toBe('Fm');
  });

  it('selecting a new note clears the previous chord', () => {
    const { result } = renderHook(() => useChordSelection());
    act(() => {
      result.current.selectFromEntry('C', 'Cm7');
    });
    expect(result.current.selectedChordNotes).not.toBeNull();
    act(() => {
      result.current.handleSelectNote('G');
    });
    expect(result.current.selectedChordNotes).toBeNull();
  });
});
