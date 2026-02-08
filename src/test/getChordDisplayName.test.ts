import { describe, it, expect } from 'vitest';
import { getChordDisplayName } from '../features/chords/noteUtils';

describe('getChordDisplayName', () => {
  it('replaces leading C with root note for compound names', () => {
    expect(getChordDisplayName({ name: 'Cmaj7' }, 'A')).toBe('Amaj7');
    expect(getChordDisplayName({ name: 'Cm7' }, 'G')).toBe('Gm7');
    expect(getChordDisplayName({ name: 'C7' }, 'Bb')).toBe('Bb7');
  });

  it('returns just the root note for the plain C chord', () => {
    expect(getChordDisplayName({ name: 'C' }, 'F#')).toBe('F#');
    expect(getChordDisplayName({ name: 'C' }, 'Eb')).toBe('Eb');
  });

  it('handles chords where C appears mid-name (like CmM7)', () => {
    // CmM7 → only the leading C is replaced
    expect(getChordDisplayName({ name: 'CmM7' }, 'D')).toBe('DmM7');
  });

  it('handles C5 and Csus', () => {
    expect(getChordDisplayName({ name: 'C5' }, 'A')).toBe('A5');
    expect(getChordDisplayName({ name: 'Csus' }, 'B')).toBe('Bsus');
  });
});
