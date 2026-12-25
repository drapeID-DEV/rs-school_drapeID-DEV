import { X } from 'lucide-react';
import { useAppSelector } from '../../../hooks/redux';
import { selectCartDetails, selectCartTotalQuantity } from '../../../store/cart/cartSelectors';
import './CartFlyout.css';
import { CartSummary } from '../CartSummary/CartSummary';
import { CartItem } from '../CartItem/CartItem';

interface ICartFlyoutProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CartFlyout({ isOpen, onClose }: ICartFlyoutProps) {
  const cartDetails = useAppSelector(selectCartDetails);
  const totalQuantity = useAppSelector(selectCartTotalQuantity);
  const { status, error } = useAppSelector((state) => state.productsReducer);

  if (!isOpen) return null;

  const isCartEmpty = totalQuantity === 0;
  const isCartLoading = !isCartEmpty && (status === 'idle' || status === 'loading');
  const isCartFailed = !isCartEmpty && status === 'failed';
  const isCartReady = !isCartEmpty && status === 'succeeded';

  return (
    <dialog open className="cart-flyout-overlay" aria-labelledby="cart-title">
      <button
        type="button"
        className="cart-flyout-backdrop"
        aria-label="Close shopping cart"
        onClick={onClose}
      />
      <div className="cart-flyout">
        <div className="cart-flyout-header">
          <div>
            <h2 id="cart-title">Your cart</h2>
            <span>{totalQuantity} items</span>
          </div>
          <button
            type="button"
            className="cart-flyout-close"
            aria-label="Close cart"
            onClick={onClose}
          >
            <X size={24} />
          </button>
        </div>
        <div className="cart-flyout-body">
          {isCartEmpty && (
            <div className="cart-flyout-empty">
              <h3>Your cart is empty</h3>
            </div>
          )}
          {isCartLoading && <output>Loading product information...</output>}
          {isCartFailed && <p role="alert">{error ?? 'Unable to load cart products.'}</p>}
          {isCartReady && cartDetails.map((item) => <CartItem key={item.product.id} item={item} />)}
        </div>
        <div className="cart-flyout-footer">
          {isCartReady && <CartSummary />}
          <button type="button" onClick={onClose}>
            Continue shopping
          </button>
        </div>
      </div>
    </dialog>
  );
}
