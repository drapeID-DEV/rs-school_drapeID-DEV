import { createAsyncThunk } from '@reduxjs/toolkit';
import type { IProduct } from '../../shared/types/product.types';
import { isValidProducts } from '../../shared/guards/products.guard';

export const fetchProducts = createAsyncThunk<IProduct[], void, { rejectValue: string }>(
  'products/fetchAll',
  async (_, thunkApi) => {
    try {
      const response = await fetch('https://fakestoreapi.com/products');

      if (!response.ok) {
        throw new Error(`HTTP error: ${response.status}`);
      }

      const data: unknown = await response.json();

      if (!isValidProducts(data)) {
        return thunkApi.rejectWithValue('Invalid product data');
      }

      return data;
    } catch {
      return thunkApi.rejectWithValue('Unable to load products');
    }
  },
);
