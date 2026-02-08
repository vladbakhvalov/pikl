import { memo } from 'react';
import type { NoteName } from './types';
import { allNotes } from './noteUtils';
import './NoteSelector.css';

interface NoteSelectorProps {
  selectedNote: NoteName | null;
  onSelectNote: (note: NoteName) => void;
}

export const NoteSelector = memo(function NoteSelector({ selectedNote, onSelectNote }: NoteSelectorProps) {
  return (
    <div className="note-selector">
      <label>Select Note:</label>
      <div className="note-buttons" role="group" aria-label="Note selection">
        {allNotes.map(note => (
          <button
            key={note}
            className={`note-button ${selectedNote === note ? 'active' : ''}`}
            onClick={() => onSelectNote(note)}
            aria-pressed={selectedNote === note}
          >
            {note}
          </button>
        ))}
      </div>
    </div>
  );
});
