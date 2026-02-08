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

// ---- Item 1: No inline styles on confirm-add button ----

describe('PlayChordButton: no inline styles', () => {
  it('confirm-add "Add" button has no inline style attribute', () => {
    render(
      <PlayChordButton
        selectedChord={mockChord}
        hasActiveList={true}
        isListSaved={true}
        onAddToList={vi.fn()}
        onCreateListAndAdd={vi.fn()}
      />
    );

    // Click "+ Add to List" to trigger the confirm popover
    fireEvent.click(screen.getByText(/Add to List/));
    const addBtn = screen.getByText('Add');
    // The button should use a CSS class, not an inline style
    expect(addBtn.getAttribute('style')).toBeNull();
  });
});

// ---- Item 2: AudioEngine has no `any` cast ----

describe('AudioEngine: no webkitAudioContext fallback', () => {
  it('AudioEngine source does not contain webkitAudioContext', async () => {
    // Read the actual module source — if webkitAudioContext is referenced,
    // the `any` cast is still present
    const source = await import('../features/audio/AudioEngine?raw') as { default: string };
    expect(source.default).not.toContain('webkitAudioContext');
    expect(source.default).not.toContain('as any');
  });
});

// ---- Item 5: shared/hooks barrel export ----

describe('shared/hooks barrel export', () => {
  it('useClickOutside is exported from shared/hooks barrel', async () => {
    const hooks = await import('../shared/hooks');
    expect(hooks.useClickOutside).toBeDefined();
    expect(typeof hooks.useClickOutside).toBe('function');
  });
});
