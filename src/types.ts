export type ChordCategory = 'Show all' | 'Major' | 'Minor' | 'Dominant' | 'Diminished' | 'Augmented' | 'Altered' | 'Misc';

export interface Chord {
  name: string;
  intervals: number[]; // semitones from root
  category: ChordCategory;
}

export type NoteName = 'C' | 'C#' | 'Db' | 'D' | 'D#' | 'Eb' | 'E' | 'F' | 'F#' | 'Gb' | 'G' | 'G#' | 'Ab' | 'A' | 'A#' | 'Bb' | 'B';

export interface ChordNoteWithOctave {
  note: NoteName;
  octave: number;
}

export interface SelectedChord {
  rootNote: NoteName;
  chord: Chord;
  notes: NoteName[]; // the actual note names for display
  notesWithOctave: ChordNoteWithOctave[]; // notes with their specific octave positions
  displayName: string; // the display name with the selected root note
}
