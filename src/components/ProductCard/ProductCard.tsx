import { ShoppingCart } from 'lucide-react';
import type { IProduct } from '../../shared/types/product.types';
import { useAppDispatch } from '../../hooks/redux';
import { addItem } from '../../store/cart/cartSlice';
import './ProductCard.css';

interface Props {
  product: IProduct;
}

export function ProductCard({ product }: Props) {
  const dispatch = useAppDispatch();

  const handleAddToCart = () => {
    dispatch(addItem(product.id));
  };

  return (
    <article className="product-card">
      <div className="product-card-image-container">
        <img
          className="product-card-image"
          src={product.image}
          alt={product.title}
          loading="lazy"
        />
      </div>
      <div className="product-card-content">
        <span className="product-card-category">{product.category}</span>
        <h2 className="product-card-title">{product.title}</h2>
        <span className="product-card-price">${product.price.toFixed(2)}</span>
        <button type="button" className="product-card-button" onClick={handleAddToCart}>
          <ShoppingCart size={18} />
          Add to cart
        </button>
      </div>
    </article>
  );
}
