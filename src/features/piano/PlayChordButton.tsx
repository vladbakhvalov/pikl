import { useState } from 'react';
import type { SelectedChord } from './types';
import { useAudioSynthesis } from '../audio/useAudioSynthesis';
import { PLAY_CHORD_DURATION } from './constants';
import { Popover } from '../../shared/components/Popover';
import './PlayChordButton.css';

interface PlayChordButtonProps {
  selectedChord: SelectedChord;
  hasActiveList: boolean;
  isListSaved: boolean;
  onAddToList: () => void;
  onCreateListAndAdd: (name: string) => void;
}

export function PlayChordButton({
  selectedChord,
  hasActiveList,
  isListSaved,
  onAddToList,
  onCreateListAndAdd,
}: PlayChordButtonProps) {
  const { playChord } = useAudioSynthesis();
  const [showCreateInput, setShowCreateInput] = useState(false);
  const [listName, setListName] = useState('');
  const [confirmAdd, setConfirmAdd] = useState(false);

  const handlePlay = () => {
    playChord(selectedChord.notesWithOctave, PLAY_CHORD_DURATION);
  };

  const handleAddClick = () => {
    if (!hasActiveList) {
      // No active list — show create-new-list input
      setShowCreateInput(true);
    } else if (isListSaved) {
      // List is already saved — confirm before modifying
      setConfirmAdd(true);
    } else {
      onAddToList();
    }
  };

  const handleCreateAndAdd = () => {
    const trimmed = listName.trim();
    if (trimmed) {
      onCreateListAndAdd(trimmed);
      setShowCreateInput(false);
      setListName('');
    }
  };

  return (
    <div className="play-button-container">
      <p className="chord-info">
        <strong>{selectedChord.displayName}</strong>
        <br />
        Notes: {selectedChord.notes.join(' - ')}
      </p>
      <div className="chord-actions">
        <button className="play-button" onClick={handlePlay}>
          ▶ Play Chord
        </button>

        {showCreateInput ? (
          <div className="create-list-inline">
            <input
              type="text"
              placeholder="List name..."
              className="create-list-input"
              value={listName}
              onChange={e => setListName(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') handleCreateAndAdd(); if (e.key === 'Escape') setShowCreateInput(false); }}
              autoFocus
            />
            <button className="create-list-ok" onClick={handleCreateAndAdd}>Create</button>
            <button className="create-list-cancel" onClick={() => setShowCreateInput(false)}>✕</button>
          </div>
        ) : confirmAdd ? (
          <Popover
            trigger={<span />}
            open={confirmAdd}
            onOpenChange={setConfirmAdd}
          >
            <div className="confirm-popover">
              <p>This list is already saved. Add chord to it?</p>
              <div className="confirm-actions">
                <button className="confirm-btn confirm-yes" style={{ background: '#4CAF50' }} onClick={() => { onAddToList(); setConfirmAdd(false); }}>Add</button>
                <button className="confirm-btn confirm-cancel" onClick={() => setConfirmAdd(false)}>Cancel</button>
              </div>
            </div>
          </Popover>
        ) : (
          <button className="add-to-list-button" onClick={handleAddClick}>
            + Add to List
          </button>
        )}
      </div>
    </div>
  );
}
