import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { ICartItem } from '../../shared/types/cart.types';

interface ICartState {
  items: ICartItem[];
}

const initialState: ICartState = {
  items: [],
};

export const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addItem: (state, action: PayloadAction<number>) => {
      const cartItem = state.items.find((item) => item.productId === action.payload);
      if (cartItem) {
        cartItem.quantity += 1;
      } else {
        state.items.push({ productId: action.payload, quantity: 1 });
      }
    },
    decreaseQuantity: (state, action: PayloadAction<number>) => {
      const cartItem = state.items.find((item) => item.productId === action.payload);
      if (cartItem && cartItem.quantity > 1) {
        cartItem.quantity -= 1;
      }
    },
    removeItem: (state, action: PayloadAction<number>) => {
      state.items = state.items.filter((item) => item.productId !== action.payload);
    },
  },
});

export default cartSlice.reducer;
export const { addItem, removeItem, decreaseQuantity } = cartSlice.actions;
