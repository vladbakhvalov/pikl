import { useCallback } from 'react';
import type { ChordListEntry } from './shared/types';
import { useChordLists } from './features/chord-lists/useChordLists';
import { useChordSelection } from './app/useChordSelection';
import { Piano } from './features/piano/Piano';
import { NoteSelector } from './features/chords/NoteSelector';
import { ChordFilter } from './features/chords/ChordFilter';
import { ChordList } from './features/chords/ChordList';
import { PlayChordButton } from './features/piano/PlayChordButton';
import { ChordListBar } from './features/chord-lists/ChordListBar';
import { SavedListsBrowser } from './features/chord-lists/SavedListsBrowser';
import './App.css';

function downloadJson(json: string, filename: string) {
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function App() {
  const {
    selectedNote,
    filterCategory,
    setFilterCategory,
    displayChords,
    selectedChordNotes,
    highlightedNotes,
    handleSelectChord,
    handleSelectNote,
    selectFromEntry,
  } = useChordSelection();

  const {
    savedLists,
    activeList,
    isDirty,
    createListWithChord,
    createList,
    openList,
    closeList,
    addChordToList,
    removeChordFromList,
    reorderChords,
    renameList,
    saveList,
    deleteList,
    isListSaved,
    exportList,
    exportAllLists,
    importLists,
  } = useChordLists();

  // Select a chord from the list bar tag click
  const handleListChordClick = useCallback((entry: ChordListEntry) => {
    selectFromEntry(entry.rootNote, entry.chordName);
  }, [selectFromEntry]);

  // Add current chord to the active list
  const handleAddToList = useCallback(() => {
    if (!selectedChordNotes || !selectedNote) return;
    addChordToList(selectedNote, selectedChordNotes.chord.name, selectedChordNotes.displayName);
  }, [selectedChordNotes, selectedNote, addChordToList]);

  // Create a new list and add the current chord — atomic, no race condition
  const handleCreateListAndAdd = useCallback((name: string) => {
    if (selectedChordNotes && selectedNote) {
      createListWithChord(name, selectedNote, selectedChordNotes.chord.name, selectedChordNotes.displayName);
    } else {
      createList(name);
    }
  }, [createList, createListWithChord, selectedChordNotes, selectedNote]);

  // Open a saved list — select the first chord in it
  const handleOpenList = useCallback((listId: string) => {
    openList(listId);
    const list = savedLists.find(l => l.id === listId);
    if (list && list.chords.length > 0) {
      const first = list.chords[0];
      selectFromEntry(first.rootNote, first.chordName);
    }
  }, [openList, savedLists, selectFromEntry]);

  const handleExportOne = useCallback((listId: string) => {
    const json = exportList(listId);
    const list = savedLists.find(l => l.id === listId);
    downloadJson(json, `${list?.name || 'chord-list'}.json`);
  }, [exportList, savedLists]);

  const handleExportAll = useCallback(() => {
    const json = exportAllLists();
    downloadJson(json, 'all-chord-lists.json');
  }, [exportAllLists]);

  const handleImport = useCallback((json: string) => {
    const result = importLists(json);
    if (!result.success) {
      alert(result.error || 'Import failed');
    }
  }, [importLists]);

  return (
    <div className="app">
      <header className="app-header">
        <h1>🎹 Piano Chord Learner</h1>
        <p>Select a note and chord to visualize and play</p>
      </header>

      <main className="app-content">
        <div className="left-panel">
          <NoteSelector selectedNote={selectedNote} onSelectNote={handleSelectNote} />

          {selectedNote && (
            <>
              <ChordFilter selectedCategory={filterCategory} onSelectCategory={setFilterCategory} />
              <ChordList
                chords={displayChords}
                selectedChordName={selectedChordNotes?.displayName || null}
                onSelectChord={handleSelectChord}
              />
            </>
          )}

          <SavedListsBrowser
            lists={savedLists}
            activeListId={activeList?.id}
            onOpen={handleOpenList}
            onDelete={deleteList}
            onExportOne={handleExportOne}
            onExportAll={handleExportAll}
            onImport={handleImport}
          />
        </div>

        <div className="right-panel">
          {activeList && (
            <ChordListBar
              activeList={activeList}
              isDirty={isDirty}
              onRename={renameList}
              onRemoveChord={removeChordFromList}
              onReorder={reorderChords}
              onChordClick={handleListChordClick}
              onSave={saveList}
              onClose={closeList}
            />
          )}

          <Piano highlightedNotes={highlightedNotes} />

          {selectedChordNotes && (
            <PlayChordButton
              selectedChord={selectedChordNotes}
              hasActiveList={!!activeList}
              isListSaved={isListSaved()}
              onAddToList={handleAddToList}
              onCreateListAndAdd={handleCreateListAndAdd}
            />
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
