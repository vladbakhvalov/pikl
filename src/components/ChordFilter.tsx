import type { ChordCategory } from '../types';
import '../styles/ChordFilter.css';

const categories: ChordCategory[] = ['Show all', 'Major', 'Minor', 'Dominant', 'Diminished', 'Augmented', 'Altered', 'Misc'];

interface ChordFilterProps {
  selectedCategory: ChordCategory;
  onSelectCategory: (category: ChordCategory) => void;
}

export function ChordFilter({ selectedCategory, onSelectCategory }: ChordFilterProps) {
  return (
    <div className="chord-filter">
      <label>Filter by Category:</label>
      <div className="filter-buttons">
        {categories.map(category => (
          <button
            key={category}
            className={`filter-button ${selectedCategory === category ? 'active' : ''}`}
            onClick={() => onSelectCategory(category)}
          >
            {category}
          </button>
        ))}
      </div>
    </div>
  );
}
