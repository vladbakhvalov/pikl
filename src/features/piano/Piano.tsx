import type { NoteName } from '../chords/types';
import type { ChordNoteWithOctave } from './types';
import { noteToSemitone } from '../chords/noteUtils';
import { useAudioSynthesis } from '../audio/useAudioSynthesis';
import './Piano.css';

interface PianoProps {
  highlightedNotes?: ChordNoteWithOctave[];
  onKeyClick?: (note: NoteName, octave: number) => void;
}

const whiteNotes: NoteName[] = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const blackNotes: Array<{ note: NoteName; position: number }> = [
  { note: 'C#', position: 0.99 },
  { note: 'D#', position: 1.99 },
  { note: 'F#', position: 3.99 },
  { note: 'G#', position: 4.99 },
  { note: 'A#', position: 5.99 },
];

export function Piano({ highlightedNotes = [], onKeyClick }: PianoProps) {
  const { playNote } = useAudioSynthesis();

  const isHighlighted = (note: NoteName, octave: number): boolean => {
    // Match by semitone + octave to highlight the exact key at the correct pitch
    const keySemitone = noteToSemitone[note];
    return highlightedNotes.some(
      hn => noteToSemitone[hn.note] === keySemitone && hn.octave === octave
    );
  };

  const handleKeyClick = (note: NoteName, octave: number) => {
    playNote(note, octave, 0.3);
    onKeyClick?.(note, octave);
  };

  return (
    <div className="piano-container">
      {[3, 4].map(octave => (
        <div key={octave} className="piano-octave">
          <div className="white-keys">
            {whiteNotes.map(note => (
              <button
                key={`${note}-${octave}`}
                className={`key white-key ${isHighlighted(note, octave) ? 'highlighted' : ''}`}
                onClick={() => handleKeyClick(note, octave)}
                title={`${note}${octave}`}
              >
                <span className="note-label">{note}</span>
              </button>
            ))}
          </div>
          <div className="black-keys">
            {blackNotes.map(({ note, position }) => (
              <button
                key={`${note}-${octave}`}
                className={`key black-key ${isHighlighted(note, octave) ? 'highlighted' : ''}`}
                style={{ left: `${(position / 7) * 100}%` }}
                onClick={() => handleKeyClick(note, octave)}
                title={`${note}${octave}`}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
