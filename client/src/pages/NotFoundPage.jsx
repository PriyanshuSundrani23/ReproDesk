import { Link } from 'react-router-dom';

function NotFoundPage() {
  return (
    <div className="placeholder-card">
      <div className="placeholder-eyebrow">Error 404</div>
      <h1>Page Not Found</h1>
      <p>The page you are looking for does not exist.</p>
      <Link to="/" className="btn btn-primary" style={{ marginTop: 'var(--space-4)' }}>
        Back to Dashboard
      </Link>
    </div>
  );
}

export default NotFoundPage;
