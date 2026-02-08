import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Piano } from '../features/piano/Piano';
import { ChordListBar } from '../features/chord-lists/ChordListBar';
import { Popover, ConfirmPopover } from '../shared/components/Popover';
import { NoteSelector } from '../features/chords/NoteSelector';
import { ChordFilter } from '../features/chords/ChordFilter';
import { ChordList } from '../features/chords/ChordList';
import type { ChordListData } from '../features/chord-lists/types';
import type { Chord } from '../features/chords/types';

// ---- Piano a11y ----

describe('Piano accessibility', () => {
  it('black keys have aria-label with note and octave', () => {
    render(<Piano />);
    // C#3, D#3, F#3, G#3, A#3 — all black keys should have aria-labels
    expect(screen.getByLabelText('C#3')).toBeInTheDocument();
    expect(screen.getByLabelText('D#3')).toBeInTheDocument();
    expect(screen.getByLabelText('F#3')).toBeInTheDocument();
    expect(screen.getByLabelText('G#3')).toBeInTheDocument();
    expect(screen.getByLabelText('A#3')).toBeInTheDocument();
    // Second octave
    expect(screen.getByLabelText('C#4')).toBeInTheDocument();
  });

  it('white keys have aria-label with note and octave', () => {
    render(<Piano />);
    expect(screen.getByLabelText('C3')).toBeInTheDocument();
    expect(screen.getByLabelText('D3')).toBeInTheDocument();
    expect(screen.getByLabelText('E4')).toBeInTheDocument();
    expect(screen.getByLabelText('B4')).toBeInTheDocument();
  });
});

// ---- ChordListBar keyboard reorder ----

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

describe('ChordListBar keyboard reorder', () => {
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

  it('moves a chord earlier in the list with ArrowLeft', () => {
    const onReorder = vi.fn();
    render(<ChordListBar {...defaultProps} onReorder={onReorder} />);

    // Focus the second chord tag button ("Am")
    const amButton = screen.getByText('Am');
    const chordTag = amButton.closest('.chord-tag') as HTMLElement;
    fireEvent.keyDown(chordTag, { key: 'ArrowLeft' });

    // Should move index 1 to index 0
    expect(onReorder).toHaveBeenCalledWith(1, 0);
  });

  it('moves a chord later in the list with ArrowRight', () => {
    const onReorder = vi.fn();
    render(<ChordListBar {...defaultProps} onReorder={onReorder} />);

    const amButton = screen.getByText('Am');
    const chordTag = amButton.closest('.chord-tag') as HTMLElement;
    fireEvent.keyDown(chordTag, { key: 'ArrowRight' });

    // Should move index 1 to index 2
    expect(onReorder).toHaveBeenCalledWith(1, 2);
  });

  it('does not move the first chord further left', () => {
    const onReorder = vi.fn();
    render(<ChordListBar {...defaultProps} onReorder={onReorder} />);

    const cButton = screen.getByText('C');
    const chordTag = cButton.closest('.chord-tag') as HTMLElement;
    fireEvent.keyDown(chordTag, { key: 'ArrowLeft' });

    expect(onReorder).not.toHaveBeenCalled();
  });

  it('does not move the last chord further right', () => {
    const onReorder = vi.fn();
    render(<ChordListBar {...defaultProps} onReorder={onReorder} />);

    const g7Button = screen.getByText('G7');
    const chordTag = g7Button.closest('.chord-tag') as HTMLElement;
    fireEvent.keyDown(chordTag, { key: 'ArrowRight' });

    expect(onReorder).not.toHaveBeenCalled();
  });

  it('chord tags have tabIndex for keyboard navigation', () => {
    render(<ChordListBar {...defaultProps} />);
    const cButton = screen.getByText('C');
    const chordTag = cButton.closest('.chord-tag') as HTMLElement;
    expect(chordTag.tabIndex).toBe(0);
  });

  it('chord tags have role="listitem"', () => {
    render(<ChordListBar {...defaultProps} />);
    const listitems = screen.getAllByRole('listitem');
    expect(listitems.length).toBe(4);
  });

  it('chord tags container has role="list"', () => {
    render(<ChordListBar {...defaultProps} />);
    const list = screen.getByRole('list');
    expect(list).toBeInTheDocument();
  });
});

// ---- Popover ARIA ----

