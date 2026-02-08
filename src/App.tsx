import { useState, useMemo, useCallback } from 'react';
import type { NoteName, ChordCategory, Chord, SelectedChord, ChordListEntry } from './types';
import { chordDefinitions } from './data/chords';
import { getChordNotes, getChordNotesWithOctave } from './utils/noteUtils';
import { useChordLists } from './hooks/useChordLists';
import { Piano } from './components/Piano';
import { NoteSelector } from './components/NoteSelector';
import { ChordFilter } from './components/ChordFilter';
import { ChordList } from './components/ChordList';
import { PlayChordButton } from './components/PlayChordButton';
import { ChordListBar } from './components/ChordListBar';
import { SavedListsBrowser } from './components/SavedListsBrowser';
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
  const [selectedNote, setSelectedNote] = useState<NoteName | null>(null);
  const [selectedChordName, setSelectedChordName] = useState<string | null>(null);
  const [filterCategory, setFilterCategory] = useState<ChordCategory>('Show all');

  const {
    savedLists,
    activeList,
    isDirty,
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

  // Filter chords by category
  const filteredChords = useMemo(() => {
    return chordDefinitions.filter(
      chord => filterCategory === 'Show all' || chord.category === filterCategory
    );
  }, [filterCategory]);

  // Create display names for chords based on selected note
  const displayChords = useMemo(() => {
    if (!selectedNote) return [];
    return filteredChords.map(chord => ({
      ...chord,
      displayName: chord.name.replace('C', selectedNote),
    }));
  }, [selectedNote, filteredChords]);

  // Get the selected chord object
  const selectedChord = useMemo(() => {
    if (!selectedChordName) return null;
    return chordDefinitions.find(chord => chord.name === selectedChordName) || null;
  }, [selectedChordName]);

  // Calculate the actual notes for the selected chord
  const selectedChordNotes: SelectedChord | null = useMemo(() => {
    if (!selectedNote || !selectedChord) return null;

    const notes = getChordNotes(selectedNote, selectedChord.intervals);
    const notesWithOctave = getChordNotesWithOctave(selectedNote, selectedChord.intervals, 3);
    const displayName = selectedChord.name.replace('C', selectedNote);

    return {
      rootNote: selectedNote,
      chord: selectedChord,
      notes,
      notesWithOctave,
      displayName,
    };
  }, [selectedNote, selectedChord]);

  const highlightedNotes = selectedChordNotes?.notesWithOctave || [];

  const handleSelectChord = useCallback((chord: Chord) => {
    setSelectedChordName(chord.name);
  }, []);

  const handleSelectNote = useCallback((note: NoteName) => {
    setSelectedNote(note);
    setSelectedChordName(null);
    setFilterCategory('Show all');
  }, []);

  // Select a chord from the list bar tag click
  const handleListChordClick = useCallback((entry: ChordListEntry) => {
    setSelectedNote(entry.rootNote);
    setSelectedChordName(entry.chordName);
    setFilterCategory('Show all');
  }, []);

  // Add current chord to the active list
  const handleAddToList = useCallback(() => {
    if (!selectedChordNotes || !selectedNote) return;
    addChordToList(selectedNote, selectedChordNotes.chord.name, selectedChordNotes.displayName);
  }, [selectedChordNotes, selectedNote, addChordToList]);

  // Create a new list and add the current chord
  const handleCreateListAndAdd = useCallback((name: string) => {
    createList(name);
    if (selectedChordNotes && selectedNote) {
      // Delay to let state settle
      setTimeout(() => {
        addChordToList(selectedNote, selectedChordNotes.chord.name, selectedChordNotes.displayName);
      }, 0);
    }
  }, [createList, addChordToList, selectedChordNotes, selectedNote]);

  // Open a saved list — select the first chord in it
  const handleOpenList = useCallback((listId: string) => {
    openList(listId);
    const list = savedLists.find(l => l.id === listId);
    if (list && list.chords.length > 0) {
      const first = list.chords[0];
      setSelectedNote(first.rootNote);
      setSelectedChordName(first.chordName);
      setFilterCategory('Show all');
    }
  }, [openList, savedLists]);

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
