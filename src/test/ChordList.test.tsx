import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ChordList } from '../features/chords/ChordList';
import type { Chord } from '../features/chords/types';

const mockChords: Array<Chord & { displayName?: string }> = [
  { name: 'C', intervals: [0, 4, 7], category: 'Major', displayName: 'A' },
  { name: 'Cm', intervals: [0, 3, 7], category: 'Minor', displayName: 'Am' },
  { name: 'C7', intervals: [0, 4, 7, 10], category: 'Dominant', displayName: 'A7' },
];

describe('ChordList', () => {
  it('renders a label', () => {
    render(<ChordList chords={[]} selectedChordName={null} onSelectChord={vi.fn()} />);
    expect(screen.getByText('Available Chords:')).toBeInTheDocument();
  });

  it('shows "Select a note to view chords" when no chords', () => {
    render(<ChordList chords={[]} selectedChordName={null} onSelectChord={vi.fn()} />);
    expect(screen.getByText('Select a note to view chords')).toBeInTheDocument();
  });

  it('renders chord buttons with display names', () => {
    render(<ChordList chords={mockChords} selectedChordName={null} onSelectChord={vi.fn()} />);
    expect(screen.getByText('A')).toBeInTheDocument();
    expect(screen.getByText('Am')).toBeInTheDocument();
    expect(screen.getByText('A7')).toBeInTheDocument();
  });

  it('marks the selected chord as active', () => {
    render(<ChordList chords={mockChords} selectedChordName="Am" onSelectChord={vi.fn()} />);
    expect(screen.getByText('Am').className).toContain('active');
    expect(screen.getByText('A').className).not.toContain('active');
  });

  it('calls onSelectChord with the chord object when clicked', () => {
    const onSelectChord = vi.fn();
    render(<ChordList chords={mockChords} selectedChordName={null} onSelectChord={onSelectChord} />);

    fireEvent.click(screen.getByText('Am'));
    expect(onSelectChord).toHaveBeenCalledWith(mockChords[1]);
  });

  it('falls back to chord.name when displayName is not set', () => {
    const chords: Array<Chord & { displayName?: string }> = [
      { name: 'Cmaj7', intervals: [0, 4, 7, 11], category: 'Major' },
    ];
    render(<ChordList chords={chords} selectedChordName={null} onSelectChord={vi.fn()} />);
    expect(screen.getByText('Cmaj7')).toBeInTheDocument();
  });
});
