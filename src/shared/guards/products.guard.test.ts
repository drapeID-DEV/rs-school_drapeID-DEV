import { describe, it, expect } from 'vitest';
import { isValidProduct, isValidProducts } from './products.guard';
import type { IProduct } from '../types/product.types';

const validProduct: IProduct = {
  id: 1,
  title: 'Backpack',
  price: 50.99,
  description: 'Test backpack',
  category: 'accessories',
  image: 'backpack.png',
};

describe('isValidProduct', () => {
  it('accepts a valid product', () => {
    expect(isValidProduct(validProduct)).toBe(true);
  });
  it('accepts a product with zero price', () => {
    expect(isValidProduct({ ...validProduct, price: 0 })).toBe(true);
  });

  it.each([null, undefined, 123, 'product', {}, []])(
    'rejects invalid product structure: %j',
    (value) => {
      expect(isValidProduct(value)).toBe(false);
    },
  );

  it.each([
    { id: '1' },
    { id: 0 },
    { id: -1 },
    { id: 1.5 },
    { id: NaN },
    { id: Infinity },
    { price: '50' },
    { price: -1 },
    { price: NaN },
    { price: Infinity },
    { title: 123 },
    { description: null },
    { category: false },
    { image: 123 },
  ])('rejects invalid product properties: %j', (properties) => {
    expect(
      isValidProduct({
        ...validProduct,
        ...properties,
      }),
    ).toBe(false);
  });

  it.each(['id', 'title', 'price', 'description', 'category', 'image'] as const)(
    'rejects a product without %s',
    (property) => {
      const product: Partial<IProduct> = { ...validProduct };

      delete product[property];

      expect(isValidProduct(product)).toBe(false);
    },
  );
});
describe('isValidProducts', () => {
  it('accepts an empty product array', () => {
    expect(isValidProducts([])).toBe(true);
  });
  it('accepts an array of valid products', () => {
    expect(isValidProducts([validProduct, { ...validProduct, id: 2 }])).toBe(true);
  });
  it('rejects a non-array value', () => {
    expect(isValidProducts(validProduct)).toBe(false);
  });
  it('rejects an array containing invalid products', () => {
    expect(isValidProducts([validProduct, { ...validProduct, price: -5 }])).toBe(false);
  });
});
