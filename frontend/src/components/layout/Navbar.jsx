import { Link, useLocation } from 'react-router-dom';

const NavLogo = () => (
  <Link to="/" className="flex items-center gap-2.5 no-underline">
    <div
      className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
      style={{ background: 'var(--grad)' }}
    >
      A
    </div>
    <div>
      <span className="font-display text-base text-ink leading-none block">AEM Insight</span>
      <span className="text-xs text-ink-secondary leading-none">Platform</span>
    </div>
  </Link>
);

// ✅ UPDATED NavActions
const NavActions = ({ user, role }) => {
  const email = user?.email || '';
  const initial = email ? email.charAt(0).toUpperCase() : 'U';

  return (
    <div className="flex items-center gap-3">
      {/* Search */}
      <button className="btn-ghost text-sm hidden sm:flex items-center gap-1.5">
        <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
          <path d="M10 6.5C10 8.433 8.433 10 6.5 10C4.567 10 3 8.433 3 6.5C3 4.567 4.567 3 6.5 3C8.433 3 10 4.567 10 6.5ZM9.36 10.07A5.5 5.5 0 1 1 10.07 9.36L13 12.29L12.29 13L9.36 10.07Z" fill="currentColor" fillRule="evenodd" clipRule="evenodd"/>
        </svg>
        Search
      </button>

      {/* ✅ Role Badge */}
      {role && (
        <span className="px-2 py-1 text-xs font-semibold bg-gray-200 rounded">
          {role.toUpperCase()} Console
        </span>
      )}

      {/* ✅ Email */}
      {email && (
        <span className="text-sm text-ink-secondary hidden sm:block">
          {email}
        </span>
      )}

      {/* ✅ Avatar */}
      <div
        className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-semibold flex-shrink-0 cursor-pointer"
        style={{ background: 'var(--grad)' }}
        title={email}
      >
        {initial}
      </div>
    </div>
  );
};

// ✅ Navbar updated to receive props
const Navbar = ({ onMenuToggle, user, role }) => {
  const location = useLocation();

  const navLinks = [
    { label: 'Dashboard', path: '/' },
    { label: 'Pages', path: '/pages' },
    { label: 'Crawls', path: '/crawls' },
    { label: 'Reports', path: '/reports' },
  ];

  return (
    <header
      className="fixed top-0 left-0 right-0 z-40 bg-surface-white"
      style={{
        height: 'var(--nav-height)',
        borderBottom: '1px solid var(--border)',
        boxShadow: '0 1px 0 rgba(10,10,15,0.04)',
      }}
    >
      <div className="h-full px-4 lg:px-6 flex items-center justify-between gap-4">
        {/* Left */}
        <div className="flex items-center gap-3">
          <button
            className="lg:hidden p-1.5 rounded-md text-ink-secondary hover:bg-gray-100 transition-colors"
            onClick={onMenuToggle}
            aria-label="Toggle sidebar"
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </button>
          <NavLogo />
        </div>

        {/* Center */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => {
            const active = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors no-underline ${
                  active
                    ? 'bg-gray-100 text-ink'
                    : 'text-ink-secondary hover:text-ink hover:bg-gray-50'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right */}
        <NavActions user={user} role={role} />
      </div>
    </header>
  );
};

export default Navbar;