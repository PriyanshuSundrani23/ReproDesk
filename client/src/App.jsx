import { useEffect, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import AllBugsPage from './pages/AllBugsPage.jsx';
import BugDetailsPage from './pages/BugDetailsPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';
import ReportsPage from './pages/ReportsPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import { createBug, deleteBug, fetchBugs, updateBug } from './services/bugService.js';

function App() {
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

  const handleAddBug = async (newBugData) => {
    try {
      const createdBug = await createBug(newBugData);
      setBugs((prevBugs) => [createdBug, ...prevBugs]);
    } catch (err) {
      console.error('Failed to create bug:', err);
    }
  };

  const handleStatusChange = async (bugId, status) => {
    try {
      const updatedBug = await updateBug(bugId, { status });
      setBugs((prevBugs) => prevBugs.map((bug) => (
        bug.id === bugId ? updatedBug : bug
      )));
    } catch (err) {
      console.error('Failed to update bug status:', err);
    }
  };

  const handleUpdateBug = async (bugId, data) => {
    const updatedBug = await updateBug(bugId, data);
    setBugs((prevBugs) => prevBugs.map((bug) => (
      bug.id === bugId ? updatedBug : bug
    )));
    return updatedBug;
  };

  const handleDeleteBug = async (bugId) => {
    await deleteBug(bugId);
    setBugs((prevBugs) => prevBugs.filter((bug) => bug.id !== bugId));
  };

  return (
    <AppLayout>
      <Routes>
        <Route
          path="/"
          element={
            <DashboardPage
              bugs={bugs}
              isLoading={isLoading}
              error={error}
              onCreateBug={handleAddBug}
            />
          }
        />
        <Route
          path="/bugs"
          element={
            <AllBugsPage
              bugs={bugs}
              isLoading={isLoading}
              error={error}
              onStatusChange={handleStatusChange}
            />
          }
        />
        <Route
          path="/bugs/:id"
          element={
            <BugDetailsPage
              onUpdateBug={handleUpdateBug}
              onDeleteBug={handleDeleteBug}
            />
          }
        />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </AppLayout>
  );
}

export default App;
