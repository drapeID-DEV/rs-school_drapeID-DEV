import { describe, it, expect, beforeEach } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import { ProductCard } from './ProductCard';
import { renderWithProviders } from '../../test/renderWithProviders';
import type { IProduct } from '../../shared/types/product.types';

const product: IProduct = {
  id: 1,
  title: 'Backpack',
  price: 50,
  description: 'Test backpack',
  category: 'accessories',
  image: 'backpack.png',
};

describe('ProductCard', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders product information', () => {
    renderWithProviders(<ProductCard product={product} />);

    expect(screen.getByText('Backpack')).toBeInTheDocument();
    expect(screen.getByText('accessories')).toBeInTheDocument();
    expect(screen.getByText('$50.00')).toBeInTheDocument();
    expect(screen.getByAltText('Backpack')).toBeInTheDocument();
  });
  it('adds the product to the cart when clicked', () => {
    const { store } = renderWithProviders(<ProductCard product={product} />);

    fireEvent.click(screen.getByRole('button', { name: /add to cart/i }));

    expect(store.getState().cartReducer.items).toEqual([{ productId: 1, quantity: 1 }]);
  });
});
