import { describe, it, expect, beforeEach } from 'vitest';
import { saveCart, loadCart } from './cartStorage';

const STORAGE_KEY = 'mini-shop-cart';

const mockCart = [{ productId: 1, quantity: 2 }];

describe('cartStorage', () => {
  beforeEach(() => {
    localStorage.clear();
  });
  it('saves cart items', () => {
    saveCart(mockCart);

    expect(localStorage.getItem(STORAGE_KEY)).toBe(JSON.stringify(mockCart));
  });
  it('restores saved cart items', () => {
    saveCart(mockCart);

    expect(loadCart()).toEqual(mockCart);
  });
  it('returns an empty array when storage is empty', () => {
    expect(loadCart()).toEqual([]);
  });
  it('handles corrupted JSON', () => {
    localStorage.setItem(STORAGE_KEY, 'invalid-json');

    expect(loadCart()).toEqual([]);
  });
  it('rejects invalid cart data', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([{ productId: 1, quantity: -1 }]));

    expect(loadCart()).toEqual([]);
  });
});
