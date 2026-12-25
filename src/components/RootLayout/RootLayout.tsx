import './RootLayout.css';
import { useState, type PropsWithChildren } from 'react';
import { Header } from '../Header';
import { CartFlyout } from '../Cart';

export function RootLayout({ children }: PropsWithChildren) {
  const [isCartOpen, setIsCartOpen] = useState(false);

  const handleCartOpen = () => setIsCartOpen(true);
  const handleCartClose = () => setIsCartOpen(false);

  return (
    <div className="root-layout">
      <Header onCartOpen={handleCartOpen} />
      <main className="main-content">{children}</main>
      <CartFlyout isOpen={isCartOpen} onClose={handleCartClose} />
    </div>
  );
}