describe('Popover accessibility', () => {
  it('open popover content has role="dialog"', () => {
    render(
      <Popover trigger={<button>Open</button>}>
        <div>Content</div>
      </Popover>
    );
    fireEvent.click(screen.getByText('Open'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('open popover has aria-modal="true"', () => {
    render(
      <Popover trigger={<button>Open</button>}>
        <div>Content</div>
      </Popover>
    );
    fireEvent.click(screen.getByText('Open'));
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
  });

  it('closes when Escape key is pressed', async () => {
    const user = userEvent.setup();
    render(
      <Popover trigger={<button>Open</button>}>
        <div>Popover Content</div>
      </Popover>
    );

    await user.click(screen.getByText('Open'));
    expect(screen.getByText('Popover Content')).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.queryByText('Popover Content')).not.toBeInTheDocument();
  });

  it('trigger is keyboard-accessible (button inside trigger works)', async () => {
    const user = userEvent.setup();
    render(
      <Popover trigger={<button>Open</button>}>
        <div>Dialog Content</div>
      </Popover>
    );

    // Focus the trigger button and press Enter
    const triggerBtn = screen.getByText('Open');
    triggerBtn.focus();
    await user.keyboard('{Enter}');
    expect(screen.getByText('Dialog Content')).toBeInTheDocument();
  });

  it('ConfirmPopover dialog has role="dialog"', () => {
    render(
      <ConfirmPopover
        trigger={<button>Delete</button>}
        message="Sure?"
        onConfirm={vi.fn()}
      />
    );
    fireEvent.click(screen.getByText('Delete'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });
});

// ---- NoteSelector a11y ----

describe('NoteSelector accessibility', () => {
  it('button group has role="group"', () => {
    render(<NoteSelector selectedNote={null} onSelectNote={vi.fn()} />);
    const group = screen.getByRole('group');
    expect(group).toBeInTheDocument();
  });

  it('active note button has aria-pressed="true"', () => {
    render(<NoteSelector selectedNote="C" onSelectNote={vi.fn()} />);
    const cButton = screen.getByRole('button', { name: 'C' });
    expect(cButton).toHaveAttribute('aria-pressed', 'true');
  });

  it('inactive note button has aria-pressed="false"', () => {
    render(<NoteSelector selectedNote="C" onSelectNote={vi.fn()} />);
    const dButton = screen.getByRole('button', { name: 'D' });
    expect(dButton).toHaveAttribute('aria-pressed', 'false');
  });
});

// ---- ChordFilter a11y ----

describe('ChordFilter accessibility', () => {
  it('filter button group has role="group"', () => {
    render(<ChordFilter selectedCategory="Show all" onSelectCategory={vi.fn()} />);
    const group = screen.getByRole('group');
    expect(group).toBeInTheDocument();
  });

  it('active filter button has aria-pressed="true"', () => {
    render(<ChordFilter selectedCategory="Major" onSelectCategory={vi.fn()} />);
    const majorButton = screen.getByRole('button', { name: 'Major' });
    expect(majorButton).toHaveAttribute('aria-pressed', 'true');
  });

  it('inactive filter button has aria-pressed="false"', () => {
    render(<ChordFilter selectedCategory="Major" onSelectCategory={vi.fn()} />);
    const minorButton = screen.getByRole('button', { name: 'Minor' });
    expect(minorButton).toHaveAttribute('aria-pressed', 'false');
  });
});

// ---- ChordList a11y ----

describe('ChordList accessibility', () => {
  const sampleChords: Array<Chord & { displayName?: string }> = [
    { name: 'Cmaj', intervals: [0, 4, 7], category: 'Major', displayName: 'C' },
    { name: 'Cm', intervals: [0, 3, 7], category: 'Minor', displayName: 'Cm' },
  ];

  it('chord button group has role="group"', () => {
    render(<ChordList chords={sampleChords} selectedChordName={null} onSelectChord={vi.fn()} />);
    const group = screen.getByRole('group');
    expect(group).toBeInTheDocument();
  });

  it('active chord button has aria-pressed="true"', () => {
    render(<ChordList chords={sampleChords} selectedChordName="C" onSelectChord={vi.fn()} />);
    const cButton = screen.getByRole('button', { name: 'C' });
    expect(cButton).toHaveAttribute('aria-pressed', 'true');
  });

  it('inactive chord button has aria-pressed="false"', () => {
    render(<ChordList chords={sampleChords} selectedChordName="C" onSelectChord={vi.fn()} />);
    const cmButton = screen.getByRole('button', { name: 'Cm' });
    expect(cmButton).toHaveAttribute('aria-pressed', 'false');
  });
});
