import type { ICartItem } from '../types/cart.types';

export const isValidCartItem = (item: unknown): item is ICartItem => {
  return (
    typeof item === 'object' &&
    item !== null &&
    'productId' in item &&
    'quantity' in item &&
    typeof item.productId === 'number' &&
    Number.isInteger(item.productId) &&
    item.productId > 0 &&
    typeof item.quantity === 'number' &&
    Number.isInteger(item.quantity) &&
    item.quantity > 0
  );
};

export const isValidCart = (items: unknown): items is ICartItem[] => {
  return Array.isArray(items) && items.every(isValidCartItem);
};
