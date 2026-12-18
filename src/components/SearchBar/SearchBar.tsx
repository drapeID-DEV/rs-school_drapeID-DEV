import { useState, type ChangeEvent, type SubmitEventHandler } from 'react';
import './SearchBar.css';

interface SearchBarProps {
  search: string;
  onSearch: (value: string) => void;
}

export function SearchBar({ search, onSearch }: SearchBarProps) {
  const [inputValue, setInputValue] = useState(search);

  const handleInput = (e: ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
  };

  const handleSubmit: SubmitEventHandler<HTMLFormElement> = (e) => {
    e.preventDefault();
    onSearch(inputValue.trim());
  };

  return (
    <form className="search-bar" onSubmit={handleSubmit}>
      <input
        className="search-bar-input"
        type="search"
        placeholder="Search characters..."
        aria-label="Search characters"
        name="search"
        value={inputValue}
        onChange={handleInput}
      />
      <button className="search-bar-button" type="submit">
        Search
      </button>
    </form>
  );
}
