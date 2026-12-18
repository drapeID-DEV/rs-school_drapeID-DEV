import { NavLink } from 'react-router';
import './Header.css';

export function Header() {
  return (
    <header className="header">
      <div className="header-brand">Character Catalog</div>
      <nav className="header-nav" aria-label="Main navigation">
        <NavLink to="/characters?page=1" className="header-link">
          Characters
        </NavLink>
        <NavLink to="/about" className="header-link">
          About
        </NavLink>
      </nav>
    </header>
  );
}
