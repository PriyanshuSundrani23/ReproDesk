import { useState } from 'react';
import StatCard from '../components/dashboard/StatCard.jsx';
import RecentBugsTable from '../components/bugs/RecentBugsTable.jsx';
import CreateBugForm from '../components/bugs/CreateBugForm.jsx';
import './DashboardPage.css';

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
        <p>Loading bugs...</p>
      ) : error ? (
        <p>Failed to load bugs: {error}</p>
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

          {/* 4. Recent Bugs Table Section */}
          <section className="recent-bugs-section">
            <div className="section-header">
              <h2 className="section-title">Recent Bugs</h2>
              <span className="section-badge">{bugs.length} reported</span>
            </div>

            <RecentBugsTable bugs={bugs} />
          </section>
        </>
      )}
    </div>
  );
}
export default DashboardPage;
