import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Piano } from '../features/piano/Piano';

describe('Piano', () => {
  it('renders two octaves of keys', () => {
    render(<Piano />);
    // 7 white keys per octave × 2 = 14
    // 5 black keys per octave × 2 = 10
    // Total: 24 buttons
    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(24);
  });

  it('renders white key note labels', () => {
    render(<Piano />);
    // There should be two of each natural note (one per octave)
    const cKeys = screen.getAllByText('C');
    expect(cKeys).toHaveLength(2);
    const dKeys = screen.getAllByText('D');
    expect(dKeys).toHaveLength(2);
  });

  it('highlights notes when highlightedNotes provided', () => {
    const highlighted = [
      { note: 'C' as const, octave: 3 },
      { note: 'E' as const, octave: 3 },
      { note: 'G' as const, octave: 3 },
    ];
    render(<Piano highlightedNotes={highlighted} />);

    // Check via title attributes
    const c3 = screen.getByTitle('C3');
    expect(c3.className).toContain('highlighted');

    const e3 = screen.getByTitle('E3');
    expect(e3.className).toContain('highlighted');

    const g3 = screen.getByTitle('G3');
    expect(g3.className).toContain('highlighted');
  });

  it('does not highlight notes in wrong octave', () => {
    const highlighted = [
      { note: 'C' as const, octave: 3 },
    ];
    render(<Piano highlightedNotes={highlighted} />);

    const c3 = screen.getByTitle('C3');
    expect(c3.className).toContain('highlighted');

    const c4 = screen.getByTitle('C4');
    expect(c4.className).not.toContain('highlighted');
  });

  it('highlights enharmonic equivalents correctly', () => {
    // If Db is highlighted, the C# key should light up (same semitone)
    const highlighted = [
      { note: 'Db' as const, octave: 3 },
    ];
    render(<Piano highlightedNotes={highlighted} />);

    const cSharp3 = screen.getByTitle('C#3');
    expect(cSharp3.className).toContain('highlighted');
  });

  it('plays a note when a key is clicked', () => {
    render(<Piano />);
    const c3 = screen.getByTitle('C3');

    // Should not throw
    fireEvent.click(c3);
  });

  it('calls onKeyClick callback when a key is clicked', () => {
    const onKeyClick = vi.fn();
    render(<Piano onKeyClick={onKeyClick} />);

    fireEvent.click(screen.getByTitle('E4'));
    expect(onKeyClick).toHaveBeenCalledWith('E', 4);
  });

  it('renders with no highlighted notes by default', () => {
    render(<Piano />);
    const allButtons = screen.getAllByRole('button');
    const highlightedButtons = allButtons.filter(b => b.className.includes('highlighted'));
    expect(highlightedButtons).toHaveLength(0);
  });
});
