import { describe, it, expect } from 'vitest';
import { isValidCart } from './cart.guard';

describe('isValidCart', () => {
  it('accepts an empty cart', () => {
    expect(isValidCart([])).toBe(true);
  });
  it('accepts valid cart items', () => {
    expect(
      isValidCart([
        { productId: 1, quantity: 2 },
        { productId: 2, quantity: 5 },
      ]),
    ).toBe(true);
  });

  it.each([null, undefined, 123, 'cart', {}, true])(
    'rejects invalid cart structure: %j',
    (value) => {
      expect(isValidCart(value)).toBe(false);
    },
  );

  it.each([
    null,
    undefined,
    123,
    'product',
    {},
    { productId: 1 },
    { quantity: 1 },
    { productId: '1', quantity: 1 },
    { productId: 0, quantity: 1 },
    { productId: -1, quantity: 1 },
    { productId: 1.5, quantity: 1 },
    { productId: 1, quantity: '2' },
    { productId: 1, quantity: 0 },
    { productId: 1, quantity: -1 },
    { productId: 1, quantity: 1.5 },
    { productId: 1, quantity: NaN },
    { productId: 1, quantity: Infinity },
  ])('rejects invalid cart item: %j', (item) => {
    expect(isValidCart([item])).toBe(false);
  });
  it('rejects a cart containing both valid and invalid items', () => {
    expect(
      isValidCart([
        { productId: 1, quantity: 2 },
        { productId: 2, quantity: -1 },
      ]),
    ).toBe(false);
  });
});
