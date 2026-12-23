import { useState } from 'react';
import RecentBugsTable from '../components/bugs/RecentBugsTable.jsx';
import './DashboardPage.css';
import './AllBugsPage.css';

const STATUS_OPTIONS = ['Open', 'In Progress', 'Resolved', 'Closed'];
const PRIORITY_OPTIONS = ['Critical', 'High', 'Medium', 'Low'];

const PRIORITY_RANK = {
  Critical: 4,
  High: 3,
  Medium: 2,
  Low: 1,
};

function AllBugsPage({ bugs, isLoading, error, onStatusChange }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');

  const normalizedSearch = searchQuery.trim().toLowerCase();

  const filteredBugs = bugs.filter((bug) => {
    const matchesSearch = normalizedSearch === ''
      || bug.id.toLowerCase().includes(normalizedSearch)
      || bug.title.toLowerCase().includes(normalizedSearch);

    const matchesStatus = statusFilter === 'All' || bug.status === statusFilter;
    const matchesPriority = priorityFilter === 'All' || bug.priority === priorityFilter;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  const sortedBugs = [...filteredBugs].sort((a, b) => {
    switch (sortBy) {
      case 'oldest':
        return new Date(a.createdAt) - new Date(b.createdAt);
      case 'priority-high':
        return (PRIORITY_RANK[b.priority] ?? 0) - (PRIORITY_RANK[a.priority] ?? 0)
          || new Date(b.createdAt) - new Date(a.createdAt);
      case 'priority-low':
        return (PRIORITY_RANK[a.priority] ?? 0) - (PRIORITY_RANK[b.priority] ?? 0)
          || new Date(b.createdAt) - new Date(a.createdAt);
      case 'title-asc':
        return a.title.localeCompare(b.title);
      case 'title-desc':
        return b.title.localeCompare(a.title);
      case 'newest':
      default:
        return new Date(b.createdAt) - new Date(a.createdAt);
    }
  });

  const hasActiveControls = normalizedSearch !== ''
    || statusFilter !== 'All'
    || priorityFilter !== 'All'
    || sortBy !== 'newest';

  const handleResetFilters = () => {
    setSearchQuery('');
    setStatusFilter('All');
    setPriorityFilter('All');
    setSortBy('newest');
  };

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <div>
          <h1 className="dashboard-title">All Bugs</h1>
          <p className="dashboard-subtitle">Every reported bug in one list</p>
        </div>
      </div>

      {isLoading ? (
        <div className="state-message">Loading bugs...</div>
      ) : error ? (
        <div className="state-message state-message-error">Failed to load bugs: {error}</div>
      ) : (
        <section className="recent-bugs-section">
          <div className="section-header">
            <h2 className="section-title">All Bugs</h2>
            <span className="section-badge">
              {sortedBugs.length} {sortedBugs.length === 1 ? 'bug' : 'bugs'} matching
            </span>
          </div>

          <div className="bugs-toolbar">
            <div className="toolbar-field toolbar-search">
              <label className="toolbar-label" htmlFor="bug-search">
                Search
              </label>
              <input
                id="bug-search"
                type="search"
                className="toolbar-input"
                placeholder="Search by bug ID or title..."
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
              />
            </div>

            <div className="toolbar-field">
              <label className="toolbar-label" htmlFor="status-filter">
                Status
              </label>
              <select
                id="status-filter"
                className="toolbar-select"
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
              >
                <option value="All">All Statuses</option>
                {STATUS_OPTIONS.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div className="toolbar-field">
              <label className="toolbar-label" htmlFor="priority-filter">
                Priority
              </label>
              <select
                id="priority-filter"
                className="toolbar-select"
                value={priorityFilter}
                onChange={(event) => setPriorityFilter(event.target.value)}
              >
                <option value="All">All Priorities</option>
                {PRIORITY_OPTIONS.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </select>
            </div>

            <div className="toolbar-field">
              <label className="toolbar-label" htmlFor="bug-sort">
                Sort By
              </label>
              <select
                id="bug-sort"
                className="toolbar-select"
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="priority-high">Priority: Highest First</option>
                <option value="priority-low">Priority: Lowest First</option>
                <option value="title-asc">Title: A–Z</option>
                <option value="title-desc">Title: Z–A</option>
              </select>
            </div>

            <button
              type="button"
              className="btn btn-secondary toolbar-reset-btn"
              disabled={!hasActiveControls}
              onClick={handleResetFilters}
            >
              Reset Filters
            </button>
          </div>

          {sortedBugs.length === 0 ? (
            <div className="bugs-empty-state">
              <p className="bugs-empty-title">
                {bugs.length === 0 ? 'No bugs reported yet' : 'No bugs match your filters'}
              </p>
              <p className="bugs-empty-text">
                {bugs.length === 0
                  ? 'Create a bug from the Dashboard to see it here.'
                  : 'Try adjusting your search term or clearing the active filters.'}
              </p>
              {hasActiveControls && (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleResetFilters}
                >
                  Clear Search &amp; Reset Filters
                </button>
              )}
            </div>
          ) : (
            <RecentBugsTable bugs={sortedBugs} onStatusChange={onStatusChange} />
          )}
        </section>
      )}
    </div>
  );
}

export default AllBugsPage;
