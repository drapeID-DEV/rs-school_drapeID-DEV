import { describe, it, expect, beforeEach, vi } from 'vitest';
import { screen, fireEvent, act } from '@testing-library/react';
import { CartFlyout } from './CartFlyout';
import { renderWithProviders } from '../../../test/renderWithProviders';
import { saveCart } from '../../../store/cart/cartStorage';
import { fetchProducts } from '../../../store/products/productsThunks';

describe('CartFlyout', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('does not render when closed', () => {
    renderWithProviders(<CartFlyout isOpen={false} onClose={vi.fn()} />);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
  it('displays an empty cart message', () => {
    renderWithProviders(<CartFlyout isOpen={true} onClose={vi.fn()} />);

    expect(screen.getByText('Your cart is empty')).toBeInTheDocument();
  });
  it('displays loading state when products are unavailable yet', () => {
    saveCart([{ productId: 1, quantity: 2 }]);

    renderWithProviders(<CartFlyout isOpen={true} onClose={vi.fn()} />);

    expect(screen.getByText('Loading product information...')).toBeInTheDocument();

    expect(screen.queryByText('Your cart is empty')).not.toBeInTheDocument();
  });
  it('displays an error without removing saved cart items', () => {
    const items = [{ productId: 1, quantity: 2 }];

    saveCart(items);

    const { store } = renderWithProviders(<CartFlyout isOpen={true} onClose={vi.fn()} />);

    act(() => {
      store.dispatch(
        fetchProducts.rejected(new Error('Unable to load products'), 'request-id', undefined),
      );
    });

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.queryByText('Your cart is empty')).not.toBeInTheDocument();
    expect(store.getState().cartReducer.items).toEqual(items);
    expect(screen.queryByText('Total')).not.toBeInTheDocument();
  });
  it('calls onClose when the close button is clicked', () => {
    const onClose = vi.fn();

    renderWithProviders(<CartFlyout isOpen={true} onClose={onClose} />);

    fireEvent.click(screen.getByRole('button', { name: /^close cart$/i }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
