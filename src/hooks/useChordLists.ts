import { useState, useCallback, useEffect } from 'react';
import type { ChordListData, ChordListEntry, NoteName } from '../types';

const STORAGE_KEY = 'pikl-chord-lists';

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 8);
}

function loadFromStorage(): ChordListData[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveToStorage(lists: ChordListData[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(lists));
}

export function useChordLists() {
  const [savedLists, setSavedLists] = useState<ChordListData[]>(() => loadFromStorage());
  const [activeList, setActiveList] = useState<ChordListData | null>(null);
  const [isDirty, setIsDirty] = useState(false);

  // Persist whenever savedLists changes
  useEffect(() => {
    saveToStorage(savedLists);
  }, [savedLists]);

  // Create a new empty list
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

  // Open an existing saved list
  const openList = useCallback((listId: string) => {
    const list = savedLists.find(l => l.id === listId);
    if (list) {
      setActiveList({ ...list, chords: [...list.chords] });
      setIsDirty(false);
    }
  }, [savedLists]);

  // Close the active list
  const closeList = useCallback(() => {
    setActiveList(null);
    setIsDirty(false);
  }, []);

  // Add a chord to the active list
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

  // Remove a chord from the active list by entry id
  const removeChordFromList = useCallback((entryId: string) => {
    setActiveList(prev => {
      if (!prev) return prev;
      return { ...prev, chords: prev.chords.filter(c => c.id !== entryId), updatedAt: Date.now() };
    });
    setIsDirty(true);
  }, []);

  // Reorder chords in the active list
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

  // Rename the active list
  const renameList = useCallback((newName: string) => {
    setActiveList(prev => {
      if (!prev) return prev;
      return { ...prev, name: newName, updatedAt: Date.now() };
    });
    setIsDirty(true);
  }, []);

  // Save the active list
  const saveList = useCallback(() => {
    if (!activeList) return;
    setSavedLists(prev => {
      const idx = prev.findIndex(l => l.id === activeList.id);
      const updated = { ...activeList, updatedAt: Date.now() };
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = updated;
        return next;
      }
      return [...prev, updated];
    });
    setIsDirty(false);
  }, [activeList]);

  // Delete a saved list
  const deleteList = useCallback((listId: string) => {
    setSavedLists(prev => prev.filter(l => l.id !== listId));
    if (activeList?.id === listId) {
      setActiveList(null);
      setIsDirty(false);
    }
  }, [activeList]);

  // Check if active list is already saved
  const isListSaved = useCallback((): boolean => {
    if (!activeList) return false;
    return savedLists.some(l => l.id === activeList.id);
  }, [activeList, savedLists]);

  // Export a single list as JSON
  const exportList = useCallback((listId: string): string => {
    const list = savedLists.find(l => l.id === listId);
    if (!list) return '{}';
    return JSON.stringify({ type: 'pikl-chord-list', version: 1, lists: [list] }, null, 2);
  }, [savedLists]);

  // Export all lists as JSON
  const exportAllLists = useCallback((): string => {
    return JSON.stringify({ type: 'pikl-chord-list', version: 1, lists: savedLists }, null, 2);
  }, [savedLists]);

  // Import lists from JSON string
  const importLists = useCallback((jsonStr: string): { success: boolean; count: number; error?: string } => {
    try {
      const data = JSON.parse(jsonStr);
      if (data.type !== 'pikl-chord-list' || !Array.isArray(data.lists)) {
        return { success: false, count: 0, error: 'Invalid file format' };
      }
      const imported: ChordListData[] = data.lists;
      setSavedLists(prev => {
        const existingIds = new Set(prev.map(l => l.id));
        const newOnes = imported.filter(l => !existingIds.has(l.id));
        const updated = prev.map(existing => {
          const match = imported.find(i => i.id === existing.id);
          return match && match.updatedAt > existing.updatedAt ? match : existing;
        });
        return [...updated, ...newOnes];
      });
      return { success: true, count: imported.length };
    } catch {
      return { success: false, count: 0, error: 'Failed to parse JSON' };
    }
  }, []);

  return {
    savedLists,
    activeList,
    isDirty,
    createList,
    openList,
    closeList,
    addChordToList,
    removeChordFromList,
    reorderChords,
    renameList,
    saveList,
    deleteList,
    isListSaved,
    exportList,
    exportAllLists,
    importLists,
  };
}
