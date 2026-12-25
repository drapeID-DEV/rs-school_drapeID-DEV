import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { fetchProducts } from './productsThunks';
import { setupStore } from '../store';
import type { IProduct } from '../../shared/types/product.types';

const mockProducts: IProduct[] = [
  {
    id: 1,
    title: 'Backpack',
    price: 50.99,
    description: 'Test backpack',
    category: 'accessories',
    image: 'backpack.png',
  },
];

describe('fetchProducts', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('fetches and stores products successfully', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => mockProducts,
    });

    vi.stubGlobal('fetch', fetchMock);

    const store = setupStore();

    await store.dispatch(fetchProducts());

    expect(fetchMock).toHaveBeenCalledWith('https://fakestoreapi.com/products');
    expect(store.getState().productsReducer).toEqual({
      items: mockProducts,
      status: 'succeeded',
      error: null,
    });
  });
  it('sets loading status while the request is pending', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => mockProducts,
      }),
    );

    const store = setupStore();
    const request = store.dispatch(fetchProducts());

    expect(store.getState().productsReducer.status).toBe('loading');

    await request;

    expect(store.getState().productsReducer.status).toBe('succeeded');
  });
  it('handles HTTP errors', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
      }),
    );

    const store = setupStore();

    await store.dispatch(fetchProducts());

    expect(store.getState().productsReducer.status).toBe('failed');
    expect(store.getState().productsReducer.error).toBe('Unable to load products');
  });
  it('handles network errors', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Network error')));

    const store = setupStore();

    await store.dispatch(fetchProducts());

    expect(store.getState().productsReducer.status).toBe('failed');
    expect(store.getState().productsReducer.error).toBe('Unable to load products');
  });
  it('rejects invalid product data', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => [{ id: 1, title: 'Invalid product' }],
      }),
    );

    const store = setupStore();

    await store.dispatch(fetchProducts());

    expect(store.getState().productsReducer.status).toBe('failed');
    expect(store.getState().productsReducer.error).toBe('Invalid product data');
    expect(store.getState().productsReducer.items).toEqual([]);
  });
  it('handles invalid JSON responses', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => {
          throw new SyntaxError('Invalid JSON');
        },
      }),
    );

    const store = setupStore();

    await store.dispatch(fetchProducts());

    expect(store.getState().productsReducer.status).toBe('failed');
    expect(store.getState().productsReducer.error).toBe('Unable to load products');
  });
});
