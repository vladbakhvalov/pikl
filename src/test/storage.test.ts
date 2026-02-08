import { describe, it, expect, beforeEach, vi } from 'vitest';
import { LocalStorageChordListRepository } from '../features/chord-lists/storage';
import type { ChordListData } from '../features/chord-lists/types';

const makeLists = (): ChordListData[] => [
  {
    id: 'list-1',
    name: 'Test List',
    chords: [
      { id: 'e1', rootNote: 'C', chordName: 'C', displayName: 'C' },
    ],
    createdAt: 1000,
    updatedAt: 2000,
  },
];

describe('LocalStorageChordListRepository', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('load returns empty array when nothing stored', () => {
    const repo = new LocalStorageChordListRepository();
    expect(repo.load()).toEqual([]);
  });

  it('save persists lists and load retrieves them', () => {
    const repo = new LocalStorageChordListRepository();
    const lists = makeLists();
    repo.save(lists);
    expect(repo.load()).toEqual(lists);
  });

  it('load returns empty array on corrupt JSON', () => {
    localStorage.setItem('pikl-chord-lists', 'not-json{');
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const repo = new LocalStorageChordListRepository();
    expect(repo.load()).toEqual([]);
    warnSpy.mockRestore();
  });

  it('save overwrites previous data', () => {
    const repo = new LocalStorageChordListRepository();
    repo.save(makeLists());
    repo.save([]);
    expect(repo.load()).toEqual([]);
  });
});
