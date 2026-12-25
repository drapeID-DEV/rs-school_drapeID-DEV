import { describe, it, expect, beforeEach, vi } from 'vitest';
import { screen, fireEvent, act } from '@testing-library/react';
import { CartButton } from './CartButton';
import { renderWithProviders } from '../../test/renderWithProviders';
import { addItem } from '../../store/cart/cartSlice';

describe('CartButton', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('displays zero for an empty cart', () => {
    renderWithProviders(<CartButton onClick={vi.fn()} />);

    expect(screen.getByRole('button', { name: /cart 0/i })).toBeInTheDocument();
  });
  it('updates the counter when cart quantity changes', () => {
    const { store } = renderWithProviders(<CartButton onClick={vi.fn()} />);

    act(() => {
      store.dispatch(addItem(1));
      store.dispatch(addItem(1));
    });

    expect(screen.getByRole('button', { name: /cart 2/i })).toBeInTheDocument();
  });
  it('calls the provided callback when clicked', () => {
    const handleClick = vi.fn();

    renderWithProviders(<CartButton onClick={handleClick} />);

    fireEvent.click(screen.getByRole('button', { name: /cart/i }));

    expect(handleClick).toHaveBeenCalledTimes(1);
  });
});
