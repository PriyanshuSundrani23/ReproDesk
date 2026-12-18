import Sidebar from './Sidebar.jsx';
import Header from './Header.jsx';
import './layout.css';

function AppLayout({ children, activePage, onNavigate }) {
  return (
    <div className="app-layout">
      <Sidebar activePage={activePage} onNavigate={onNavigate} />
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
