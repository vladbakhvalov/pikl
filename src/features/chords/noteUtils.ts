import type { NoteName } from './types';

export const noteToSemitone: Record<NoteName, number> = {
  'C': 0,
  'C#': 1,
  'Db': 1,
  'D': 2,
  'D#': 3,
  'Eb': 3,
  'E': 4,
  'F': 5,
  'F#': 6,
  'Gb': 6,
  'G': 7,
  'G#': 8,
  'Ab': 8,
  'A': 9,
  'A#': 10,
  'Bb': 10,
  'B': 11,
};

const semitonesToNote: Record<number, NoteName[]> = {
  0: ['C'],
  1: ['C#', 'Db'],
  2: ['D'],
  3: ['D#', 'Eb'],
  4: ['E'],
  5: ['F'],
  6: ['F#', 'Gb'],
  7: ['G'],
  8: ['G#', 'Ab'],
  9: ['A'],
  10: ['A#', 'Bb'],
  11: ['B'],
};

export const allNotes: NoteName[] = [
  'C', 'C#', 'Db', 'D', 'D#', 'Eb', 'E',
  'F', 'F#', 'Gb', 'G', 'G#', 'Ab', 'A', 'A#', 'Bb', 'B',
];

/** MIDI note number for A4 (used as reference for frequency calculation) */
export const A4_MIDI = 57;

/** Standard tuning frequency for A4 in Hz */
export const A4_FREQ = 440;

/** Number of semitones in one octave */
export const SEMITONES_PER_OCTAVE = 12;

export function getNoteFrequency(note: NoteName, octave: number): number {
  const semitone = noteToSemitone[note];
  const midiNote = octave * SEMITONES_PER_OCTAVE + semitone;
  return A4_FREQ * Math.pow(2, (midiNote - A4_MIDI) / SEMITONES_PER_OCTAVE);
}

/** Given an array of enharmonic options, prefer the flat spelling. */
export function preferFlat(options: NoteName[]): NoteName {
  return options.find(n => n.includes('b')) || options[0];
}

export function getChordNotes(rootNote: NoteName, intervals: number[]): NoteName[] {
  const rootSemitone = noteToSemitone[rootNote];
  return intervals.map(interval => {
    const semitone = (rootSemitone + interval) % SEMITONES_PER_OCTAVE;
    return preferFlat(semitonesToNote[semitone]);
  });
}

export function getChordNotesWithOctave(
  rootNote: NoteName,
  intervals: number[],
  startOctave: number
): Array<{ note: NoteName; octave: number }> {
  const rootSemitone = noteToSemitone[rootNote];
  return intervals.map(interval => {
    const absoluteSemitone = rootSemitone + interval;
    const octave = startOctave + Math.floor(absoluteSemitone / SEMITONES_PER_OCTAVE);
    const semitone = absoluteSemitone % SEMITONES_PER_OCTAVE;
    const options = semitonesToNote[semitone];
    const note = preferFlat(options);
    return { note, octave };
  });
}

export function getMidiNote(note: NoteName, octave: number): number {
  const semitone = noteToSemitone[note];
  return octave * SEMITONES_PER_OCTAVE + semitone;
}

/**
 * Compute the display name for a chord with a given root note.
 * Replaces only the leading 'C' in the template chord name.
 */
export function getChordDisplayName(chord: { name: string }, rootNote: NoteName): string {
  if (chord.name === 'C') return rootNote;
  return chord.name.replace(/^C/, rootNote);
}
