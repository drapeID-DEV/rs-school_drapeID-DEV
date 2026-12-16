import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SearchBar } from './SearchBar';

const handleSearch = vi.fn();

describe('SearchBar', () => {
  beforeEach(() => {
    handleSearch.mockReset();
  });

  it('renders the search input, units selector and search button', () => {
    render(<SearchBar handleSearch={handleSearch} />);

    expect(screen.getByRole('textbox', { name: 'Search field' })).toBeInTheDocument();

    expect(screen.getByRole('combobox', { name: 'Units' })).toBeInTheDocument();

    expect(screen.getByRole('button', { name: 'Input something' })).toBeDisabled();
  });

  it('selects metric units by default', () => {
    render(<SearchBar handleSearch={handleSearch} />);

    expect(screen.getByRole('combobox')).toHaveValue('metric');
  });

  it('allows the user to enter a city name', async () => {
    const user = userEvent.setup();

    render(<SearchBar handleSearch={handleSearch} />);

    const input = screen.getByRole('textbox');

    await user.type(input, 'Berlin');

    expect(input).toHaveValue('Berlin');
  });

  it('allows the user to select imperial units', async () => {
    const user = userEvent.setup();

    render(<SearchBar handleSearch={handleSearch} />);

    const selector = screen.getByRole('combobox');

    await user.selectOptions(selector, 'imperial');

    expect(selector).toHaveValue('imperial');
  });

  it('submits a search with metric units', async () => {
    const user = userEvent.setup();

    render(<SearchBar handleSearch={handleSearch} />);

    await user.type(screen.getByRole('textbox'), 'Berlin');

    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(handleSearch).toHaveBeenCalledExactlyOnceWith('Berlin', 'metric');
  });

  it('submits a search with imperial units', async () => {
    const user = userEvent.setup();

    render(<SearchBar handleSearch={handleSearch} />);

    await user.type(screen.getByRole('textbox'), 'London');
    await user.selectOptions(screen.getByRole('combobox'), 'imperial');

    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(handleSearch).toHaveBeenCalledExactlyOnceWith('London', 'imperial');
  });

  it('does not submit an empty search', async () => {
    const user = userEvent.setup();

    render(<SearchBar handleSearch={handleSearch} />);

    const button = screen.getByRole('button', {
      name: 'Input something',
    });

    expect(button).toBeDisabled();

    await user.click(button);

    expect(handleSearch).not.toHaveBeenCalled();
  });

  it('does not submit a whitespace-only search', async () => {
    const user = userEvent.setup();

    render(<SearchBar handleSearch={handleSearch} />);

    await user.type(screen.getByRole('textbox', { name: 'Search field' }), '   ');

    const button = screen.getByRole('button', {
      name: 'Input something',
    });

    expect(button).toBeDisabled();

    await user.click(button);

    expect(handleSearch).not.toHaveBeenCalled();
  });

  it('trims the city name before submitting', async () => {
    const user = userEvent.setup();

    render(<SearchBar handleSearch={handleSearch} />);

    await user.type(screen.getByRole('textbox'), '  Berlin  ');

    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(handleSearch).toHaveBeenCalledExactlyOnceWith('Berlin', 'metric');
  });

  it('submits the search when Enter is pressed', async () => {
    const user = userEvent.setup();

    render(<SearchBar handleSearch={handleSearch} />);

    await user.type(screen.getByRole('textbox'), 'Berlin{Enter}');

    expect(handleSearch).toHaveBeenCalledExactlyOnceWith('Berlin', 'metric');
  });

  it('updates the search button when the input changes', async () => {
    const user = userEvent.setup();

    render(<SearchBar handleSearch={handleSearch} />);

    const input = screen.getByRole('textbox', {
      name: 'Search field',
    });

    expect(screen.getByRole('button', { name: 'Input something' })).toBeDisabled();

    await user.type(input, 'Berlin');

    expect(screen.getByRole('button', { name: 'Search' })).toBeEnabled();

    await user.clear(input);

    expect(screen.getByRole('button', { name: 'Input something' })).toBeDisabled();
  });
});
