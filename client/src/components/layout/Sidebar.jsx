const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'all-bugs', label: 'All Bugs' },
  { id: 'settings', label: 'Settings' },
  { id: 'reports', label: 'Reports' },
];

function Sidebar({ activePage, onNavigate }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <h2>ReproDesk</h2>
        <span>Issue Management</span>
      </div>

      <nav>
        <ul className="sidebar-nav">
          {NAV_ITEMS.map((item) => (
            <li
              key={item.id}
              className={item.id === activePage ? 'nav-item active' : 'nav-item'}
              onClick={() => onNavigate(item.id)}
            >
              {item.label}
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}

export default Sidebar;
