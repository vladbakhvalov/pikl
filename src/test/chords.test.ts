import { describe, it, expect } from 'vitest';
import { chordDefinitions } from '../features/chords/chords';
import type { ChordCategory } from '../features/chords/types';

describe('chordDefinitions', () => {
  it('contains at least 28 chord definitions', () => {
    expect(chordDefinitions.length).toBeGreaterThanOrEqual(28);
  });

  it('every chord has a name, intervals array, and category', () => {
    for (const chord of chordDefinitions) {
      expect(chord.name).toBeTruthy();
      expect(Array.isArray(chord.intervals)).toBe(true);
      expect(chord.intervals.length).toBeGreaterThan(0);
      expect(chord.category).toBeTruthy();
    }
  });

  it('every chord name starts with C (template root)', () => {
    for (const chord of chordDefinitions) {
      expect(chord.name.startsWith('C')).toBe(true);
    }
  });

  it('every chord has 0 as its first interval (root)', () => {
    for (const chord of chordDefinitions) {
      expect(chord.intervals[0]).toBe(0);
    }
  });

  it('all intervals are non-negative integers', () => {
    for (const chord of chordDefinitions) {
      for (const interval of chord.intervals) {
        expect(Number.isInteger(interval)).toBe(true);
        expect(interval).toBeGreaterThanOrEqual(0);
      }
    }
  });

  it('intervals are in ascending order within each chord', () => {
    for (const chord of chordDefinitions) {
      for (let i = 1; i < chord.intervals.length; i++) {
        expect(chord.intervals[i]).toBeGreaterThanOrEqual(chord.intervals[i - 1]);
      }
    }
  });

  it('has no duplicate chord names', () => {
    const names = chordDefinitions.map(c => c.name);
    expect(new Set(names).size).toBe(names.length);
  });

  it('only uses valid categories', () => {
    const validCategories: ChordCategory[] = [
      'Major', 'Minor', 'Dominant', 'Diminished', 'Augmented', 'Altered', 'Misc',
    ];
    for (const chord of chordDefinitions) {
      expect(validCategories).toContain(chord.category);
    }
  });

  it('contains expected category counts', () => {
    const countByCategory = (cat: string) =>
      chordDefinitions.filter(c => c.category === cat).length;

    expect(countByCategory('Major')).toBe(11);
    expect(countByCategory('Minor')).toBe(6);
    expect(countByCategory('Dominant')).toBe(3);
    expect(countByCategory('Diminished')).toBe(3);
    expect(countByCategory('Augmented')).toBe(2);
    expect(countByCategory('Altered')).toBe(1);
    expect(countByCategory('Misc')).toBe(2);
  });

  it('contains the basic triads', () => {
    const names = chordDefinitions.map(c => c.name);
    expect(names).toContain('C');    // major
    expect(names).toContain('Cm');   // minor
    expect(names).toContain('Cdim'); // diminished
    expect(names).toContain('Caug'); // augmented
  });

  it('C major triad has intervals [0, 4, 7]', () => {
    const major = chordDefinitions.find(c => c.name === 'C');
    expect(major?.intervals).toEqual([0, 4, 7]);
  });

  it('C minor triad has intervals [0, 3, 7]', () => {
    const minor = chordDefinitions.find(c => c.name === 'Cm');
    expect(minor?.intervals).toEqual([0, 3, 7]);
  });

  it('C7 has intervals [0, 4, 7, 10]', () => {
    const dom7 = chordDefinitions.find(c => c.name === 'C7');
    expect(dom7?.intervals).toEqual([0, 4, 7, 10]);
  });

  it('Cmaj7 has intervals [0, 4, 7, 11]', () => {
    const maj7 = chordDefinitions.find(c => c.name === 'Cmaj7');
    expect(maj7?.intervals).toEqual([0, 4, 7, 11]);
  });

  it('Cdim has intervals [0, 3, 6]', () => {
    const dim = chordDefinitions.find(c => c.name === 'Cdim');
    expect(dim?.intervals).toEqual([0, 3, 6]);
  });

  it('Csus (sus4) has intervals [0, 5, 7]', () => {
    const sus = chordDefinitions.find(c => c.name === 'Csus');
    expect(sus?.intervals).toEqual([0, 5, 7]);
  });

  it('C5 (power chord) has intervals [0, 7]', () => {
    const power = chordDefinitions.find(c => c.name === 'C5');
    expect(power?.intervals).toEqual([0, 7]);
  });
});
