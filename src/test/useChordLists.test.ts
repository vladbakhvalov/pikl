import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useChordLists } from '../features/chord-lists/useChordLists';

describe('useChordLists', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  describe('initial state', () => {
    it('starts with no saved lists', () => {
      const { result } = renderHook(() => useChordLists());
      expect(result.current.savedLists).toEqual([]);
    });

    it('starts with no active list', () => {
      const { result } = renderHook(() => useChordLists());
      expect(result.current.activeList).toBeNull();
    });

    it('starts not dirty', () => {
      const { result } = renderHook(() => useChordLists());
      expect(result.current.isDirty).toBe(false);
    });

    it('loads existing data from localStorage', () => {
      const existingData = [
        {
          id: 'test-1',
          name: 'My List',
          chords: [],
          createdAt: 1000,
          updatedAt: 1000,
        },
      ];
      localStorage.setItem('pikl-chord-lists', JSON.stringify(existingData));

      const { result } = renderHook(() => useChordLists());
      expect(result.current.savedLists).toHaveLength(1);
      expect(result.current.savedLists[0].name).toBe('My List');
    });

    it('handles corrupt localStorage data gracefully', () => {
      localStorage.setItem('pikl-chord-lists', 'not valid json{{{');
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

      const { result } = renderHook(() => useChordLists());
      expect(result.current.savedLists).toEqual([]);
      warnSpy.mockRestore();
    });
  });

  describe('createList', () => {
    it('creates a new list and makes it active', () => {
      const { result } = renderHook(() => useChordLists());

      act(() => {
        result.current.createList('Test List');
      });

      expect(result.current.activeList).not.toBeNull();
      expect(result.current.activeList!.name).toBe('Test List');
      expect(result.current.activeList!.chords).toEqual([]);
    });

    it('marks as dirty after creation', () => {
      const { result } = renderHook(() => useChordLists());

      act(() => {
        result.current.createList('Test');
      });

      expect(result.current.isDirty).toBe(true);
    });

    it('returns the created list', () => {
      const { result } = renderHook(() => useChordLists());

      let created: ReturnType<typeof result.current.createList>;
      act(() => {
        created = result.current.createList('My List');
      });

      expect(created!.name).toBe('My List');
      expect(created!.id).toBeTruthy();
    });

    it('does not add to savedLists until saveList is called', () => {
      const { result } = renderHook(() => useChordLists());

      act(() => {
        result.current.createList('Unsaved');
      });

      expect(result.current.savedLists).toHaveLength(0);
    });
  });

  describe('addChordToList', () => {
    it('adds a chord entry to the active list', () => {
      const { result } = renderHook(() => useChordLists());

      act(() => {
        result.current.createList('Test');
      });

      act(() => {
        result.current.addChordToList('C', 'C', 'C');
      });

      expect(result.current.activeList!.chords).toHaveLength(1);
      expect(result.current.activeList!.chords[0].rootNote).toBe('C');
      expect(result.current.activeList!.chords[0].chordName).toBe('C');
      expect(result.current.activeList!.chords[0].displayName).toBe('C');
    });

    it('adds multiple chords in order', () => {
      const { result } = renderHook(() => useChordLists());

      act(() => {
        result.current.createList('Test');
      });

      act(() => {
        result.current.addChordToList('C', 'C', 'C');
      });
      act(() => {
        result.current.addChordToList('A', 'Cm', 'Am');
      });
      act(() => {
        result.current.addChordToList('G', 'C7', 'G7');
      });

      expect(result.current.activeList!.chords).toHaveLength(3);
      expect(result.current.activeList!.chords[0].displayName).toBe('C');
      expect(result.current.activeList!.chords[1].displayName).toBe('Am');
      expect(result.current.activeList!.chords[2].displayName).toBe('G7');
    });

    it('does nothing when no active list', () => {
      const { result } = renderHook(() => useChordLists());

      act(() => {
        result.current.addChordToList('C', 'C', 'C');
      });

      expect(result.current.activeList).toBeNull();
    });

    it('each entry gets a unique id', () => {
      const { result } = renderHook(() => useChordLists());

      act(() => {
        result.current.createList('Test');
      });

      act(() => {
        result.current.addChordToList('C', 'C', 'C');
      });
      act(() => {
        result.current.addChordToList('C', 'C', 'C');
      });

      const ids = result.current.activeList!.chords.map(c => c.id);
      expect(new Set(ids).size).toBe(2);
    });
  });

  describe('removeChordFromList', () => {
    it('removes a chord by entry id', () => {
      const { result } = renderHook(() => useChordLists());

      act(() => {
        result.current.createList('Test');
      });
      act(() => {
        result.current.addChordToList('C', 'C', 'C');
      });
      act(() => {
        result.current.addChordToList('A', 'Cm', 'Am');
      });

      const entryId = result.current.activeList!.chords[0].id;
      act(() => {
        result.current.removeChordFromList(entryId);
      });

      expect(result.current.activeList!.chords).toHaveLength(1);
      expect(result.current.activeList!.chords[0].displayName).toBe('Am');
    });

    it('does nothing for non-existent entry id', () => {
      const { result } = renderHook(() => useChordLists());

      act(() => {
        result.current.createList('Test');
      });
      act(() => {
        result.current.addChordToList('C', 'C', 'C');
      });

      act(() => {
        result.current.removeChordFromList('nonexistent-id');
      });

      expect(result.current.activeList!.chords).toHaveLength(1);
    });
  });

  describe('reorderChords', () => {
    it('moves a chord from one position to another', () => {
      const { result } = renderHook(() => useChordLists());

      act(() => {
        result.current.createList('Test');
      });
      act(() => {
        result.current.addChordToList('C', 'C', 'C');
      });
      act(() => {
        result.current.addChordToList('A', 'Cm', 'Am');
      });
      act(() => {
        result.current.addChordToList('G', 'C7', 'G7');
      });

      act(() => {
        result.current.reorderChords(0, 2);
      });

      const names = result.current.activeList!.chords.map(c => c.displayName);
      expect(names).toEqual(['Am', 'G7', 'C']);
    });
  });

  describe('renameList', () => {
    it('changes the active list name', () => {
      const { result } = renderHook(() => useChordLists());

      act(() => {
        result.current.createList('Old Name');
      });

      act(() => {
        result.current.renameList('New Name');
      });

      expect(result.current.activeList!.name).toBe('New Name');
    });

    it('marks as dirty', () => {
      const { result } = renderHook(() => useChordLists());

      act(() => {
        result.current.createList('Test');
      });
      // save to clear dirty
      act(() => {
        result.current.saveList();
      });
      expect(result.current.isDirty).toBe(false);

      act(() => {
        result.current.renameList('Renamed');
      });
      expect(result.current.isDirty).toBe(true);
    });
  });

  describe('saveList', () => {
    it('saves the active list to savedLists', () => {
      const { result } = renderHook(() => useChordLists());

      act(() => {
        result.current.createList('Test');
      });
      act(() => {
        result.current.addChordToList('C', 'C', 'C');
      });

      act(() => {
        result.current.saveList();
      });

      expect(result.current.savedLists).toHaveLength(1);
      expect(result.current.savedLists[0].name).toBe('Test');
      expect(result.current.savedLists[0].chords).toHaveLength(1);
    });

    it('clears dirty flag after save', () => {
      const { result } = renderHook(() => useChordLists());

      act(() => {
        result.current.createList('Test');
      });
      expect(result.current.isDirty).toBe(true);

      act(() => {
        result.current.saveList();
      });
      expect(result.current.isDirty).toBe(false);
    });

    it('persists to localStorage', () => {
      const { result } = renderHook(() => useChordLists());

      act(() => {
        result.current.createList('Persisted');
      });
      act(() => {
        result.current.saveList();
      });

      expect(localStorage.setItem).toHaveBeenCalled();
      const stored = JSON.parse(
        (localStorage.setItem as ReturnType<typeof vi.fn>).mock.calls.at(-1)![1]
      );
      expect(stored).toHaveLength(1);
      expect(stored[0].name).toBe('Persisted');
    });

    it('updates an existing saved list rather than duplicating', () => {
      const { result } = renderHook(() => useChordLists());

      act(() => {
        result.current.createList('Test');
      });
      act(() => {
        result.current.saveList();
      });
      expect(result.current.savedLists).toHaveLength(1);

      act(() => {
        result.current.addChordToList('C', 'C', 'C');
      });
      act(() => {
        result.current.saveList();
      });
      expect(result.current.savedLists).toHaveLength(1);
      expect(result.current.savedLists[0].chords).toHaveLength(1);
    });
  });

  describe('openList', () => {
    it('opens a saved list as the active list', () => {
      const { result } = renderHook(() => useChordLists());

      act(() => {
        result.current.createList('First');
      });
      act(() => {
        result.current.addChordToList('C', 'C', 'C');
      });
      act(() => {
        result.current.saveList();
      });

      // Close, then reopen
      act(() => {
        result.current.closeList();
      });
      expect(result.current.activeList).toBeNull();

      const listId = result.current.savedLists[0].id;
      act(() => {
        result.current.openList(listId);
      });

      expect(result.current.activeList).not.toBeNull();
      expect(result.current.activeList!.name).toBe('First');
      expect(result.current.activeList!.chords).toHaveLength(1);
    });

    it('sets isDirty to false when opening a saved list', () => {
      const { result } = renderHook(() => useChordLists());

      act(() => {
        result.current.createList('Test');
      });
      act(() => {
        result.current.saveList();
      });
      act(() => {
        result.current.closeList();
      });

      const listId = result.current.savedLists[0].id;
      act(() => {
        result.current.openList(listId);
      });
      expect(result.current.isDirty).toBe(false);
    });

    it('does nothing for non-existent list id', () => {
      const { result } = renderHook(() => useChordLists());

      act(() => {
        result.current.openList('nonexistent');
      });

      expect(result.current.activeList).toBeNull();
    });
  });

  describe('closeList', () => {
    it('sets activeList to null', () => {
      const { result } = renderHook(() => useChordLists());

      act(() => {
        result.current.createList('Test');
      });
      act(() => {
        result.current.closeList();
      });

      expect(result.current.activeList).toBeNull();
      expect(result.current.isDirty).toBe(false);
    });
  });

  describe('deleteList', () => {
    it('removes a list from savedLists', () => {
      const { result } = renderHook(() => useChordLists());

      act(() => {
        result.current.createList('To Delete');
      });
      act(() => {
        result.current.saveList();
      });
      expect(result.current.savedLists).toHaveLength(1);

      const listId = result.current.savedLists[0].id;
      act(() => {
        result.current.deleteList(listId);
      });

      expect(result.current.savedLists).toHaveLength(0);
    });

    it('closes the active list if it is the one being deleted', () => {
      const { result } = renderHook(() => useChordLists());

      act(() => {
        result.current.createList('To Delete');
      });
      act(() => {
        result.current.saveList();
      });

      const listId = result.current.savedLists[0].id;
      act(() => {
        result.current.deleteList(listId);
      });

      expect(result.current.activeList).toBeNull();
    });

    it('does not affect active list if deleting a different list', () => {
      const { result } = renderHook(() => useChordLists());

      // Create and save two lists
      act(() => {
        result.current.createList('List A');
      });
      act(() => {
        result.current.saveList();
      });
      const listAId = result.current.savedLists[0].id;

      act(() => {
        result.current.createList('List B');
      });
      act(() => {
        result.current.saveList();
      });

      // Active is List B; delete List A
      act(() => {
        result.current.deleteList(listAId);
      });

      expect(result.current.activeList).not.toBeNull();
      expect(result.current.activeList!.name).toBe('List B');
      expect(result.current.savedLists).toHaveLength(1);
    });
  });

  describe('isListSaved', () => {
    it('returns false when no active list', () => {
      const { result } = renderHook(() => useChordLists());
      expect(result.current.isListSaved()).toBe(false);
    });

    it('returns false for a newly created (unsaved) list', () => {
      const { result } = renderHook(() => useChordLists());

      act(() => {
        result.current.createList('Unsaved');
      });

      expect(result.current.isListSaved()).toBe(false);
    });

    it('returns true after saving the active list', () => {
      const { result } = renderHook(() => useChordLists());

      act(() => {
        result.current.createList('Saved');
      });
      act(() => {
        result.current.saveList();
      });

      expect(result.current.isListSaved()).toBe(true);
    });
  });

  describe('exportList', () => {
    it('exports a single list as valid JSON with correct format', () => {
      const { result } = renderHook(() => useChordLists());

      act(() => {
        result.current.createList('Export Me');
      });
      act(() => {
        result.current.addChordToList('C', 'C', 'C');
      });
      act(() => {
        result.current.saveList();
      });

      const listId = result.current.savedLists[0].id;
      let exported: string = '';
      act(() => {
        exported = result.current.exportList(listId);
      });

      const parsed = JSON.parse(exported);
      expect(parsed.type).toBe('pikl-chord-list');
      expect(parsed.version).toBe(1);
      expect(parsed.lists).toHaveLength(1);
      expect(parsed.lists[0].name).toBe('Export Me');
    });

    it('returns empty object for non-existent list', () => {
      const { result } = renderHook(() => useChordLists());

      let exported: string = '';
      act(() => {
        exported = result.current.exportList('nonexistent');
      });

      expect(exported).toBe('{}');
    });
  });

  describe('exportAllLists', () => {
    it('exports all saved lists', () => {
      const { result } = renderHook(() => useChordLists());

      act(() => {
        result.current.createList('List 1');
      });
      act(() => {
        result.current.saveList();
      });
      act(() => {
        result.current.createList('List 2');
      });
      act(() => {
        result.current.saveList();
      });

      let exported: string = '';
      act(() => {
        exported = result.current.exportAllLists();
      });

      const parsed = JSON.parse(exported);
      expect(parsed.type).toBe('pikl-chord-list');
      expect(parsed.version).toBe(1);
      expect(parsed.lists).toHaveLength(2);
    });
  });

  describe('importLists', () => {
    it('imports valid JSON and adds to savedLists', () => {
      const { result } = renderHook(() => useChordLists());

      const importData = JSON.stringify({
        type: 'pikl-chord-list',
        version: 1,
        lists: [
          {
            id: 'imported-1',
            name: 'Imported',
            chords: [],
            createdAt: 1000,
            updatedAt: 1000,
          },
        ],
      });

      let importResult: { success: boolean; count: number; error?: string };
      act(() => {
        importResult = result.current.importLists(importData);
      });

      expect(importResult!.success).toBe(true);
      expect(importResult!.count).toBe(1);
      expect(result.current.savedLists).toHaveLength(1);
      expect(result.current.savedLists[0].name).toBe('Imported');
    });

    it('rejects invalid JSON', () => {
      const { result } = renderHook(() => useChordLists());

      let importResult: { success: boolean; count: number; error?: string };
      act(() => {
        importResult = result.current.importLists('not json');
      });

      expect(importResult!.success).toBe(false);
      expect(importResult!.error).toBe('Failed to parse JSON');
    });

    it('rejects wrong format type', () => {
      const { result } = renderHook(() => useChordLists());

      let importResult: { success: boolean; count: number; error?: string };
      act(() => {
        importResult = result.current.importLists(
          JSON.stringify({ type: 'wrong-type', lists: [] })
        );
      });

      expect(importResult!.success).toBe(false);
      expect(importResult!.error).toBe('Invalid file format');
    });

    it('rejects data without lists array', () => {
      const { result } = renderHook(() => useChordLists());

      let importResult: { success: boolean; count: number; error?: string };
      act(() => {
        importResult = result.current.importLists(
          JSON.stringify({ type: 'pikl-chord-list', lists: 'not-array' })
        );
      });

      expect(importResult!.success).toBe(false);
    });

    it('merges imported lists with existing ones by id', () => {
      const { result } = renderHook(() => useChordLists());

      // Create and save a list
      act(() => {
        result.current.createList('Existing');
      });
      act(() => {
        result.current.saveList();
      });

      // Import a different list
      const importData = JSON.stringify({
        type: 'pikl-chord-list',
        version: 1,
        lists: [
          {
            id: 'new-import',
            name: 'Brand New',
            chords: [],
            createdAt: 2000,
            updatedAt: 2000,
          },
        ],
      });

      act(() => {
        result.current.importLists(importData);
      });

      expect(result.current.savedLists).toHaveLength(2);
    });

    it('updates existing list if imported version is newer', () => {
      // Pre-set a list via localStorage
      const existingList = {
        id: 'shared-id',
        name: 'Old Version',
        chords: [],
        createdAt: 1000,
        updatedAt: 1000,
      };
      localStorage.setItem('pikl-chord-lists', JSON.stringify([existingList]));

      // Render hook — it should load the existing list from localStorage
      const { result } = renderHook(() => useChordLists());

      const importData = JSON.stringify({
        type: 'pikl-chord-list',
        version: 1,
        lists: [
          {
            id: 'shared-id',
            name: 'Updated Version',
            chords: [],
            createdAt: 1000,
            updatedAt: 2000,
          },
        ],
      });

      act(() => {
        result.current.importLists(importData);
      });

      expect(result.current.savedLists).toHaveLength(1);
      expect(result.current.savedLists[0].name).toBe('Updated Version');
    });
  });
});
