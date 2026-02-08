import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { NoteSelector } from '../features/chords/NoteSelector';

describe('NoteSelector', () => {
  it('renders a label', () => {
    render(<NoteSelector selectedNote={null} onSelectNote={vi.fn()} />);
    expect(screen.getByText('Select Note:')).toBeInTheDocument();
  });

  it('renders all 17 note buttons', () => {
    render(<NoteSelector selectedNote={null} onSelectNote={vi.fn()} />);
    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(17);
  });

  it('renders specific note names', () => {
    render(<NoteSelector selectedNote={null} onSelectNote={vi.fn()} />);
    expect(screen.getByText('C')).toBeInTheDocument();
    expect(screen.getByText('F#')).toBeInTheDocument();
    expect(screen.getByText('Bb')).toBeInTheDocument();
  });

  it('marks the selected note button as active', () => {
    render(<NoteSelector selectedNote="E" onSelectNote={vi.fn()} />);
    const eButton = screen.getByText('E');
    expect(eButton.className).toContain('active');
  });

  it('does not mark non-selected notes as active', () => {
    render(<NoteSelector selectedNote="E" onSelectNote={vi.fn()} />);
    const cButton = screen.getByText('C');
    expect(cButton.className).not.toContain('active');
  });

  it('calls onSelectNote with the clicked note', () => {
    const onSelectNote = vi.fn();
    render(<NoteSelector selectedNote={null} onSelectNote={onSelectNote} />);

    fireEvent.click(screen.getByText('G'));
    expect(onSelectNote).toHaveBeenCalledWith('G');
  });

  it('calls onSelectNote with sharp note', () => {
    const onSelectNote = vi.fn();
    render(<NoteSelector selectedNote={null} onSelectNote={onSelectNote} />);

    fireEvent.click(screen.getByText('C#'));
    expect(onSelectNote).toHaveBeenCalledWith('C#');
  });

  it('calls onSelectNote with flat note', () => {
    const onSelectNote = vi.fn();
    render(<NoteSelector selectedNote={null} onSelectNote={onSelectNote} />);

    fireEvent.click(screen.getByText('Db'));
    expect(onSelectNote).toHaveBeenCalledWith('Db');
  });
});
