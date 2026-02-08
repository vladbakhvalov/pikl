import { describe, it, expect } from 'vitest';
import {
  noteToSemitone,
  allNotes,
  getNoteFrequency,
  getChordNotes,
  getChordNotesWithOctave,
  getMidiNote,
} from '../features/chords/noteUtils';
import type { NoteName } from '../features/chords/types';

describe('noteToSemitone', () => {
  it('maps C to 0', () => {
    expect(noteToSemitone['C']).toBe(0);
  });

  it('maps B to 11', () => {
    expect(noteToSemitone['B']).toBe(11);
  });

  it('maps enharmonic equivalents to the same semitone', () => {
    expect(noteToSemitone['C#']).toBe(noteToSemitone['Db']);
    expect(noteToSemitone['D#']).toBe(noteToSemitone['Eb']);
    expect(noteToSemitone['F#']).toBe(noteToSemitone['Gb']);
    expect(noteToSemitone['G#']).toBe(noteToSemitone['Ab']);
    expect(noteToSemitone['A#']).toBe(noteToSemitone['Bb']);
  });

  it('covers all 12 semitone values (0-11)', () => {
    const values = new Set(Object.values(noteToSemitone));
    for (let i = 0; i < 12; i++) {
      expect(values.has(i)).toBe(true);
    }
  });

  it('has entries for all 17 note names', () => {
    expect(Object.keys(noteToSemitone)).toHaveLength(17);
  });
});

describe('allNotes', () => {
  it('contains 17 note names', () => {
    expect(allNotes).toHaveLength(17);
  });

  it('starts with C and ends with B', () => {
    expect(allNotes[0]).toBe('C');
    expect(allNotes[allNotes.length - 1]).toBe('B');
  });

  it('includes both sharp and flat variants', () => {
    expect(allNotes).toContain('C#');
    expect(allNotes).toContain('Db');
    expect(allNotes).toContain('F#');
    expect(allNotes).toContain('Gb');
  });
});

describe('getNoteFrequency', () => {
  it('returns 440 Hz for A4', () => {
    const freq = getNoteFrequency('A', 4);
    expect(freq).toBeCloseTo(440, 1);
  });

  it('returns ~261.63 Hz for middle C (C4)', () => {
    const freq = getNoteFrequency('C', 4);
    expect(freq).toBeCloseTo(261.63, 0);
  });

  it('doubles frequency when going up one octave', () => {
    const freqLow = getNoteFrequency('A', 3);
    const freqHigh = getNoteFrequency('A', 4);
    expect(freqHigh / freqLow).toBeCloseTo(2, 5);
  });

  it('halves frequency when going down one octave', () => {
    const freqLow = getNoteFrequency('E', 3);
    const freqHigh = getNoteFrequency('E', 4);
    expect(freqHigh / freqLow).toBeCloseTo(2, 5);
  });

  it('returns equal frequency for enharmonic equivalents', () => {
    expect(getNoteFrequency('C#', 4)).toBeCloseTo(getNoteFrequency('Db', 4), 5);
    expect(getNoteFrequency('G#', 3)).toBeCloseTo(getNoteFrequency('Ab', 3), 5);
  });

  it('returns a positive number for any valid input', () => {
    const notes: NoteName[] = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
    for (const note of notes) {
      for (let oct = 0; oct <= 8; oct++) {
        expect(getNoteFrequency(note, oct)).toBeGreaterThan(0);
      }
    }
  });
});

