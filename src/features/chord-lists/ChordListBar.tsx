import { useState, useRef } from 'react';
import type { ChordListData, ChordListEntry } from './types';
import { ConfirmPopover } from '../../shared/components/Popover';
import './ChordListBar.css';

interface ChordListBarProps {
  activeList: ChordListData;
  isDirty: boolean;
  onRename: (name: string) => void;
  onRemoveChord: (entryId: string) => void;
  onReorder: (fromIndex: number, toIndex: number) => void;
  onChordClick: (entry: ChordListEntry) => void;
  onSave: () => void;
  onClose: () => void;
  activeEntryId?: string | null;
}

export function ChordListBar({
  activeList,
  isDirty,
  onRename,
  onRemoveChord,
  onReorder,
  onChordClick,
  onSave,
  onClose,
}: ChordListBarProps) {
  const [isEditing, setIsEditing] = useState(!activeList.name);
  const [nameInput, setNameInput] = useState(activeList.name);
  const dragItem = useRef<number | null>(null);
  const dragOverItem = useRef<number | null>(null);

  const handleNameSubmit = () => {
    const trimmed = nameInput.trim();
    if (trimmed) {
      onRename(trimmed);
      setIsEditing(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleNameSubmit();
    if (e.key === 'Escape') {
      setNameInput(activeList.name);
      setIsEditing(false);
    }
  };

  const handleDragStart = (index: number) => {
    dragItem.current = index;
  };

  const handleDragEnter = (index: number) => {
    dragOverItem.current = index;
  };

  const handleDragEnd = () => {
    if (dragItem.current !== null && dragOverItem.current !== null && dragItem.current !== dragOverItem.current) {
      onReorder(dragItem.current, dragOverItem.current);
    }
    dragItem.current = null;
    dragOverItem.current = null;
  };

  return (
    <div className="chord-list-bar">
      <div className="list-header">
        <div className="list-name-section">
          {isEditing ? (
            <div className="name-edit">
              <input
                type="text"
                className="list-name-input"
                value={nameInput}
                onChange={e => setNameInput(e.target.value)}
                onKeyDown={handleKeyDown}
                onBlur={handleNameSubmit}
                autoFocus
                placeholder="Enter list name..."
              />
            </div>
          ) : (
            <div className="name-display">
              <span className="list-name">{activeList.name}</span>
              <button
                className="rename-btn"
                onClick={() => { setNameInput(activeList.name); setIsEditing(true); }}
                title="Rename list"
              >
                ✏️
              </button>
            </div>
          )}
        </div>
        <div className="list-actions">
          {isDirty && (
            <button className="save-list-btn" onClick={onSave} title="Save list">
              💾 Save
            </button>
          )}
          <button className="close-list-btn" onClick={onClose} title="Close list">
            ✕
          </button>
        </div>
      </div>

      {activeList.chords.length > 0 && (
        <div className="chord-tags">
          {activeList.chords.map((entry, index) => (
            <div
              key={entry.id}
              className="chord-tag"
              draggable
              onDragStart={() => handleDragStart(index)}
              onDragEnter={() => handleDragEnter(index)}
              onDragEnd={handleDragEnd}
              onDragOver={e => e.preventDefault()}
            >
              <button
                className="chord-tag-name"
                onClick={() => onChordClick(entry)}
                title={`Select ${entry.displayName}`}
              >
                {entry.displayName}
              </button>
              <ConfirmPopover
                trigger={<span className="chord-tag-remove" title="Remove from list">×</span>}
                message={`Remove "${entry.displayName}" from the list?`}
                onConfirm={() => onRemoveChord(entry.id)}
                confirmLabel="Remove"
              />
            </div>
          ))}
        </div>
      )}

      {activeList.chords.length === 0 && (
        <p className="empty-list-hint">Select a chord and click "Add to List" to start building your list.</p>
      )}
    </div>
  );
}
