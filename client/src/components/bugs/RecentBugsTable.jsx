import BugBadge from './BugBadge.jsx';

const STATUSES = ['Open', 'In Progress', 'Resolved', 'Closed'];

function RecentBugsTable({ bugs, onStatusChange }) {
  return (
    <div className="table-container">
      <table className="bugs-table">
        <thead>
          <tr>
            <th>Bug</th>
            <th>Priority</th>
            <th>Status</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          {bugs.map((bug) => (
            <tr key={bug.id}>
              <td className="bug-title-cell">
                <span className="bug-id">{bug.id}</span>
                <span className="bug-title">{bug.title}</span>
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
              <td className="bug-date-cell">{bug.createdAt}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default RecentBugsTable;
