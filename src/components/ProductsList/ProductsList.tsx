import type { IProduct } from '../../shared/types/product.types';
import { ProductCard } from '../ProductCard';
import './ProductsList.css';

interface Props {
  products: IProduct[];
}

export function ProductsList({ products }: Props) {
  if (products.length === 0) {
    return <p className="product-list-empty">No products found.</p>;
  }

  return (
    <div className="product-list">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
