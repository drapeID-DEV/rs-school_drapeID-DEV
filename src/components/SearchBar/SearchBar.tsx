import { useState, type ChangeEvent } from 'react';
import type { TUnit } from '../../shared/types/search.types';
import './SearchBar.css';

interface Props {
  handleSearch: (searchValue: string, units: TUnit) => void;
}

export function SearchBar({ handleSearch }: Props) {
  const [searchValue, setSearchValue] = useState<string>('');
  const [units, setUnits] = useState<TUnit>('metric');

  const handleInput = (e: ChangeEvent<HTMLInputElement>) => {
    setSearchValue(e.target.value);
  };

  const handleUnitsChange = (e: ChangeEvent<HTMLSelectElement>) => {
    const { value } = e.target;
    if (value === 'metric' || value === 'imperial') {
      setUnits(value);
    }
  };

  const trimmedSearch = searchValue.trim();

  return (
    <form
      className="search-bar"
      onSubmit={(e) => {
        e.preventDefault();
        handleSearch(trimmedSearch, units);
      }}
    >
      <input
        className="search-bar-input"
        value={searchValue}
        onChange={handleInput}
        type="text"
        placeholder="City name"
        aria-label="Search field"
      />
      <select
        className="search-bar-select"
        value={units}
        aria-label="Units"
        onChange={handleUnitsChange}
      >
        <option value="metric">Metric (°C)</option>
        <option value="imperial">Imperial (°F)</option>
      </select>
      <button className="search-bar-button" disabled={!trimmedSearch} type="submit">
        {trimmedSearch ? 'Search' : 'Input something'}
      </button>
    </form>
  );
}
