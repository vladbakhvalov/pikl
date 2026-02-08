import { useState, useCallback, useEffect, useRef } from 'react';
import type { ChordListData } from './types';
import { LocalStorageChordListRepository } from './storage';
import type { ChordListRepository } from './storage';
import {
  EXPORT_FORMAT_TYPE,
  EXPORT_FORMAT_VERSION,
  ERROR_INVALID_FORMAT,
  ERROR_PARSE_FAILED,
} from './constants';

/**
 * Manages the saved-lists collection: CRUD, persistence, import/export.
 * Decoupled from the "active list" editing state.
 */
export function useChordListStorage(repo?: ChordListRepository) {
  const repoRef = useRef<ChordListRepository>(repo ?? new LocalStorageChordListRepository());
  const [savedLists, setSavedLists] = useState<ChordListData[]>(() => repoRef.current.load());

  useEffect(() => {
    repoRef.current.save(savedLists);
  }, [savedLists]);

  const saveList = useCallback((list: ChordListData) => {
    setSavedLists(prev => {
      const idx = prev.findIndex(l => l.id === list.id);
      const updated = { ...list, updatedAt: Date.now() };
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = updated;
        return next;
      }
      return [...prev, updated];
    });
  }, []);

  const deleteList = useCallback((listId: string) => {
    setSavedLists(prev => prev.filter(l => l.id !== listId));
  }, []);

  const isListSaved = useCallback((listId: string): boolean => {
    return savedLists.some(l => l.id === listId);
  }, [savedLists]);

  const exportList = useCallback((listId: string): string => {
    const list = savedLists.find(l => l.id === listId);
    if (!list) return '{}';
    return JSON.stringify({ type: EXPORT_FORMAT_TYPE, version: EXPORT_FORMAT_VERSION, lists: [list] }, null, 2);
  }, [savedLists]);

  const exportAllLists = useCallback((): string => {
    return JSON.stringify({ type: EXPORT_FORMAT_TYPE, version: EXPORT_FORMAT_VERSION, lists: savedLists }, null, 2);
  }, [savedLists]);

  const importLists = useCallback((jsonStr: string): { success: boolean; count: number; error?: string } => {
    try {
      const data = JSON.parse(jsonStr);
      if (data.type !== EXPORT_FORMAT_TYPE || !Array.isArray(data.lists)) {
        return { success: false, count: 0, error: ERROR_INVALID_FORMAT };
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
      return { success: false, count: 0, error: ERROR_PARSE_FAILED };
    }
  }, []);

  const findList = useCallback((listId: string): ChordListData | undefined => {
    return savedLists.find(l => l.id === listId);
  }, [savedLists]);

  return {
    savedLists,
    saveList,
    deleteList,
    isListSaved,
    exportList,
    exportAllLists,
    importLists,
    findList,
  };
}
