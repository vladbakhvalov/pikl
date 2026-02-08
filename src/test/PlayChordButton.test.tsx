import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { PlayChordButton } from '../features/piano/PlayChordButton';
import type { SelectedChord } from '../features/piano/types';

const mockChord: SelectedChord = {
  rootNote: 'C',
  chord: { name: 'C', intervals: [0, 4, 7], category: 'Major' },
  notes: ['C', 'E', 'G'],
  notesWithOctave: [
    { note: 'C', octave: 3 },
    { note: 'E', octave: 3 },
    { note: 'G', octave: 3 },
  ],
  displayName: 'C',
};

describe('PlayChordButton', () => {
  const defaultProps = {
    selectedChord: mockChord,
    hasActiveList: false,
    isListSaved: false,
    onAddToList: vi.fn(),
    onCreateListAndAdd: vi.fn(),
  };

  it('displays the chord display name', () => {
    render(<PlayChordButton {...defaultProps} />);
    expect(screen.getByText('C')).toBeInTheDocument();
  });

  it('displays the chord notes separated by dashes', () => {
    render(<PlayChordButton {...defaultProps} />);
    expect(screen.getByText(/C - E - G/)).toBeInTheDocument();
  });

  it('renders a play button', () => {
    render(<PlayChordButton {...defaultProps} />);
    expect(screen.getByText(/Play Chord/)).toBeInTheDocument();
  });

  it('renders an add-to-list button', () => {
    render(<PlayChordButton {...defaultProps} />);
    expect(screen.getByText(/Add to List/)).toBeInTheDocument();
  });

  it('shows create-list input when clicking add with no active list', () => {
    render(<PlayChordButton {...defaultProps} hasActiveList={false} />);

    fireEvent.click(screen.getByText(/Add to List/));
    expect(screen.getByPlaceholderText('List name...')).toBeInTheDocument();
    expect(screen.getByText('Create')).toBeInTheDocument();
  });

  it('calls onCreateListAndAdd when creating a new list', () => {
    const onCreateListAndAdd = vi.fn();
    render(
      <PlayChordButton {...defaultProps} hasActiveList={false} onCreateListAndAdd={onCreateListAndAdd} />
    );

    fireEvent.click(screen.getByText(/Add to List/));
    const input = screen.getByPlaceholderText('List name...');
    fireEvent.change(input, { target: { value: 'My Progression' } });
    fireEvent.click(screen.getByText('Create'));

    expect(onCreateListAndAdd).toHaveBeenCalledWith('My Progression');
  });

  it('does not call onCreateListAndAdd with empty name', () => {
    const onCreateListAndAdd = vi.fn();
    render(
      <PlayChordButton {...defaultProps} hasActiveList={false} onCreateListAndAdd={onCreateListAndAdd} />
    );

    fireEvent.click(screen.getByText(/Add to List/));
    fireEvent.click(screen.getByText('Create'));

    expect(onCreateListAndAdd).not.toHaveBeenCalled();
  });

  it('calls onAddToList directly when active list exists and is not saved', () => {
    const onAddToList = vi.fn();
    render(
      <PlayChordButton {...defaultProps} hasActiveList={true} isListSaved={false} onAddToList={onAddToList} />
    );

    fireEvent.click(screen.getByText(/Add to List/));
    expect(onAddToList).toHaveBeenCalled();
  });

  it('shows confirmation when active list is saved', () => {
    render(
      <PlayChordButton {...defaultProps} hasActiveList={true} isListSaved={true} />
    );

    fireEvent.click(screen.getByText(/Add to List/));
    expect(screen.getByText(/already saved/i)).toBeInTheDocument();
  });

  it('can cancel the create-list input with ✕ button', () => {
    render(<PlayChordButton {...defaultProps} hasActiveList={false} />);

    fireEvent.click(screen.getByText(/Add to List/));
    expect(screen.getByPlaceholderText('List name...')).toBeInTheDocument();

    fireEvent.click(screen.getByText('✕'));
    expect(screen.queryByPlaceholderText('List name...')).not.toBeInTheDocument();
  });

  it('supports Enter key to create list', () => {
    const onCreateListAndAdd = vi.fn();
    render(
      <PlayChordButton {...defaultProps} hasActiveList={false} onCreateListAndAdd={onCreateListAndAdd} />
    );

    fireEvent.click(screen.getByText(/Add to List/));
    const input = screen.getByPlaceholderText('List name...');
    fireEvent.change(input, { target: { value: 'Test' } });
    fireEvent.keyDown(input, { key: 'Enter' });

    expect(onCreateListAndAdd).toHaveBeenCalledWith('Test');
  });

  it('supports Escape key to cancel create-list', () => {
    render(<PlayChordButton {...defaultProps} hasActiveList={false} />);

    fireEvent.click(screen.getByText(/Add to List/));
    const input = screen.getByPlaceholderText('List name...');
    fireEvent.keyDown(input, { key: 'Escape' });

    expect(screen.queryByPlaceholderText('List name...')).not.toBeInTheDocument();
  });

  it('displays different chord correctly', () => {
    const amChord: SelectedChord = {
      rootNote: 'A',
      chord: { name: 'Cm', intervals: [0, 3, 7], category: 'Minor' },
      notes: ['A', 'C', 'E'],
      notesWithOctave: [
        { note: 'A', octave: 3 },
        { note: 'C', octave: 4 },
        { note: 'E', octave: 4 },
      ],
      displayName: 'Am',
    };
    render(<PlayChordButton {...defaultProps} selectedChord={amChord} />);
    expect(screen.getByText('Am')).toBeInTheDocument();
    expect(screen.getByText(/A - C - E/)).toBeInTheDocument();
  });
});
