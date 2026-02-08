import { memo } from 'react';
import type { Chord } from './types';
import './ChordList.css';

interface ChordListProps {
  chords: Array<Chord & { displayName?: string }>;
  selectedChordName: string | null;
  onSelectChord: (chord: Chord) => void;
}

export const ChordList = memo(function ChordList({ chords, selectedChordName, onSelectChord }: ChordListProps) {
  return (
    <div className="chord-list-container">
      <label>Available Chords:</label>
      <div className="chord-list" role="group" aria-label="Available chords">
        {chords.length === 0 ? (
          <p className="no-chords">Select a note to view chords</p>
        ) : (
          chords.map(chord => {
            const display = chord.displayName || chord.name;
            return (
              <button
                key={chord.name}
                className={`chord-button ${selectedChordName === display ? 'active' : ''}`}
                onClick={() => onSelectChord(chord)}
                aria-pressed={selectedChordName === display}
              >
                {display}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
});
