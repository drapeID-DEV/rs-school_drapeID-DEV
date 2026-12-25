import { describe, it, expect } from 'vitest';
import type { RootState } from '../store';
import {
  selectCartItems,
  selectProducts,
  selectCartTotalQuantity,
  selectCartTotalPrice,
  selectCartDetails,
  selectCartItemQuantity,
} from './cartSelectors';

const state: RootState = {
  productsReducer: {
    items: [
      {
        id: 1,
        title: 'Backpack',
        price: 50,
        description: 'Test backpack',
        category: 'accessories',
        image: 'backpack.png',
      },
      {
        id: 2,
        title: 'T-shirt',
        price: 20,
        description: 'Test T-shirt',
        category: 'clothing',
        image: 'tshirt.png',
      },
    ],
    status: 'succeeded',
    error: null,
  },
  cartReducer: {
    items: [
      { productId: 1, quantity: 2 },
      { productId: 2, quantity: 3 },
    ],
  },
};

const emptyCartState: RootState = {
  ...state,
  cartReducer: {
    items: [],
  },
};

const missingProductState: RootState = {
  ...state,
  cartReducer: {
    items: [
      { productId: 1, quantity: 2 },
      { productId: 999, quantity: 1 },
    ],
  },
};

const unloadedProductsState: RootState = {
  ...state,
  productsReducer: {
    items: [],
    status: 'loading',
    error: null,
  },
};

describe('cartSelectors', () => {
  describe('selectCartItems', () => {
    it('returns all cart items', () => {
      expect(selectCartItems(state)).toEqual([
        { productId: 1, quantity: 2 },
        { productId: 2, quantity: 3 },
      ]);
    });
    it('returns an empty array for an empty cart', () => {
      expect(selectCartItems(emptyCartState)).toEqual([]);
    });
  });
  describe('selectProducts', () => {
    it('returns all products', () => {
      expect(selectProducts(state)).toBe(state.productsReducer.items);
    });
  });
  describe('selectCartTotalQuantity', () => {
    it('calculates total quantity', () => {
      expect(selectCartTotalQuantity(state)).toBe(5);
    });
    it('returns zero for an empty cart', () => {
      expect(selectCartTotalQuantity(emptyCartState)).toBe(0);
    });
  });
  describe('selectCartDetails', () => {
    it('combines product information with cart quantities', () => {
      expect(selectCartDetails(state)).toEqual([
        {
          product: state.productsReducer.items[0],
          quantity: 2,
        },
        {
          product: state.productsReducer.items[1],
          quantity: 3,
        },
      ]);
    });
    it('returns an empty array for an empty cart', () => {
      expect(selectCartDetails(emptyCartState)).toEqual([]);
    });
    it('skips cart items with missing products', () => {
      expect(selectCartDetails(missingProductState)).toEqual([
        {
          product: state.productsReducer.items[0],
          quantity: 2,
        },
      ]);
    });
    it('returns an empty array when products are not loaded', () => {
      expect(selectCartDetails(unloadedProductsState)).toEqual([]);
    });
    it('returns the same reference when inputs are unchanged', () => {
      const firstResult = selectCartDetails(state);
      const secondResult = selectCartDetails(state);

      expect(firstResult).toBe(secondResult);
    });
    it('preserves the result reference when input references are unchanged', () => {
      const updatedState: RootState = {
        ...state,
        productsReducer: {
          ...state.productsReducer,
          status: 'loading',
        },
      };

      expect(selectCartDetails(updatedState)).toBe(selectCartDetails(state));
    });
    it('recalculates cart details when cart items change', () => {
      const updatedState: RootState = {
        ...state,
        cartReducer: {
          items: [{ productId: 1, quantity: 5 }],
        },
      };

      const result = selectCartDetails(updatedState);

      expect(result).not.toBe(selectCartDetails(state));
      expect(result).toEqual([
        {
          product: state.productsReducer.items[0],
          quantity: 5,
        },
      ]);
    });
  });
  describe('selectCartTotalPrice', () => {
    it('calculates total price', () => {
      expect(selectCartTotalPrice(state)).toBe(160);
    });
    it('returns zero for an empty cart', () => {
      expect(selectCartTotalPrice(emptyCartState)).toBe(0);
    });
    it('excludes missing products from the total price', () => {
      expect(selectCartTotalPrice(missingProductState)).toBe(100);
    });
    it('returns zero when products are not loaded', () => {
      expect(selectCartTotalPrice(unloadedProductsState)).toBe(0);
    });
  });
  describe('selectCartItemQuantity', () => {
    it('returns the quantity of an existing cart item', () => {
      expect(selectCartItemQuantity(state, 1)).toBe(2);
    });
    it('returns zero for a nonexistent cart item', () => {
      expect(selectCartItemQuantity(state, 999)).toBe(0);
    });
    it('returns zero for an empty cart', () => {
      expect(selectCartItemQuantity(emptyCartState, 1)).toBe(0);
    });
  });
});
