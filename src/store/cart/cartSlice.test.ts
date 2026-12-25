import { describe, it, expect } from 'vitest';
import cartReducer, { addItem, decreaseQuantity, removeItem } from './cartSlice';

describe('cartSlice', () => {
  it('adds a new product to the cart', () => {
    const initialState = { items: [] };

    const result = cartReducer(initialState, addItem(5));

    expect(result.items).toEqual([{ productId: 5, quantity: 1 }]);
  });
  it('adds existing product to the cart', () => {
    const initialState = { items: [{ productId: 5, quantity: 1 }] };

    const result = cartReducer(initialState, addItem(5));

    expect(result.items).toEqual([{ productId: 5, quantity: 2 }]);
  });
  it('adds a different product to the cart', () => {
    const initialState = {
      items: [{ productId: 5, quantity: 1 }],
    };

    const result = cartReducer(initialState, addItem(8));

    expect(result.items).toEqual([
      { productId: 5, quantity: 1 },
      { productId: 8, quantity: 1 },
    ]);
  });
  it('decreases quantity of product', () => {
    const initialState = { items: [{ productId: 5, quantity: 2 }] };

    const result = cartReducer(initialState, decreaseQuantity(5));

    expect(result.items).toEqual([{ productId: 5, quantity: 1 }]);
  });
  it('does not change the cart when decreasing a nonexistent product', () => {
    const initialState = {
      items: [{ productId: 5, quantity: 2 }],
    };

    const result = cartReducer(initialState, decreaseQuantity(8));

    expect(result).toEqual(initialState);
  });
  it('minimum quantity of one', () => {
    const initialState = { items: [{ productId: 5, quantity: 1 }] };

    const result = cartReducer(initialState, decreaseQuantity(5));

    expect(result.items).toEqual([{ productId: 5, quantity: 1 }]);
  });
  it('removes product from the cart', () => {
    const initialState = { items: [{ productId: 5, quantity: 1 }] };

    const result = cartReducer(initialState, removeItem(5));

    expect(result.items).toEqual([]);
  });
  it('preserves other items when removing a product', () => {
    const initialState = {
      items: [
        { productId: 5, quantity: 1 },
        { productId: 8, quantity: 1 },
      ],
    };

    const result = cartReducer(initialState, removeItem(5));

    expect(result.items).toEqual([{ productId: 8, quantity: 1 }]);
  });
  it('does not change the cart when removing a nonexistent product', () => {
    const initialState = {
      items: [{ productId: 5, quantity: 1 }],
    };

    const result = cartReducer(initialState, removeItem(8));

    expect(result).toEqual(initialState);
  });
  it('does not mutate the original state', () => {
    const initialState = {
      items: [{ productId: 5, quantity: 1 }],
    };

    const result = cartReducer(initialState, addItem(5));

    expect(initialState.items).toEqual([{ productId: 5, quantity: 1 }]);

    expect(result.items).toEqual([{ productId: 5, quantity: 2 }]);

    expect(result).not.toBe(initialState);
  });
});
