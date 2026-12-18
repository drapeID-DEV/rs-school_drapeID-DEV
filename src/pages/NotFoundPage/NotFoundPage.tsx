import { Link } from 'react-router';
import './NotFoundPage.css';

export function NotFoundPage() {
  return (
    <div className="not-found-page">
      <div className="not-found-content">
        <p className="not-found-code">Error 404</p>
        <h1 className="not-found-title">Page not found</h1>
        <p className="not-found-description">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link className="not-found-link" to="/characters?page=1">
          Back to characters
        </Link>
      </div>
    </div>
  );
}
