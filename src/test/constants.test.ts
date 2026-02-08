import { describe, it, expect } from 'vitest';
import {
  DEFAULT_NOTE_DURATION,
  NOTE_ATTACK_GAIN,
  NOTE_ATTACK_TIME,
  NOTE_SUSTAIN_GAIN,
  NOTE_RELEASE_TIME,
  DEFAULT_CHORD_DURATION,
  CHORD_ATTACK_GAIN,
  CHORD_ATTACK_TIME,
  CHORD_SUSTAIN_GAIN,
  CHORD_RELEASE_TIME,
  OSCILLATOR_TYPE,
} from '../features/audio/constants';
import {
  WHITE_NOTES,
  BLACK_KEY_POSITIONS,
  PIANO_OCTAVE_RANGE,
  KEY_CLICK_DURATION,
  PLAY_CHORD_DURATION,
  WHITE_KEYS_PER_OCTAVE,
} from '../features/piano/constants';
import {
  EXPORT_FORMAT_TYPE,
  EXPORT_FORMAT_VERSION,
  MAX_VISIBLE_CHORD_TAGS,
  EXPORT_ALL_FILENAME,
  ERROR_INVALID_FORMAT,
  ERROR_PARSE_FAILED,
  MIME_TYPE_JSON,
} from '../features/chord-lists/constants';
import {
  A4_MIDI,
  A4_FREQ,
  SEMITONES_PER_OCTAVE,
} from '../features/chords/noteUtils';
import { FILTER_SHOW_ALL } from '../features/chords/types';

describe('Audio constants', () => {
  it('has correct note playback defaults', () => {
    expect(DEFAULT_NOTE_DURATION).toBe(0.5);
    expect(NOTE_ATTACK_GAIN).toBe(0.3);
    expect(NOTE_ATTACK_TIME).toBe(0.02);
    expect(NOTE_SUSTAIN_GAIN).toBe(0.2);
    expect(NOTE_RELEASE_TIME).toBe(0.1);
  });

  it('has correct chord playback defaults', () => {
    expect(DEFAULT_CHORD_DURATION).toBe(1.0);
    expect(CHORD_ATTACK_GAIN).toBe(0.25);
    expect(CHORD_ATTACK_TIME).toBe(0.05);
    expect(CHORD_SUSTAIN_GAIN).toBe(0.2);
    expect(CHORD_RELEASE_TIME).toBe(0.1);
  });

  it('uses sine oscillator type', () => {
    expect(OSCILLATOR_TYPE).toBe('sine');
  });

  it('chord duration is longer than note duration', () => {
    expect(DEFAULT_CHORD_DURATION).toBeGreaterThan(DEFAULT_NOTE_DURATION);
  });
});

describe('Piano constants', () => {
  it('has 7 white notes in the correct order', () => {
    expect(WHITE_NOTES).toEqual(['C', 'D', 'E', 'F', 'G', 'A', 'B']);
    expect(WHITE_NOTES).toHaveLength(WHITE_KEYS_PER_OCTAVE);
  });

  it('has 5 black keys with correct notes', () => {
    expect(BLACK_KEY_POSITIONS).toHaveLength(5);
    const notes = BLACK_KEY_POSITIONS.map(k => k.note);
    expect(notes).toEqual(['C#', 'D#', 'F#', 'G#', 'A#']);
  });

  it('black key positions are in ascending order', () => {
    for (let i = 1; i < BLACK_KEY_POSITIONS.length; i++) {
      expect(BLACK_KEY_POSITIONS[i].position).toBeGreaterThan(BLACK_KEY_POSITIONS[i - 1].position);
    }
  });

  it('renders a two-octave piano', () => {
    expect(PIANO_OCTAVE_RANGE).toEqual([3, 4]);
  });

  it('has positive durations', () => {
    expect(KEY_CLICK_DURATION).toBeGreaterThan(0);
    expect(PLAY_CHORD_DURATION).toBeGreaterThan(0);
  });
});

describe('Chord list constants', () => {
  it('has correct export format identifiers', () => {
    expect(EXPORT_FORMAT_TYPE).toBe('pikl-chord-list');
    expect(EXPORT_FORMAT_VERSION).toBe(1);
  });

  it('has reasonable max visible chord tags', () => {
    expect(MAX_VISIBLE_CHORD_TAGS).toBe(8);
  });

  it('has correct filenames', () => {
    expect(EXPORT_ALL_FILENAME).toBe('all-chord-lists.json');
  });

  it('has correct error messages', () => {
    expect(ERROR_INVALID_FORMAT).toBe('Invalid file format');
    expect(ERROR_PARSE_FAILED).toBe('Failed to parse JSON');
  });

  it('has correct MIME type', () => {
    expect(MIME_TYPE_JSON).toBe('application/json');
  });
});

describe('Music theory constants', () => {
  it('A4 MIDI note is 57', () => {
    expect(A4_MIDI).toBe(57);
  });

  it('A4 frequency is 440 Hz', () => {
    expect(A4_FREQ).toBe(440);
  });

  it('has 12 semitones per octave', () => {
    expect(SEMITONES_PER_OCTAVE).toBe(12);
  });
});

describe('Filter constants', () => {
  it('FILTER_SHOW_ALL equals "Show all"', () => {
    expect(FILTER_SHOW_ALL).toBe('Show all');
  });
});
