import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ChordFilter } from '../features/chords/ChordFilter';

describe('ChordFilter', () => {
  it('renders a label', () => {
    render(<ChordFilter selectedCategory="Show all" onSelectCategory={vi.fn()} />);
    expect(screen.getByText('Filter by Category:')).toBeInTheDocument();
  });

  it('renders all 8 category buttons', () => {
    render(<ChordFilter selectedCategory="Show all" onSelectCategory={vi.fn()} />);
    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(8);
  });

  it('renders expected category names', () => {
    render(<ChordFilter selectedCategory="Show all" onSelectCategory={vi.fn()} />);
    expect(screen.getByText('Show all')).toBeInTheDocument();
    expect(screen.getByText('Major')).toBeInTheDocument();
    expect(screen.getByText('Minor')).toBeInTheDocument();
    expect(screen.getByText('Dominant')).toBeInTheDocument();
    expect(screen.getByText('Diminished')).toBeInTheDocument();
    expect(screen.getByText('Augmented')).toBeInTheDocument();
    expect(screen.getByText('Altered')).toBeInTheDocument();
    expect(screen.getByText('Misc')).toBeInTheDocument();
  });

  it('marks the selected category as active', () => {
    render(<ChordFilter selectedCategory="Minor" onSelectCategory={vi.fn()} />);
    expect(screen.getByText('Minor').className).toContain('active');
    expect(screen.getByText('Major').className).not.toContain('active');
  });

  it('calls onSelectCategory when a button is clicked', () => {
    const onSelectCategory = vi.fn();
    render(<ChordFilter selectedCategory="Show all" onSelectCategory={onSelectCategory} />);

    fireEvent.click(screen.getByText('Dominant'));
    expect(onSelectCategory).toHaveBeenCalledWith('Dominant');
  });
});
