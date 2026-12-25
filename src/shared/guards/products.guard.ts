import type { IProduct } from '../types/product.types';

export const isValidProduct = (product: unknown): product is IProduct => {
  return (
    typeof product === 'object' &&
    product !== null &&
    'id' in product &&
    'title' in product &&
    'price' in product &&
    'description' in product &&
    'category' in product &&
    'image' in product &&
    typeof product.id === 'number' &&
    Number.isInteger(product.id) &&
    product.id > 0 &&
    typeof product.price === 'number' &&
    Number.isFinite(product.price) &&
    product.price >= 0 &&
    typeof product.title === 'string' &&
    typeof product.description === 'string' &&
    typeof product.category === 'string' &&
    typeof product.image === 'string'
  );
};

export const isValidProducts = (products: unknown): products is IProduct[] => {
  return Array.isArray(products) && products.every(isValidProduct);
};
