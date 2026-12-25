import { describe, it, expect, beforeEach } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import { CartItem } from './CartItem';
import { renderWithProviders } from '../../../test/renderWithProviders';
import type { ICartDetailsItem } from '../../../shared/types/cart.types';
import { saveCart } from '../../../store/cart/cartStorage';

const item: ICartDetailsItem = {
  product: {
    id: 1,
    title: 'Backpack',
    price: 50,
    image: 'backpack.png',
  },
  quantity: 2,
};

describe('CartItem', () => {
  beforeEach(() => {
    localStorage.clear();
    saveCart([{ productId: 1, quantity: 2 }]);
  });

  it('increases product quantity', () => {
    const { store } = renderWithProviders(<CartItem item={item} />);

    fireEvent.click(
      screen.getByRole('button', {
        name: /increase quantity of backpack/i,
      }),
    );

    expect(store.getState().cartReducer.items).toEqual([{ productId: 1, quantity: 3 }]);
  });
  it('decreases product quantity', () => {
    const { store } = renderWithProviders(<CartItem item={item} />);

    fireEvent.click(
      screen.getByRole('button', {
        name: /decrease quantity of backpack/i,
      }),
    );

    expect(store.getState().cartReducer.items).toEqual([{ productId: 1, quantity: 1 }]);
  });
  it('removes a product from the cart', () => {
    const { store } = renderWithProviders(<CartItem item={item} />);

    fireEvent.click(
      screen.getByRole('button', {
        name: /remove backpack/i,
      }),
    );

    expect(store.getState().cartReducer.items).toEqual([]);
  });
  it('disables decreasing when quantity is one', () => {
    saveCart([{ productId: 1, quantity: 1 }]);

    renderWithProviders(<CartItem item={{ ...item, quantity: 1 }} />);

    expect(
      screen.getByRole('button', {
        name: /decrease quantity of backpack/i,
      }),
    ).toBeDisabled();
  });
});
