import { Link } from 'react-router-dom';
import BugBadge from './BugBadge.jsx';

const STATUSES = ['Open', 'In Progress', 'Resolved', 'Closed'];

function formatDate(isoString) {
  const date = new Date(isoString);

  if (Number.isNaN(date.getTime())) {
    return isoString;
  }

  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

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

function RecentBugsTable({
  bugs,
  onStatusChange,
  dateField = 'createdAt',
  dateLabel = 'Date',
  showTime = false,
}) {
  return (
    <div className="table-container">
      <table className="bugs-table">
        <thead>
          <tr>
            <th>Bug</th>
            <th>Priority</th>
            <th>Status</th>
            <th>{dateLabel}</th>
          </tr>
        </thead>
        <tbody>
          {bugs.map((bug) => (
            <tr key={bug.id}>
              <td className="bug-title-cell">
                <Link to={`/bugs/${bug.id}`} className="bug-link">
                  <span className="bug-id">{bug.id}</span>
                  <span className="bug-title">{bug.title}</span>
                </Link>
              </td>
              <td>
                <BugBadge type="priority" value={bug.priority} />
              </td>
              <td>
                <div className="status-cell">
                  <BugBadge type="status" value={bug.status} />
                  {onStatusChange && (
                    <select
                      className="status-select"
                      value={bug.status}
                      aria-label={`Status for ${bug.id}`}
                      onChange={(event) => onStatusChange(bug.id, event.target.value)}
                    >
                      {STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </td>
              <td className="bug-date-cell" title={bug[dateField]}>
                {showTime ? formatDateTime(bug[dateField]) : formatDate(bug[dateField])}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default RecentBugsTable;
