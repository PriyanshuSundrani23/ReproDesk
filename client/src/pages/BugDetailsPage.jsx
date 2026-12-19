import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import BugBadge from '../components/bugs/BugBadge.jsx';
import CreateBugForm from '../components/bugs/CreateBugForm.jsx';
import { fetchBugById } from '../services/bugService.js';
import './BugDetailsPage.css';

function formatDateTime(isoString) {
  const date = new Date(isoString);

  if (Number.isNaN(date.getTime())) {
    return isoString;
  }

  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function BugDetailsPage({ onUpdateBug, onDeleteBug }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [bug, setBug] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isNotFound, setIsNotFound] = useState(false);
  const [error, setError] = useState(null);

  const [isEditing, setIsEditing] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    let isCancelled = false;

    // Reset state immediately so stale data is never shown when the URL ID changes
    setBug(null);
    setIsLoading(true);
    setIsNotFound(false);
    setError(null);
    setIsEditing(false);
    setIsConfirmingDelete(false);
    setFeedback(null);

    const loadBug = async () => {
      try {
        const fetchedBug = await fetchBugById(id);

        if (!isCancelled) {
          setBug(fetchedBug);
        }
      } catch (err) {
        if (!isCancelled) {
          const message = err?.message || 'An unexpected error occurred while loading the bug.';

          if (message.toLowerCase().includes('not found')) {
            setIsNotFound(true);
          } else {
            setError(message);
          }
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    loadBug();

    return () => {
      isCancelled = true;
    };
  }, [id]);

  const handleSaveEdit = async (updatedData) => {
    setFeedback(null);

    try {
      const updatedBug = await onUpdateBug(bug.id, updatedData);
      setBug(updatedBug);
      setIsEditing(false);
      setFeedback({ type: 'success', message: 'Bug updated successfully.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err?.message || 'Failed to update bug.',
      });
      throw err;
    }
  };

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    setFeedback(null);

    try {
      await onDeleteBug(bug.id);
      navigate('/bugs', { replace: true });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err?.message || 'Failed to delete bug.',
      });
      setIsConfirmingDelete(false);
      setIsDeleting(false);
    }
  };

  return (
    <div className="bug-details-page">
      <Link to="/bugs" className="back-link">
        &larr; Back to All Bugs
      </Link>

      {isLoading ? (
        <div className="placeholder-card">
          <p>Loading bug details...</p>
        </div>
      ) : isNotFound ? (
        <div className="placeholder-card">
          <h1>Bug Not Found</h1>
          <p>No bug with ID &ldquo;{id}&rdquo; exists.</p>
          <Link to="/bugs" className="btn btn-primary" style={{ marginTop: 'var(--space-4)' }}>
            Return to All Bugs
          </Link>
        </div>
      ) : error ? (
        <div className="placeholder-card">
          <h1>Unable to Load Bug</h1>
          <p>{error}</p>
          <Link to="/bugs" className="btn btn-primary" style={{ marginTop: 'var(--space-4)' }}>
            Return to All Bugs
          </Link>
        </div>
      ) : (
        <>
          <header className="bug-details-header">
            <div className="bug-details-heading">
              <div className="bug-details-id-row">
                <span className="bug-details-id">{bug.id}</span>
                <BugBadge type="status" value={bug.status} />
                <BugBadge type="priority" value={bug.priority} />
              </div>
              <h1 className="bug-details-title">{bug.title}</h1>
            </div>

            <div className="bug-details-actions">
              <button
                type="button"
                className="btn btn-secondary"
                disabled={isEditing || isDeleting}
                onClick={() => {
                  setFeedback(null);
                  setIsConfirmingDelete(false);
                  setIsEditing(true);
                }}
              >
                Edit Bug
              </button>
              <button
                type="button"
                className="btn btn-danger"
                disabled={isDeleting || isConfirmingDelete}
                onClick={() => {
                  setFeedback(null);
                  setIsEditing(false);
                  setIsConfirmingDelete(true);
                }}
              >
                Delete Bug
              </button>
            </div>
          </header>

          {feedback && (
            <div
              role="status"
              className={`feedback-banner ${
                feedback.type === 'success' ? 'feedback-success' : 'feedback-error'
              }`}
            >
              {feedback.message}
            </div>
          )}

          {isConfirmingDelete && (
            <div className="delete-confirm-card" role="alert">
              <span className="delete-confirm-text">
                Are you sure you want to delete <strong>{bug.id}</strong>? This cannot be undone.
              </span>
              <div className="delete-confirm-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={isDeleting}
                  onClick={() => setIsConfirmingDelete(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  disabled={isDeleting}
                  onClick={handleConfirmDelete}
                >
                  {isDeleting ? 'Deleting...' : 'Confirm Delete'}
                </button>
              </div>
            </div>
          )}

          {isEditing ? (
            <CreateBugForm
              initialBug={bug}
              onClose={() => setIsEditing(false)}
              onCreateBug={handleSaveEdit}
            />
          ) : (
            <div className="bug-details-grid">
              <section className="bug-details-card">
                <h2 className="bug-details-section-title">Description</h2>
                <p className="bug-details-description">{bug.description}</p>
              </section>

              <aside className="bug-details-card">
                <h2 className="bug-details-section-title">Details</h2>
                <dl className="bug-meta-list">
                  <div className="bug-meta-item">
                    <dt className="bug-meta-label">Status</dt>
                    <dd>
                      <BugBadge type="status" value={bug.status} />
                    </dd>
                  </div>
                  <div className="bug-meta-item">
                    <dt className="bug-meta-label">Priority</dt>
                    <dd>
                      <BugBadge type="priority" value={bug.priority} />
                    </dd>
                  </div>
                  <div className="bug-meta-item">
                    <dt className="bug-meta-label">Reporter</dt>
                    <dd className="bug-meta-value">{bug.reporter}</dd>
                  </div>
                  <div className="bug-meta-item">
                    <dt className="bug-meta-label">Assignee</dt>
                    <dd className={`bug-meta-value ${bug.assignee ? '' : 'bug-meta-unassigned'}`}>
                      {bug.assignee ?? 'Unassigned'}
                    </dd>
                  </div>
                  <div className="bug-meta-item">
                    <dt className="bug-meta-label">Created</dt>
                    <dd className="bug-meta-value">{formatDateTime(bug.createdAt)}</dd>
                  </div>
                  <div className="bug-meta-item">
                    <dt className="bug-meta-label">Last Updated</dt>
                    <dd className="bug-meta-value">{formatDateTime(bug.updatedAt)}</dd>
                  </div>
                </dl>
              </aside>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default BugDetailsPage;
