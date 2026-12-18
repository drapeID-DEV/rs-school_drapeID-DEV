import { Outlet } from 'react-router';
import { Header } from '../Header';
import './RootLayout.css';

export function RootLayout() {
  return (
    <div className="root-layout">
      <Header />
      <main className="root-layout__content">
        <Outlet />
      </main>
    </div>
  );
}
