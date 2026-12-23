import { useLocation } from 'react-router-dom';

function getPageTitle(pathname) {
  if (pathname === '/') return 'Dashboard';
  if (pathname === '/bugs') return 'All Bugs';
  if (pathname.startsWith('/bugs/')) return 'Bug Details';
  if (pathname === '/reports') return 'Reports';
  if (pathname === '/settings') return 'Settings';
  return 'ReproDesk';
}

function Header() {
  const { pathname } = useLocation();
  const pageTitle = getPageTitle(pathname);

  return (
    <header className="header">
      <div className="header-title">
        {pageTitle}
      </div>

      <div className="header-user">
        <div className="user-avatar">
          PS
        </div>
        <div className="user-info">
          <span className="user-name">Priyanshu</span>
          <span className="user-role">Software Engineer</span>
        </div>
      </div>
    </header>
  );
}

export default Header;
