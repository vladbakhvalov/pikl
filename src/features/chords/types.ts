export const CHORD_CATEGORIES = [
  'Major',
  'Minor',
  'Dominant',
  'Diminished',
  'Augmented',
  'Altered',
  'Misc',
] as const;

/** Domain chord category — only real musical categories */
export type ChordCategory = (typeof CHORD_CATEGORIES)[number];

/** UI filter category — domain categories plus the 'Show all' sentinel */
export type FilterCategory = ChordCategory | 'Show all';

/** Named constant for the 'Show all' filter sentinel */
export const FILTER_SHOW_ALL: FilterCategory = 'Show all';

export interface Chord {
  name: string;
  intervals: number[]; // semitones from root
  category: ChordCategory;
}

export type NoteName =
  | 'C' | 'C#' | 'Db'
  | 'D' | 'D#' | 'Eb'
  | 'E'
  | 'F' | 'F#' | 'Gb'
  | 'G' | 'G#' | 'Ab'
  | 'A' | 'A#' | 'Bb'
  | 'B';
