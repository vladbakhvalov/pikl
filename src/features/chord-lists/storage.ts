import type { ChordListData } from './types';

/** Storage abstraction for chord list persistence */
export interface ChordListRepository {
  load(): ChordListData[];
  save(lists: ChordListData[]): void;
}

const STORAGE_KEY = 'pikl-chord-lists';

/** localStorage-backed implementation */
export class LocalStorageChordListRepository implements ChordListRepository {
  load(): ChordListData[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (err) {
      console.warn('Failed to load chord lists from localStorage:', err);
      return [];
    }
  }

  save(lists: ChordListData[]): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lists));
    } catch (err) {
      console.warn('Failed to save chord lists to localStorage:', err);
    }
  }
}
