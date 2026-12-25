import type { IProduct } from './product.types';

export interface ICartItem {
  productId: number;
  quantity: number;
}

export interface ICartDetailsItem {
  product: Pick<IProduct, 'id' | 'title' | 'price' | 'image'>;
  quantity: number;
}
