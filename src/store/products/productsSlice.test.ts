import { describe, it, expect } from 'vitest';
import productsReducer from './productsSlice';
import { fetchProducts } from './productsThunks';
import type { IProduct } from '../../shared/types/product.types';

const mockProducts: IProduct[] = [
  {
    id: 1,
    title: 'Backpack',
    price: 50,
    description: 'Test backpack',
    category: 'accessories',
    image: 'backpack.png',
  },
];

describe('productsSlice', () => {
  it('returns the initial state', () => {
    const result = productsReducer(undefined, {
      type: 'unknown',
    });

    expect(result).toEqual({
      items: [],
      status: 'idle',
      error: null,
    });
  });
  it('sets loading status when fetching starts', () => {
    const result = productsReducer(undefined, fetchProducts.pending('request-id', undefined));

    expect(result.status).toBe('loading');
    expect(result.error).toBeNull();
  });
  it('clears the previous error when fetching starts', () => {
    const state = {
      items: [],
      status: 'failed' as const,
      error: 'Previous error',
    };

    const result = productsReducer(state, fetchProducts.pending('request-id', undefined));

    expect(result.status).toBe('loading');
    expect(result.error).toBeNull();
  });
  it('stores products after a successful request', () => {
    const result = productsReducer(
      undefined,
      fetchProducts.fulfilled(mockProducts, 'request-id', undefined),
    );

    expect(result).toEqual({
      items: mockProducts,
      status: 'succeeded',
      error: null,
    });
  });
  it('stores a custom rejection message', () => {
    const result = productsReducer(
      undefined,
      fetchProducts.rejected(null, 'request-id', undefined, 'Unable to load products'),
    );

    expect(result.status).toBe('failed');
    expect(result.error).toBe('Unable to load products');
  });
  it('handles rejection without a custom payload', () => {
    const result = productsReducer(
      undefined,
      fetchProducts.rejected(new Error('Network error'), 'request-id', undefined),
    );

    expect(result.status).toBe('failed');
    expect(result.error).toBe('Network error');
  });
  it('preserves existing products when fetching fails', () => {
    const state = {
      items: mockProducts,
      status: 'succeeded' as const,
      error: null,
    };

    const result = productsReducer(
      state,
      fetchProducts.rejected(new Error('Network error'), 'request-id', undefined),
    );

    expect(result.items).toEqual(mockProducts);
    expect(result.status).toBe('failed');
  });
});
