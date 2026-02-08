import { memo } from 'react';
import type { FilterCategory } from './types';
import { CHORD_CATEGORIES } from './types';
import './ChordFilter.css';

const categories: FilterCategory[] = ['Show all', ...CHORD_CATEGORIES];

interface ChordFilterProps {
  selectedCategory: FilterCategory;
  onSelectCategory: (category: FilterCategory) => void;
}

export const ChordFilter = memo(function ChordFilter({ selectedCategory, onSelectCategory }: ChordFilterProps) {
  return (
    <div className="chord-filter">
      <label>Filter by Category:</label>
      <div className="filter-buttons" role="group" aria-label="Category filter">
        {categories.map(category => (
          <button
            key={category}
            className={`filter-button ${selectedCategory === category ? 'active' : ''}`}
            onClick={() => onSelectCategory(category)}
            aria-pressed={selectedCategory === category}
          >
            {category}
          </button>
        ))}
      </div>
    </div>
  );
});