describe('getChordNotes', () => {
  it('returns correct notes for C major triad', () => {
    const notes = getChordNotes('C', [0, 4, 7]);
    expect(notes).toEqual(['C', 'E', 'G']);
  });

  it('returns correct notes for A minor triad', () => {
    const notes = getChordNotes('A', [0, 3, 7]);
    expect(notes).toEqual(['A', 'C', 'E']);
  });

  it('returns correct notes for G major triad', () => {
    const notes = getChordNotes('G', [0, 4, 7]);
    expect(notes).toEqual(['G', 'B', 'D']);
  });

  it('prefers flat notation over sharp notation', () => {
    // D# should become Eb, G# should become Ab, etc.
    const notes = getChordNotes('C', [0, 3, 7]); // C minor => C, Eb, G
    expect(notes).toEqual(['C', 'Eb', 'G']);
  });

  it('returns correct notes for Eb major triad', () => {
    const notes = getChordNotes('Eb', [0, 4, 7]);
    expect(notes).toEqual(['Eb', 'G', 'Bb']);
  });

  it('returns correct notes for C7 chord', () => {
    const notes = getChordNotes('C', [0, 4, 7, 10]);
    expect(notes).toEqual(['C', 'E', 'G', 'Bb']);
  });

  it('handles intervals that wrap around the octave', () => {
    // C add9 => [0, 4, 7, 14] — 14 % 12 = 2 (D)
    const notes = getChordNotes('C', [0, 4, 7, 14]);
    expect(notes).toEqual(['C', 'E', 'G', 'D']);
  });

  it('returns root note for unison interval [0]', () => {
    const notes = getChordNotes('F', [0]);
    expect(notes).toEqual(['F']);
  });

  it('handles power chord intervals', () => {
    const notes = getChordNotes('C', [0, 7]);
    expect(notes).toEqual(['C', 'G']);
  });
});

describe('getChordNotesWithOctave', () => {
  it('returns notes with correct octaves for C major starting at octave 3', () => {
    const result = getChordNotesWithOctave('C', [0, 4, 7], 3);
    expect(result).toEqual([
      { note: 'C', octave: 3 },
      { note: 'E', octave: 3 },
      { note: 'G', octave: 3 },
    ]);
  });

  it('spills into the next octave for large intervals', () => {
    // C add9 [0, 4, 7, 14] — 14 semitones above C3 = D4
    const result = getChordNotesWithOctave('C', [0, 4, 7, 14], 3);
    expect(result).toEqual([
      { note: 'C', octave: 3 },
      { note: 'E', octave: 3 },
      { note: 'G', octave: 3 },
      { note: 'D', octave: 4 },
    ]);
  });

  it('handles C13 which spans multiple octaves', () => {
    // C13: [0, 4, 7, 10, 21] — 21 semitones above C3 = A4
    const result = getChordNotesWithOctave('C', [0, 4, 7, 10, 21], 3);
    expect(result).toEqual([
      { note: 'C', octave: 3 },
      { note: 'E', octave: 3 },
      { note: 'G', octave: 3 },
      { note: 'Bb', octave: 3 },
      { note: 'A', octave: 4 },
    ]);
  });

  it('prefers flat notation', () => {
    const result = getChordNotesWithOctave('C', [0, 3, 7], 3);
    expect(result[1].note).toBe('Eb');
  });

  it('places B root at correct octave', () => {
    // B major: [0, 4, 7] — B(11) + 4 = 15 = Eb in octave+1, + 7 = 18 = F# in octave+1
    const result = getChordNotesWithOctave('B', [0, 4, 7], 3);
    expect(result).toEqual([
      { note: 'B', octave: 3 },
      { note: 'Eb', octave: 4 },
      { note: 'Gb', octave: 4 },
    ]);
  });

  it('handles different start octaves', () => {
    const oct3 = getChordNotesWithOctave('C', [0, 4, 7], 3);
    const oct5 = getChordNotesWithOctave('C', [0, 4, 7], 5);
    expect(oct5[0].octave - oct3[0].octave).toBe(2);
    expect(oct5[1].octave - oct3[1].octave).toBe(2);
    expect(oct5[2].octave - oct3[2].octave).toBe(2);
  });
});

describe('getMidiNote', () => {
  it('returns correct MIDI value for C0', () => {
    expect(getMidiNote('C', 0)).toBe(0);
  });

  it('returns correct MIDI value for A4', () => {
    // A4 = 4 * 12 + 9 = 57
    expect(getMidiNote('A', 4)).toBe(57);
  });

  it('returns correct MIDI value for middle C (C4)', () => {
    // C4 = 4 * 12 + 0 = 48
    expect(getMidiNote('C', 4)).toBe(48);
  });

  it('returns same value for enharmonic equivalents at same octave', () => {
    expect(getMidiNote('C#', 3)).toBe(getMidiNote('Db', 3));
    expect(getMidiNote('F#', 5)).toBe(getMidiNote('Gb', 5));
  });

  it('increments by 12 per octave', () => {
    expect(getMidiNote('C', 5) - getMidiNote('C', 4)).toBe(12);
  });
});
