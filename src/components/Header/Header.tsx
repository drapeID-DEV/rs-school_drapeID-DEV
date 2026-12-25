import './Header.css';
import { ThemeToggle } from '../ThemeToggle';
import { CartButton } from '../CartButton';

interface Props {
  onCartOpen: () => void;
}

export function Header({ onCartOpen }: Props) {
  return (
    <header className="header">
      <div className="header-container">
        <a href="/" className="header-logo">
          mini<span>shop.</span>
        </a>

        <div className="header-actions">
          <ThemeToggle />
          <CartButton onClick={onCartOpen} />
        </div>
      </div>
    </header>
  );
}
