import type { NoteName } from '../chords/types';

/** An entry in a chord list */
export interface ChordListEntry {
  id: string;
  rootNote: NoteName;
  chordName: string;
  displayName: string;
}

/** A saved chord list */
export interface ChordListData {
  id: string;
  name: string;
  chords: ChordListEntry[];
  createdAt: number;
  updatedAt: number;
}
