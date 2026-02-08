import type { Chord } from '../types';
import '../styles/ChordList.css';

interface ChordListProps {
  chords: Array<Chord & { displayName?: string }>;
  selectedChordName: string | null;
  onSelectChord: (chord: Chord) => void;
}

export function ChordList({ chords, selectedChordName, onSelectChord }: ChordListProps) {
  return (
    <div className="chord-list-container">
      <label>Available Chords:</label>
      <div className="chord-list">
        {chords.length === 0 ? (
          <p className="no-chords">Select a note to view chords</p>
        ) : (
          chords.map(chord => (
            <button
              key={chord.name}
              className={`chord-button ${selectedChordName === (chord.displayName || chord.name) ? 'active' : ''}`}
              onClick={() => onSelectChord(chord)}
            >
              {chord.displayName || chord.name}
            </button>
          ))
        )}
      </div>
    </div>
  );
}
