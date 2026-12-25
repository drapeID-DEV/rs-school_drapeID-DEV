import { isValidCart } from '../../shared/guards/cart.guard';
import type { ICartItem } from '../../shared/types/cart.types';

const STORAGE_KEY = 'mini-shop-cart';

export const saveCart = (items: ICartItem[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch (error) {
    console.error('Unable to persist cart:', error);
  }
};

export const loadCart = (): ICartItem[] => {
  try {
    const items = localStorage.getItem(STORAGE_KEY);

    if (items === null) return [];

    const parsedItems: unknown = JSON.parse(items);

    return isValidCart(parsedItems) ? parsedItems : [];
  } catch {
    return [];
  }
};
