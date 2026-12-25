import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { setupStore } from './store';
import { addItem } from './cart/cartSlice';
import { fetchProducts } from './products/productsThunks';

const STORAGE_KEY = 'mini-shop-cart';

describe('setupStore', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('restores persisted cart items on initialization', () => {
    const items = [{ productId: 1, quantity: 2 }];

    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));

    const store = setupStore();

    expect(store.getState().cartReducer.items).toEqual(items);
  });
  it('persists cart items after a cart update', () => {
    const store = setupStore();

    store.dispatch(addItem(1));

    expect(localStorage.getItem(STORAGE_KEY)).toBe(JSON.stringify([{ productId: 1, quantity: 1 }]));
  });
  it('does not save the cart after unrelated state updates', () => {
    const store = setupStore();

    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem');

    store.dispatch(fetchProducts.pending('request-id', undefined));

    expect(setItemSpy).not.toHaveBeenCalled();
  });
});
