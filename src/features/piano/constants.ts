import type { NoteName } from '../chords/types';

/** White keys in a single octave, left to right */
export const WHITE_NOTES: NoteName[] = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];

/** Black key note names and their fractional positions within an octave */
export const BLACK_KEY_POSITIONS: ReadonlyArray<{ note: NoteName; position: number }> = [
  { note: 'C#', position: 0.99 },
  { note: 'D#', position: 1.99 },
  { note: 'F#', position: 3.99 },
  { note: 'G#', position: 4.99 },
  { note: 'A#', position: 5.99 },
];

/** Octave range rendered by the piano component */
export const PIANO_OCTAVE_RANGE = [3, 4] as const;

/** Duration for a key click preview (seconds) */
export const KEY_CLICK_DURATION = 0.3;

/** Duration when playing a full chord via the play button (seconds) */
export const PLAY_CHORD_DURATION = 1.2;

/** Number of white keys per octave (used for black key positioning) */
export const WHITE_KEYS_PER_OCTAVE = 7;
