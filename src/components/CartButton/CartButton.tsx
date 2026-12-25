import { useAppSelector } from '../../hooks/redux';
import { selectCartTotalQuantity } from '../../store/cart/cartSelectors';
import './CartButton.css';
import { ShoppingCart } from 'lucide-react';

interface Props {
  onClick: () => void;
}

export function CartButton({ onClick }: Props) {
  const totalQuantity = useAppSelector(selectCartTotalQuantity);
  return (
    <button className="cart-button" type="button" onClick={onClick}>
      <ShoppingCart size={20} />
      <span>Cart</span>
      <span className="cart-button-badge">{totalQuantity}</span>
    </button>
  );
}
