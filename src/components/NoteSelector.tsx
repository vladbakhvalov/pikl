import type { NoteName } from '../types';
import { allNotes } from '../utils/noteUtils';
import '../styles/NoteSelector.css';

interface NoteSelectorProps {
  selectedNote: NoteName | null;
  onSelectNote: (note: NoteName) => void;
}

export function NoteSelector({ selectedNote, onSelectNote }: NoteSelectorProps) {
  return (
    <div className="note-selector">
      <label>Select Note:</label>
      <div className="note-buttons">
        {allNotes.map(note => (
          <button
            key={note}
            className={`note-button ${selectedNote === note ? 'active' : ''}`}
            onClick={() => onSelectNote(note)}
          >
            {note}
          </button>
        ))}
      </div>
    </div>
  );
}
