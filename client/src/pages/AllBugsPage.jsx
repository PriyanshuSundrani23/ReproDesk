import RecentBugsTable from '../components/bugs/RecentBugsTable.jsx';
import './DashboardPage.css';

function AllBugsPage({ bugs, isLoading, error, onStatusChange }) {
  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <div>
          <h1 className="dashboard-title">All Bugs</h1>
          <p className="dashboard-subtitle">Every reported bug in one list</p>
        </div>
      </div>

      {isLoading ? (
        <p>Loading bugs...</p>
      ) : error ? (
        <p>Failed to load bugs: {error}</p>
      ) : (
        <section className="recent-bugs-section">
          <div className="section-header">
            <h2 className="section-title">All Bugs</h2>
            <span className="section-badge">{bugs.length} reported</span>
          </div>

          <RecentBugsTable bugs={bugs} onStatusChange={onStatusChange} />
        </section>
      )}
    </div>
  );
}

export default AllBugsPage;
