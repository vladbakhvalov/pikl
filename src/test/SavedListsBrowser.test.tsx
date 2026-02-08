import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { SavedListsBrowser } from '../features/chord-lists/SavedListsBrowser';
import type { ChordListData } from '../features/chord-lists/types';

const makeLists = (): ChordListData[] => [
  {
    id: 'list-1',
    name: 'Jazz Standards',
    chords: [
      { id: 'e1', rootNote: 'C', chordName: 'Cmaj7', displayName: 'Cmaj7' },
      { id: 'e2', rootNote: 'A', chordName: 'Cm7', displayName: 'Am7' },
    ],
    createdAt: 1000,
    updatedAt: 2000,
  },
  {
    id: 'list-2',
    name: 'Pop Progression',
    chords: [
      { id: 'e3', rootNote: 'C', chordName: 'C', displayName: 'C' },
      { id: 'e4', rootNote: 'G', chordName: 'C', displayName: 'G' },
      { id: 'e5', rootNote: 'A', chordName: 'Cm', displayName: 'Am' },
      { id: 'e6', rootNote: 'F', chordName: 'C', displayName: 'F' },
    ],
    createdAt: 1500,
    updatedAt: 2500,
  },
];

describe('SavedListsBrowser', () => {
  const defaultProps = {
    lists: makeLists(),
    activeListId: undefined as string | undefined,
    onOpen: vi.fn(),
    onDelete: vi.fn(),
    onExportOne: vi.fn(),
    onExportAll: vi.fn(),
    onImport: vi.fn(),
  };

  it('renders the section header', () => {
    render(<SavedListsBrowser {...defaultProps} />);
    expect(screen.getByText(/Saved Lists/)).toBeInTheDocument();
  });

  it('renders list cards for each saved list', () => {
    render(<SavedListsBrowser {...defaultProps} />);
    expect(screen.getByText('Jazz Standards')).toBeInTheDocument();
    expect(screen.getByText('Pop Progression')).toBeInTheDocument();
  });

  it('shows chord count on each card', () => {
    render(<SavedListsBrowser {...defaultProps} />);
    expect(screen.getByText('2 chords')).toBeInTheDocument();
    expect(screen.getByText('4 chords')).toBeInTheDocument();
  });

  it('shows chord preview tags', () => {
    render(<SavedListsBrowser {...defaultProps} />);
    expect(screen.getByText('Cmaj7')).toBeInTheDocument();
    expect(screen.getByText('Am7')).toBeInTheDocument();
  });

  it('calls onOpen when list name is clicked', () => {
    const onOpen = vi.fn();
    render(<SavedListsBrowser {...defaultProps} onOpen={onOpen} />);

    fireEvent.click(screen.getByText('Jazz Standards'));
    expect(onOpen).toHaveBeenCalledWith('list-1');
  });

  it('shows "No saved lists yet" when empty', () => {
    render(<SavedListsBrowser {...defaultProps} lists={[]} />);
    expect(screen.getByText(/No saved lists yet/)).toBeInTheDocument();
  });

  it('shows Export All button when lists exist', () => {
    render(<SavedListsBrowser {...defaultProps} />);
    expect(screen.getByText(/Export All/)).toBeInTheDocument();
  });

  it('hides Export All button when no lists', () => {
    render(<SavedListsBrowser {...defaultProps} lists={[]} />);
    expect(screen.queryByText(/Export All/)).not.toBeInTheDocument();
  });

  it('calls onExportAll when Export All is clicked', () => {
    const onExportAll = vi.fn();
    render(<SavedListsBrowser {...defaultProps} onExportAll={onExportAll} />);

    fireEvent.click(screen.getByText(/Export All/));
    expect(onExportAll).toHaveBeenCalledOnce();
  });

  it('shows Import button', () => {
    render(<SavedListsBrowser {...defaultProps} />);
    expect(screen.getByText(/Import/)).toBeInTheDocument();
  });

  it('marks the active list card', () => {
    render(<SavedListsBrowser {...defaultProps} activeListId="list-1" />);
    // The active card should have 'active' class
    const card = screen.getByText('Jazz Standards').closest('.list-card');
    expect(card?.className).toContain('active');
  });

  it('does not mark non-active list cards', () => {
    render(<SavedListsBrowser {...defaultProps} activeListId="list-1" />);
    const card = screen.getByText('Pop Progression').closest('.list-card');
    expect(card?.className).not.toContain('active');
  });

  it('shows export button on each card', () => {
    render(<SavedListsBrowser {...defaultProps} />);
    // Each card has an export button with 📤
    const exportButtons = screen.getAllByTitle('Export');
    expect(exportButtons).toHaveLength(2);
  });

  it('calls onExportOne when card export button is clicked', () => {
    const onExportOne = vi.fn();
    render(<SavedListsBrowser {...defaultProps} onExportOne={onExportOne} />);

    const exportButtons = screen.getAllByTitle('Export');
    fireEvent.click(exportButtons[0]);
    expect(onExportOne).toHaveBeenCalledWith('list-1');
  });

  it('shows delete confirmation when delete button is clicked', () => {
    render(<SavedListsBrowser {...defaultProps} />);

    const deleteButtons = screen.getAllByTitle('Delete list');
    fireEvent.click(deleteButtons[0]);
    expect(screen.getByText(/Delete "Jazz Standards" permanently/)).toBeInTheDocument();
  });
});
