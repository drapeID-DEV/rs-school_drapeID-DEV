import { useAppSelector } from '../../../hooks/redux';
import { selectCartTotalPrice, selectCartTotalQuantity } from '../../../store/cart/cartSelectors';
import './CartSummary.css';

export function CartSummary() {
  const totalPrice = useAppSelector(selectCartTotalPrice);
  const totalQuantity = useAppSelector(selectCartTotalQuantity);

  return (
    <div className="cart-summary">
      <div className="cart-summary-row">
        <span>Items</span>
        <span className="cart-summary-quantity">{totalQuantity}</span>
      </div>
      <div className="cart-summary-total">
        <span>Total</span>
        <span>${totalPrice.toFixed(2)}</span>
      </div>
    </div>
  );
}
