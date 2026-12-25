import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../store';
import type { ICartDetailsItem } from '../../shared/types/cart.types';

export const selectCartItems = (state: RootState) => state.cartReducer.items;

export const selectProducts = (state: RootState) => state.productsReducer.items;

export const selectCartTotalQuantity = (state: RootState) =>
  selectCartItems(state).reduce((total, item) => total + item.quantity, 0);

export const selectCartDetails = createSelector(
  [selectCartItems, selectProducts],
  (cartItems, products) => {
    const details: ICartDetailsItem[] = [];
    cartItems.forEach((item) => {
      const matchingProduct = products.find((product) => product.id === item.productId);
      if (!matchingProduct) return;
      const detailsItem = {
        product: matchingProduct,
        quantity: item.quantity,
      };
      details.push(detailsItem);
    });
    return details;
  },
);

export const selectCartTotalPrice = createSelector([selectCartDetails], (details) =>
  details.reduce((total, item) => total + item.product.price * item.quantity, 0),
);

export const selectCartItemQuantity = (state: RootState, productId: number) =>
  selectCartItems(state).find((item) => item.productId === productId)?.quantity ?? 0;
