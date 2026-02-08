import { useState, useCallback } from 'react';
import type { ChordListData, ChordListEntry } from './types';
import type { NoteName } from '../chords/types';

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 8);
}

/**
 * Manages the currently active (open) chord list — editing, adding, removing,
 * reordering chords, and renaming. Separated from persistence concerns.
 */
export function useActiveList() {
  const [activeList, setActiveList] = useState<ChordListData | null>(null);
  const [isDirty, setIsDirty] = useState(false);

  const openList = useCallback((list: ChordListData) => {
    setActiveList({ ...list, chords: [...list.chords] });
    setIsDirty(false);
  }, []);

  const closeList = useCallback(() => {
    setActiveList(null);
    setIsDirty(false);
  }, []);

  const createList = useCallback((name: string): ChordListData => {
    const newList: ChordListData = {
      id: generateId(),
      name,
      chords: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setActiveList(newList);
    setIsDirty(true);
    return newList;
  }, []);

  const createListWithChord = useCallback(
    (name: string, rootNote: NoteName, chordName: string, displayName: string): ChordListData => {
      const entry: ChordListEntry = {
        id: generateId(),
        rootNote,
        chordName,
        displayName,
      };
      const newList: ChordListData = {
        id: generateId(),
        name,
        chords: [entry],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      setActiveList(newList);
      setIsDirty(true);
      return newList;
    },
    [],
  );

  const addChordToList = useCallback((rootNote: NoteName, chordName: string, displayName: string) => {
    setActiveList(prev => {
      if (!prev) return prev;
      const entry: ChordListEntry = {
        id: generateId(),
        rootNote,
        chordName,
        displayName,
      };
      return { ...prev, chords: [...prev.chords, entry], updatedAt: Date.now() };
    });
    setIsDirty(true);
  }, []);

  const removeChordFromList = useCallback((entryId: string) => {
    setActiveList(prev => {
      if (!prev) return prev;
      return { ...prev, chords: prev.chords.filter(c => c.id !== entryId), updatedAt: Date.now() };
    });
    setIsDirty(true);
  }, []);

  const reorderChords = useCallback((fromIndex: number, toIndex: number) => {
    setActiveList(prev => {
      if (!prev) return prev;
      const chords = [...prev.chords];
      const [moved] = chords.splice(fromIndex, 1);
      chords.splice(toIndex, 0, moved);
      return { ...prev, chords, updatedAt: Date.now() };
    });
    setIsDirty(true);
  }, []);

  const renameList = useCallback((newName: string) => {
    setActiveList(prev => {
      if (!prev) return prev;
      return { ...prev, name: newName, updatedAt: Date.now() };
    });
    setIsDirty(true);
  }, []);

  const markClean = useCallback(() => {
    setIsDirty(false);
  }, []);

  return {
    activeList,
    isDirty,
    openList,
    closeList,
    createList,
    createListWithChord,
    addChordToList,
    removeChordFromList,
    reorderChords,
    renameList,
    markClean,
  };
}
