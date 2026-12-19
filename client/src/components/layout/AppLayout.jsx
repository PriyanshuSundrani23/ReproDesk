import Sidebar from './Sidebar.jsx';
import Header from './Header.jsx';
import './layout.css';

function AppLayout({ children }) {
  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-wrapper">
        <Header />
        <main className="main-content">
          {children}
        </main>
      </div>
    </div>
  );
}

export default AppLayout;
