import { useState, useMemo } from 'react';
import type { NoteName, ChordCategory, Chord, SelectedChord } from './types';
import { chordDefinitions } from './data/chords';
import { getChordNotes, getChordNotesWithOctave } from './utils/noteUtils';
import { Piano } from './components/Piano';
import { NoteSelector } from './components/NoteSelector';
import { ChordFilter } from './components/ChordFilter';
import { ChordList } from './components/ChordList';
import { PlayChordButton } from './components/PlayChordButton';
import './App.css';

function App() {
  const [selectedNote, setSelectedNote] = useState<NoteName | null>(null);
  const [selectedChordName, setSelectedChordName] = useState<string | null>(null);
  const [filterCategory, setFilterCategory] = useState<ChordCategory>('Show all');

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
    return filteredChords.find(chord => chord.name === selectedChordName) || null;
  }, [selectedChordName, filteredChords]);

  // Calculate the actual notes for the selected chord
  const selectedChordNotes: SelectedChord | null = useMemo(() => {
    if (!selectedNote || !selectedChord) return null;

    const notes = getChordNotes(selectedNote, selectedChord.intervals);
    // Compute each note with its correct octave position, starting at octave 3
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

  // Get highlighted notes for the piano — each note at its specific octave position
  const highlightedNotes = selectedChordNotes?.notesWithOctave || [];

  const handleSelectChord = (chord: Chord) => {
    setSelectedChordName(chord.name);
  };

  const handleSelectNote = (note: NoteName) => {
    setSelectedNote(note);
    setSelectedChordName(null); // Reset chord when changing note
    setFilterCategory('Show all'); // Reset filter
  };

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
        </div>

        <div className="right-panel">
          <Piano highlightedNotes={highlightedNotes} />
          {selectedChordNotes && <PlayChordButton selectedChord={selectedChordNotes} />}
        </div>
      </main>
    </div>
  );
}

export default App;
