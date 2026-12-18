import { render, screen } from '@testing-library/react';
import { SearchBar } from './SearchBar';
import userEvent from '@testing-library/user-event';

describe('SearchBar', () => {
  it('Input contains the search prop', () => {
    render(<SearchBar search="test" onSearch={vi.fn()} />);

    const input = screen.getByRole('searchbox', {
      name: 'Search characters',
    });

    expect(input).toHaveValue('test');
  });

  it('Input displays the entered text', async () => {
    const user = userEvent.setup();

    render(<SearchBar search="" onSearch={vi.fn()} />);

    const input = screen.getByRole('searchbox', {
      name: 'Search characters',
    });

    await user.type(input, 'test');

    expect(input).toHaveValue('test');
  });

  it('typing doesn`t trigger search', async () => {
    const onSearch = vi.fn();
    const user = userEvent.setup();

    render(<SearchBar search="" onSearch={onSearch} />);

    const input = screen.getByRole('searchbox', {
      name: 'Search characters',
    });

    await user.type(input, 'test');

    expect(onSearch).not.toHaveBeenCalled();
  });

  it('callback receives the entered value by clicking btn', async () => {
    const onSearch = vi.fn();
    const user = userEvent.setup();

    render(<SearchBar search="" onSearch={onSearch} />);

    const input = screen.getByRole('searchbox', {
      name: 'Search characters',
    });

    const searchBtn = screen.getByRole('button', {
      name: 'Search',
    });

    await user.type(input, 'test');
    await user.click(searchBtn);

    expect(onSearch).toHaveBeenCalledOnce();
    expect(onSearch).toHaveBeenCalledWith('test');
  });

  it('callback receives the entered value by pressing enter', async () => {
    const onSearch = vi.fn();
    const user = userEvent.setup();

    render(<SearchBar search="" onSearch={onSearch} />);

    const input = screen.getByRole('searchbox', {
      name: 'Search characters',
    });

    await user.type(input, 'test');
    await user.keyboard('{Enter}');

    expect(onSearch).toHaveBeenCalledOnce();
    expect(onSearch).toHaveBeenCalledWith('test');
  });

  it('callback receives trimmed value', async () => {
    const onSearch = vi.fn();
    const user = userEvent.setup();

    render(<SearchBar search="" onSearch={onSearch} />);

    const input = screen.getByRole('searchbox', {
      name: 'Search characters',
    });

    await user.type(input, ' test ');
    await user.keyboard('{Enter}');

    expect(onSearch).toHaveBeenCalledOnce();
    expect(onSearch).toHaveBeenCalledWith('test');
  });

  it('spaces between words are preserved', async () => {
    const onSearch = vi.fn();
    const user = userEvent.setup();

    render(<SearchBar search="" onSearch={onSearch} />);

    const input = screen.getByRole('searchbox', {
      name: 'Search characters',
    });

    await user.type(input, 'Rick Morty');
    await user.keyboard('{Enter}');

    expect(onSearch).toHaveBeenCalledOnce();
    expect(onSearch).toHaveBeenCalledWith('Rick Morty');
  });
});
