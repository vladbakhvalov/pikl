import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ChordListBar } from '../features/chord-lists/ChordListBar';
import type { ChordListData } from '../features/chord-lists/types';

const makeList = (overrides: Partial<ChordListData> = {}): ChordListData => ({
  id: 'list-1',
  name: 'My Progression',
  chords: [
    { id: 'e1', rootNote: 'C', chordName: 'C', displayName: 'C' },
    { id: 'e2', rootNote: 'A', chordName: 'Cm', displayName: 'Am' },
    { id: 'e3', rootNote: 'F', chordName: 'C', displayName: 'F' },
    { id: 'e4', rootNote: 'G', chordName: 'C7', displayName: 'G7' },
  ],
  createdAt: 1000,
  updatedAt: 2000,
  ...overrides,
});

describe('ChordListBar', () => {
  const defaultProps = {
    activeList: makeList(),
    isDirty: false,
    onRename: vi.fn(),
    onRemoveChord: vi.fn(),
    onReorder: vi.fn(),
    onChordClick: vi.fn(),
    onSave: vi.fn(),
    onClose: vi.fn(),
  };

  it('displays the list name', () => {
    render(<ChordListBar {...defaultProps} />);
    expect(screen.getByText('My Progression')).toBeInTheDocument();
  });

  it('displays chord tags for each chord in the list', () => {
    render(<ChordListBar {...defaultProps} />);
    expect(screen.getByText('C')).toBeInTheDocument();
    expect(screen.getByText('Am')).toBeInTheDocument();
    expect(screen.getByText('F')).toBeInTheDocument();
    expect(screen.getByText('G7')).toBeInTheDocument();
  });

  it('shows a close button', () => {
    render(<ChordListBar {...defaultProps} />);
    // Close button has text ✕
    const closeBtn = screen.getByTitle('Close list');
    expect(closeBtn).toBeInTheDocument();
  });

  it('calls onClose when close button is clicked', () => {
    const onClose = vi.fn();
    render(<ChordListBar {...defaultProps} onClose={onClose} />);

    fireEvent.click(screen.getByTitle('Close list'));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('shows save button when isDirty is true', () => {
    render(<ChordListBar {...defaultProps} isDirty={true} />);
    expect(screen.getByTitle('Save list')).toBeInTheDocument();
  });

  it('does not show save button when isDirty is false', () => {
    render(<ChordListBar {...defaultProps} isDirty={false} />);
    expect(screen.queryByTitle('Save list')).not.toBeInTheDocument();
  });

  it('calls onSave when save button is clicked', () => {
    const onSave = vi.fn();
    render(<ChordListBar {...defaultProps} isDirty={true} onSave={onSave} />);

    fireEvent.click(screen.getByTitle('Save list'));
    expect(onSave).toHaveBeenCalledOnce();
  });

  it('calls onChordClick when a chord tag name is clicked', () => {
    const onChordClick = vi.fn();
    render(<ChordListBar {...defaultProps} onChordClick={onChordClick} />);

    fireEvent.click(screen.getByText('Am'));
    expect(onChordClick).toHaveBeenCalledWith(defaultProps.activeList.chords[1]);
  });

  it('shows rename input when rename button is clicked', () => {
    render(<ChordListBar {...defaultProps} />);

    // Click the rename button (pencil emoji)
    fireEvent.click(screen.getByTitle('Rename list'));
    expect(screen.getByDisplayValue('My Progression')).toBeInTheDocument();
  });

  it('calls onRename when name is submitted', () => {
    const onRename = vi.fn();
    render(<ChordListBar {...defaultProps} onRename={onRename} />);

    fireEvent.click(screen.getByTitle('Rename list'));
    const input = screen.getByDisplayValue('My Progression');
    fireEvent.change(input, { target: { value: 'New Name' } });
    fireEvent.keyDown(input, { key: 'Enter' });

    expect(onRename).toHaveBeenCalledWith('New Name');
  });

  it('shows empty list hint when no chords', () => {
    render(<ChordListBar {...defaultProps} activeList={makeList({ chords: [] })} />);
    expect(screen.getByText(/Add to List/)).toBeInTheDocument();
  });

  it('chord tags are draggable', () => {
    render(<ChordListBar {...defaultProps} />);
    // Find chord tag elements — they contain the chord name buttons
    const chordTag = screen.getByText('C').closest('[draggable]');
    expect(chordTag).not.toBeNull();
    expect(chordTag?.getAttribute('draggable')).toBe('true');
  });
});
