import type { NoteName, Chord } from '../chords/types';

export interface ChordNoteWithOctave {
  note: NoteName;
  octave: number;
}

export interface SelectedChord {
  rootNote: NoteName;
  chord: Chord;
  notes: NoteName[];
  notesWithOctave: ChordNoteWithOctave[];
  displayName: string;
}
