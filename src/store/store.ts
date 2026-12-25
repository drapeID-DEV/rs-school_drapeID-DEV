import { combineReducers, configureStore } from '@reduxjs/toolkit';
import productsReducer from './products/productsSlice';
import cartReducer from './cart/cartSlice';
import { loadCart, saveCart } from './cart/cartStorage';

const rootReducer = combineReducers({
  productsReducer,
  cartReducer,
});

export const setupStore = () => {
  const store = configureStore({
    reducer: rootReducer,
    preloadedState: {
      cartReducer: {
        items: loadCart(),
      },
    },
  });

  let previousCartItems = store.getState().cartReducer.items;

  store.subscribe(() => {
    const currentCartItems = store.getState().cartReducer.items;

    if (currentCartItems !== previousCartItems) {
      saveCart(currentCartItems);
      previousCartItems = currentCartItems;
    }
  });

  return store;
};

export type RootState = ReturnType<typeof rootReducer>;
export type AppStore = ReturnType<typeof setupStore>;
export type AppDispatch = AppStore['dispatch'];
