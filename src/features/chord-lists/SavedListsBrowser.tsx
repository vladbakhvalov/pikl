import { useRef, memo } from 'react';
import type { ChordListData } from './types';
import { MAX_VISIBLE_CHORD_TAGS } from './constants';
import { ConfirmPopover } from '../../shared/components/Popover';
import './SavedListsBrowser.css';

interface SavedListsBrowserProps {
  lists: ChordListData[];
  activeListId?: string | null;
  onOpen: (listId: string) => void;
  onDelete: (listId: string) => void;
  onExportOne: (listId: string) => void;
  onExportAll: () => void;
  onImport: (json: string) => void;
}

export const SavedListsBrowser = memo(function SavedListsBrowser({
  lists,
  activeListId,
  onOpen,
  onDelete,
  onExportOne,
  onExportAll,
  onImport,
}: SavedListsBrowserProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImport(reader.result);
      }
    };
    reader.onerror = () => {
      console.warn('Failed to read import file:', reader.error);
    };
    reader.readAsText(file);
    // Reset so the same file can be re-imported
    e.target.value = '';
  };

  const formatDate = (ts: number) => {
    return new Date(ts).toLocaleDateString(undefined, {
      month: 'short', day: 'numeric', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  };

  return (
    <div className="saved-lists-browser">
      <div className="browser-header">
        <h3>📋 Saved Lists</h3>
        <div className="browser-actions">
          {lists.length > 0 && (
            <button className="browser-btn" onClick={onExportAll} title="Export all lists">
              📤 Export All
            </button>
          )}
          <button className="browser-btn" onClick={handleImportClick} title="Import lists from JSON">
            📥 Import
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            style={{ display: 'none' }}
            onChange={handleFileChange}
          />
        </div>
      </div>

      {lists.length === 0 ? (
        <p className="no-lists">No saved lists yet. Create one by selecting chords and adding them to a list.</p>
      ) : (
        <div className="lists-grid">
          {lists.map(list => (
            <div
              key={list.id}
              className={`list-card ${activeListId === list.id ? 'active' : ''}`}
            >
              <div className="list-card-header">
                <button className="list-card-name" onClick={() => onOpen(list.id)}>
                  {list.name}
                </button>
                <span className="list-card-count">{list.chords.length} chords</span>
              </div>
              <div className="list-card-chords">
                {list.chords.slice(0, MAX_VISIBLE_CHORD_TAGS).map(c => (
                  <span key={c.id} className="list-card-chord-tag">{c.displayName}</span>
                ))}
                {list.chords.length > MAX_VISIBLE_CHORD_TAGS && <span className="list-card-more">+{list.chords.length - MAX_VISIBLE_CHORD_TAGS}</span>}
              </div>
              <div className="list-card-footer">
                <span className="list-card-date">{formatDate(list.updatedAt)}</span>
                <div className="list-card-actions">
                  <button className="list-card-btn" onClick={() => onExportOne(list.id)} title="Export">
                    📤
                  </button>
                  <ConfirmPopover
                    trigger={<span className="list-card-btn" title="Delete list">🗑️</span>}
                    message={`Delete "${list.name}" permanently?`}
                    onConfirm={() => onDelete(list.id)}
                    confirmLabel="Delete"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
});
