import { useState, useMemo, useCallback } from 'react';
import type { NoteName, Chord, FilterCategory } from '../shared/types';
import { FILTER_SHOW_ALL } from '../features/chords/types';
import type { SelectedChord } from '../features/piano/types';
import { chordDefinitions } from '../features/chords/chords';
import { getChordNotes, getChordNotesWithOctave, getChordDisplayName } from '../features/chords/noteUtils';

/**
 * Manages note selection, chord filtering, and the computed selected chord.
 * Extracted from App to keep the component clean.
 */
export function useChordSelection() {
  const [selectedNote, setSelectedNote] = useState<NoteName | null>(null);
  const [selectedChordName, setSelectedChordName] = useState<string | null>(null);
  const [filterCategory, setFilterCategory] = useState<FilterCategory>(FILTER_SHOW_ALL);

  // Filter chords by category
  const filteredChords = useMemo(() => {
    return chordDefinitions.filter(
      chord => filterCategory === FILTER_SHOW_ALL || chord.category === filterCategory,
    );
  }, [filterCategory]);

  // Create display names for chords based on selected note
  const displayChords = useMemo(() => {
    if (!selectedNote) return [];
    return filteredChords.map(chord => ({
      ...chord,
      displayName: getChordDisplayName(chord, selectedNote),
    }));
  }, [selectedNote, filteredChords]);

  // Get the selected chord object
  const selectedChord = useMemo(() => {
    if (!selectedChordName) return null;
    return chordDefinitions.find(chord => chord.name === selectedChordName) || null;
  }, [selectedChordName]);

  // Calculate the full selected chord info
  const selectedChordNotes: SelectedChord | null = useMemo(() => {
    if (!selectedNote || !selectedChord) return null;

    const notes = getChordNotes(selectedNote, selectedChord.intervals);
    const notesWithOctave = getChordNotesWithOctave(selectedNote, selectedChord.intervals, 3);
    const displayName = getChordDisplayName(selectedChord, selectedNote);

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
    setFilterCategory(FILTER_SHOW_ALL);
  }, []);

  // Select a chord from a list entry (tag click)
  const selectFromEntry = useCallback((rootNote: NoteName, chordName: string) => {
    setSelectedNote(rootNote);
    setSelectedChordName(chordName);
    setFilterCategory(FILTER_SHOW_ALL);
  }, []);

  return {
    selectedNote,
    filterCategory,
    setFilterCategory,
    displayChords,
    selectedChordNotes,
    highlightedNotes,
    handleSelectChord,
    handleSelectNote,
    selectFromEntry,
  };
}
