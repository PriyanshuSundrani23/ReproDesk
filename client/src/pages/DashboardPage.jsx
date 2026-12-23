import { useState } from 'react';
import StatCard from '../components/dashboard/StatCard.jsx';
import RecentBugsTable from '../components/bugs/RecentBugsTable.jsx';
import CreateBugForm from '../components/bugs/CreateBugForm.jsx';
import BugBadge from '../components/bugs/BugBadge.jsx';
import './DashboardPage.css';

const PRIORITY_ORDER = ['Critical', 'High', 'Medium', 'Low'];

/**
 * DashboardPage
 *
 * The bug list, loading flag, and error live in App. This page receives
 * them as props, derives the stat-card counts, and owns only the form's
 * open/closed state.
 */
function DashboardPage({ bugs, isLoading, error, onCreateBug }) {
  const [isFormOpen, setIsFormOpen] = useState(false);

  const totalBugs = bugs.length;
  const openBugs = bugs.filter((bug) => bug.status === 'Open').length;
  const inProgressBugs = bugs.filter((bug) => bug.status === 'In Progress').length;
  const resolvedBugs = bugs.filter((bug) => bug.status === 'Resolved').length;
  const closedBugs = bugs.filter((bug) => bug.status === 'Closed').length;

  const priorityCounts = PRIORITY_ORDER.map((priority) => {
    const count = bugs.filter((bug) => bug.priority === priority).length;
    const percentage = totalBugs > 0 ? Math.round((count / totalBugs) * 100) : 0;
    return { priority, count, percentage };
  });

  const recentBugs = [...bugs]
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    .slice(0, 5);

  const handleAddBug = (newBugData) => {
    onCreateBug(newBugData);
    setIsFormOpen(false);
  };

  return (
    <div className="dashboard-page">
      {/* 1. Header with title and Create Bug button */}
      <div className="dashboard-header">
        <div>
          <h1 className="dashboard-title">System Overview</h1>
          <p className="dashboard-subtitle">Monitor and track software issue health</p>
        </div>
        <button
          className="btn btn-primary"
          type="button"
          disabled={isLoading || Boolean(error)}
          onClick={() => setIsFormOpen(true)}
        >
          + Create Bug
        </button>
      </div>

      {/* 2. Conditionally rendered CreateBugForm */}
      {isFormOpen && (
        <CreateBugForm
          onClose={() => setIsFormOpen(false)}
          onCreateBug={handleAddBug}
        />
      )}

      {isLoading ? (
        <div className="state-message">Loading bugs...</div>
      ) : error ? (
        <div className="state-message state-message-error">Failed to load bugs: {error}</div>
      ) : (
        <>
          {/* 3. Summary Stat Cards Grid */}
          <section className="stats-grid">
            <StatCard title="Total Bugs" value={totalBugs} type="total" />
            <StatCard title="Open" value={openBugs} type="open" />
            <StatCard title="In Progress" value={inProgressBugs} type="in-progress" />
            <StatCard title="Resolved" value={resolvedBugs} type="resolved" />
            <StatCard title="Closed" value={closedBugs} type="closed" />
          </section>

          {/* 4. Priority Breakdown Section */}
          <section className="priority-breakdown-section">
            <div className="section-header">
              <h2 className="section-title">Priority Breakdown</h2>
              <span className="section-badge">{totalBugs} total</span>
            </div>

            <div className="priority-breakdown-grid">
              {priorityCounts.map(({ priority, count, percentage }) => (
                <div key={priority} className="priority-breakdown-item">
                  <div className="priority-breakdown-meta">
                    <BugBadge type="priority" value={priority} />
                    <span className="priority-breakdown-count">
                      {count} <span className="priority-breakdown-pct">({percentage}%)</span>
                    </span>
                  </div>
                  <div className="priority-bar-track" aria-hidden="true">
                    <div
                      className={`priority-bar-fill priority-bar-${priority.toLowerCase()}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 5. Recent Activity Section */}
          <section className="recent-bugs-section">
            <div className="section-header">
              <h2 className="section-title">Recent Activity</h2>
              <span className="section-badge">
                Latest {recentBugs.length} of {totalBugs}
              </span>
            </div>

            <RecentBugsTable
              bugs={recentBugs}
              dateField="updatedAt"
              dateLabel="Last Updated"
              showTime
            />
          </section>
        </>
      )}
    </div>
  );
}
export default DashboardPage;
