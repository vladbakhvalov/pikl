import { useCallback } from 'react';
import type { ChordListRepository } from './storage';
import { useActiveList } from './useActiveList';
import { useChordListStorage } from './useChordListStorage';

/**
 * Composed hook — combines useActiveList (editing) and useChordListStorage (persistence).
 * Provides the same public API for backward compatibility.
 */
export function useChordLists(repo?: ChordListRepository) {
  const storage = useChordListStorage(repo);
  const active = useActiveList();

  // Open an existing saved list by ID
  const openList = useCallback((listId: string) => {
    const list = storage.findList(listId);
    if (list) {
      active.openList(list);
    }
  }, [storage, active]);

  // Save the active list to storage
  const saveList = useCallback(() => {
    if (!active.activeList) return;
    storage.saveList(active.activeList);
    active.markClean();
  }, [active, storage]);

  // Delete a saved list — also close it if active
  const deleteList = useCallback((listId: string) => {
    storage.deleteList(listId);
    if (active.activeList?.id === listId) {
      active.closeList();
    }
  }, [storage, active]);

  // Check if active list is already saved
  const isListSaved = useCallback((): boolean => {
    if (!active.activeList) return false;
    return storage.isListSaved(active.activeList.id);
  }, [active.activeList, storage]);

  return {
    savedLists: storage.savedLists,
    activeList: active.activeList,
    isDirty: active.isDirty,
    createList: active.createList,
    createListWithChord: active.createListWithChord,
    openList,
    closeList: active.closeList,
    addChordToList: active.addChordToList,
    removeChordFromList: active.removeChordFromList,
    reorderChords: active.reorderChords,
    renameList: active.renameList,
    saveList,
    deleteList,
    isListSaved,
    exportList: storage.exportList,
    exportAllLists: storage.exportAllLists,
    importLists: storage.importLists,
  };
}
