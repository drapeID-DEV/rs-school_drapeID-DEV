import { Minus, Plus, Trash2 } from 'lucide-react';
import './CartItem.css';
import type { ICartDetailsItem } from '../../../shared/types/cart.types';
import { useAppDispatch } from '../../../hooks/redux';
import { addItem, decreaseQuantity, removeItem } from '../../../store/cart/cartSlice';

interface Props {
  item: ICartDetailsItem;
}

export function CartItem({ item }: Props) {
  const dispatch = useAppDispatch();
  const { product, quantity } = item;

  return (
    <article className="cart-item">
      <div className="cart-item-image-container">
        <img className="cart-item-image" src={product.image} alt={product.title} />
      </div>
      <div className="cart-item-content">
        <div className="cart-item-header">
          <h3 className="cart-item-title">{product.title}</h3>
          <button
            type="button"
            className="cart-item-remove"
            aria-label={`Remove ${product.title}`}
            onClick={() => dispatch(removeItem(product.id))}
          >
            <Trash2 size={18} />
          </button>
        </div>
        <span className="cart-item-unit-price">${product.price.toFixed(2)} each</span>
        <div className="cart-item-footer">
          <div className="cart-item-quantity-controls">
            <button
              type="button"
              aria-label={`Decrease quantity of ${product.title}`}
              disabled={quantity === 1}
              onClick={() => dispatch(decreaseQuantity(product.id))}
            >
              <Minus size={16} />
            </button>
            <span>{quantity}</span>
            <button
              type="button"
              aria-label={`Increase quantity of ${product.title}`}
              onClick={() => dispatch(addItem(product.id))}
            >
              <Plus size={16} />
            </button>
          </div>
          <span className="cart-item-price">${(product.price * quantity).toFixed(2)}</span>
        </div>
      </div>
    </article>
  );
}
