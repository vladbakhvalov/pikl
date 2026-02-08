import { memo } from 'react';
import type { NoteName } from '../chords/types';
import type { ChordNoteWithOctave } from './types';
import { noteToSemitone } from '../chords/noteUtils';
import { useAudioSynthesis } from '../audio/useAudioSynthesis';
import {
  WHITE_NOTES,
  BLACK_KEY_POSITIONS,
  PIANO_OCTAVE_RANGE,
  KEY_CLICK_DURATION,
  WHITE_KEYS_PER_OCTAVE,
} from './constants';
import './Piano.css';

interface PianoProps {
  highlightedNotes?: ChordNoteWithOctave[];
  onKeyClick?: (note: NoteName, octave: number) => void;
}

export const Piano = memo(function Piano({ highlightedNotes = [], onKeyClick }: PianoProps) {
  const { playNote } = useAudioSynthesis();

  const isHighlighted = (note: NoteName, octave: number): boolean => {
    // Match by semitone + octave to highlight the exact key at the correct pitch
    const keySemitone = noteToSemitone[note];
    return highlightedNotes.some(
      hn => noteToSemitone[hn.note] === keySemitone && hn.octave === octave
    );
  };

  const handleKeyClick = (note: NoteName, octave: number) => {
    playNote(note, octave, KEY_CLICK_DURATION);
    onKeyClick?.(note, octave);
  };

  return (
    <div className="piano-container">
      {PIANO_OCTAVE_RANGE.map(octave => (
        <div key={octave} className="piano-octave">
          <div className="white-keys">
            {WHITE_NOTES.map(note => (
              <button
                key={`${note}-${octave}`}
                className={`key white-key ${isHighlighted(note, octave) ? 'highlighted' : ''}`}
                onClick={() => handleKeyClick(note, octave)}
                title={`${note}${octave}`}
                aria-label={`${note}${octave}`}
              >
                <span className="note-label">{note}</span>
              </button>
            ))}
          </div>
          <div className="black-keys">
            {BLACK_KEY_POSITIONS.map(({ note, position }) => (
              <button
                key={`${note}-${octave}`}
                className={`key black-key ${isHighlighted(note, octave) ? 'highlighted' : ''}`}
                style={{ left: `${(position / WHITE_KEYS_PER_OCTAVE) * 100}%` }}
                onClick={() => handleKeyClick(note, octave)}
                title={`${note}${octave}`}
                aria-label={`${note}${octave}`}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
});
