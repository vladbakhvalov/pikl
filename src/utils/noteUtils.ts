import type { NoteName } from '../types';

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

export const allNotes: NoteName[] = ['C', 'C#', 'Db', 'D', 'D#', 'Eb', 'E', 'F', 'F#', 'Gb', 'G', 'G#', 'Ab', 'A', 'A#', 'Bb', 'B'];

export function getNoteFrequency(note: NoteName, octave: number): number {
  // A4 = 440 Hz, MIDI note 57
  const semitone = noteToSemitone[note];
  const midiNote = octave * 12 + semitone;
  const A4_MIDI = 57;
  const A4_FREQ = 440;
  return A4_FREQ * Math.pow(2, (midiNote - A4_MIDI) / 12);
}

export function getChordNotes(rootNote: NoteName, intervals: number[]): NoteName[] {
  const rootSemitone = noteToSemitone[rootNote];
  return intervals.map(interval => {
    const semitone = (rootSemitone + interval) % 12;
    const options = semitonesToNote[semitone];
    // Prefer flat notation (Db) over sharp (C#) for chord display
    const flatOption = options.find(note => note.includes('b'));
    return flatOption || options[0];
  });
}

/**
 * Returns chord notes with their specific octave positions.
 * Each note is placed at the correct pitch — higher intervals
 * spill into higher octaves instead of repeating.
 */
export function getChordNotesWithOctave(
  rootNote: NoteName,
  intervals: number[],
  startOctave: number
): Array<{ note: NoteName; octave: number }> {
  const rootSemitone = noteToSemitone[rootNote];
  return intervals.map(interval => {
    const absoluteSemitone = rootSemitone + interval;
    const octave = startOctave + Math.floor(absoluteSemitone / 12);
    const semitone = absoluteSemitone % 12;
    const options = semitonesToNote[semitone];
    const flatOption = options.find(n => n.includes('b'));
    const note = flatOption || options[0];
    return { note, octave };
  });
}

export function getMidiNote(note: NoteName, octave: number): number {
  const semitone = noteToSemitone[note];
  return octave * 12 + semitone;
}
