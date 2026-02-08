import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import App from '../App';

/** Helper — cast closest() result to HTMLElement for within() */
function closestEl(element: HTMLElement, selector: string): HTMLElement {
  return element.closest(selector) as HTMLElement;
}

/** Select a note in the NoteSelector */
function selectNote(noteName: string) {
  const label = screen.getByText('Select Note:');
  const container = closestEl(label, '.note-selector');
  fireEvent.click(within(container).getByText(noteName));
}

/** Select a chord by index from the chord list */
function selectChordByIndex(index: number) {
  const label = screen.getByText('Available Chords:');
  const container = closestEl(label, '.chord-list-container');
  const buttons = within(container).getAllByRole('button');
  fireEvent.click(buttons[index]);
}

/** Get all chord buttons from the chord list */
function getChordButtons() {
  const label = screen.getByText('Available Chords:');
  const container = closestEl(label, '.chord-list-container');
  return within(container).getAllByRole('button');
}

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('renders the app header', () => {
    render(<App />);
    expect(screen.getByText(/Piano Chord Learner/)).toBeInTheDocument();
  });

  it('renders the note selector', () => {
    render(<App />);
    expect(screen.getByText('Select Note:')).toBeInTheDocument();
  });

  it('does not show chord filter initially', () => {
    render(<App />);
    expect(screen.queryByText('Filter by Category:')).not.toBeInTheDocument();
  });

  it('shows chord filter after selecting a note', () => {
    render(<App />);
    selectNote('C');
    expect(screen.getByText('Filter by Category:')).toBeInTheDocument();
  });

  it('shows chord list after selecting a note', () => {
    render(<App />);
    selectNote('C');
    expect(screen.getByText('Available Chords:')).toBeInTheDocument();
  });

  it('shows piano with no highlights initially', () => {
    render(<App />);
    const buttons = screen.getAllByRole('button');
    const highlighted = buttons.filter(b => b.className.includes('highlighted'));
    expect(highlighted).toHaveLength(0);
  });

  it('highlights piano keys when a chord is selected', () => {
    render(<App />);
    selectNote('C');
    selectChordByIndex(0);

    const allButtons = screen.getAllByRole('button');
    const highlighted = allButtons.filter(b => b.className.includes('highlighted'));
    expect(highlighted.length).toBeGreaterThan(0);
  });

  it('shows PlayChordButton when a chord is selected', () => {
    render(<App />);
    selectNote('C');
    selectChordByIndex(0);
    expect(screen.getByText(/Play Chord/)).toBeInTheDocument();
  });

  it('displays chord notes in the PlayChordButton', () => {
    render(<App />);
    selectNote('C');
    selectChordByIndex(0);
    expect(screen.getByText(/C - E - G/)).toBeInTheDocument();
  });

  it('filters chords by category', () => {
    render(<App />);
    selectNote('C');

    // Click Minor filter
    fireEvent.click(screen.getByText('Minor'));

    const chordButtons = getChordButtons();
    const chordNames = chordButtons.map(b => b.textContent);
    expect(chordNames.every(n => n?.includes('m'))).toBe(true);
  });

  it('resets chord selection when note changes', () => {
    render(<App />);
    selectNote('C');
    selectChordByIndex(0);
    expect(screen.getByText(/Play Chord/)).toBeInTheDocument();

    selectNote('D');
    expect(screen.queryByText(/Play Chord/)).not.toBeInTheDocument();
  });

  it('renders Saved Lists section', async () => {
    render(<App />);
    expect(await screen.findByText(/Saved Lists/)).toBeInTheDocument();
  });

  it('shows "No saved lists yet" initially', async () => {
    render(<App />);
    expect(await screen.findByText(/No saved lists yet/)).toBeInTheDocument();
  });

  it('does not show ChordListBar when no active list', () => {
    render(<App />);
    expect(screen.queryByText('💾 Save')).not.toBeInTheDocument();
  });

  describe('chord list workflow', () => {
    it('can create a new list via the add-to-list button', async () => {
      render(<App />);
      selectNote('C');
      selectChordByIndex(0);

      // Click "Add to List"
      fireEvent.click(screen.getByText(/Add to List/));

      // Should show list name input
      expect(screen.getByPlaceholderText('List name...')).toBeInTheDocument();

      // Enter name and create
      const input = screen.getByPlaceholderText('List name...');
      fireEvent.change(input, { target: { value: 'My Chords' } });
      fireEvent.click(screen.getByText('Create'));

      // ChordListBar should appear with the list name
      expect(await screen.findByText('My Chords')).toBeInTheDocument();
    });
  });
});
