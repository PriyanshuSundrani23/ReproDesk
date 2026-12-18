import { useEffect, useState } from 'react';
import AppLayout from './components/layout/AppLayout.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import AllBugsPage from './pages/AllBugsPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';
import ReportsPage from './pages/ReportsPage.jsx';
import { fetchBugs } from './Services/bugService.js';

function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const [bugs, setBugs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isCancelled = false;

    const loadBugs = async () => {
      try {
        const fetchedBugs = await fetchBugs();

        if (!isCancelled) {
          setBugs(fetchedBugs);
        }
      } catch (err) {
        if (!isCancelled) {
          setError(err.message);
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    loadBugs();

    return () => {
      isCancelled = true;
    };
  }, []);

  const handleAddBug = (newBugData) => {
    const nextIdNumber = bugs.length > 0
      ? Math.max(...bugs.map(
        (b) => parseInt(b.id.replace('BUG-', ''), 10) || 100
      )) + 1
      : 101;

    const today = new Date().toISOString().split('T')[0];

    const newBug = {
      id: `BUG-${nextIdNumber}`,
      title: newBugData.title,
      description: newBugData.description,
      priority: newBugData.priority,
      status: 'Open',
      createdAt: today,
    };

    setBugs((prevBugs) => [newBug, ...prevBugs]);
  };

  const handleStatusChange = (bugId, status) => {
    setBugs((prevBugs) => prevBugs.map((bug) => (
      bug.id === bugId ? { ...bug, status } : bug
    )));
  };

  let page = (
    <DashboardPage
      bugs={bugs}
      isLoading={isLoading}
      error={error}
      onCreateBug={handleAddBug}
    />
  );

  if (activePage === 'all-bugs') {
    page = (
      <AllBugsPage
        bugs={bugs}
        isLoading={isLoading}
        error={error}
        onStatusChange={handleStatusChange}
      />
    );
  } else if (activePage === 'settings') {
    page = <SettingsPage />;
  } else if (activePage === 'reports') {
    page = <ReportsPage />;
  }

  return (
    <AppLayout activePage={activePage} onNavigate={setActivePage}>
      {page}
    </AppLayout>
  );
}

export default App;
