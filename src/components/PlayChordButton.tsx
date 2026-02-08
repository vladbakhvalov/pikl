import type { SelectedChord } from '../types';
import { useAudioSynthesis } from '../hooks/useAudioSynthesis';
import '../styles/PlayChordButton.css';

interface PlayChordButtonProps {
  selectedChord: SelectedChord;
}

export function PlayChordButton({ selectedChord }: PlayChordButtonProps) {
  const { playChord } = useAudioSynthesis();

  const handlePlay = () => {
    // Play each note at its correct octave position
    playChord(selectedChord.notesWithOctave, 1.2);
  };

  return (
    <div className="play-button-container">
      <p className="chord-info">
        <strong>{selectedChord.displayName}</strong>
        <br />
        Notes: {selectedChord.notes.join(' - ')}
      </p>
      <button className="play-button" onClick={handlePlay}>
        ▶ Play Chord
      </button>
    </div>
  );
}
