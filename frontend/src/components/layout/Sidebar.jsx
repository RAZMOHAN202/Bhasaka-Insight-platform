import { Link, useLocation } from 'react-router-dom';

const navSections = [
  {
    title: 'Main',
    items: [
      {
        label: 'Dashboard',
        path: '/',
        icon: (
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="1" y="1" width="6" height="6" rx="1.5" fill="currentColor" opacity="0.7"/>
            <rect x="9" y="1" width="6" height="6" rx="1.5" fill="currentColor"/>
            <rect x="1" y="9" width="6" height="6" rx="1.5" fill="currentColor"/>
            <rect x="9" y="9" width="6" height="6" rx="1.5" fill="currentColor" opacity="0.7"/>
          </svg>
        ),
      },
      {
        label: 'Pages',
        path: '/pages',
        badge: 'Soon',
        icon: (
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M3 2a1 1 0 011-1h6l3 3v10a1 1 0 01-1 1H4a1 1 0 01-1-1V2z" stroke="currentColor" strokeWidth="1.2" fill="none"/>
            <path d="M9 1v3h3" stroke="currentColor" strokeWidth="1.2"/>
            <path d="M5 7h6M5 10h4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
          </svg>
        ),
      },
      {
        label: 'Crawls',
        path: '/crawls',
        badge: 'Soon',
        icon: (
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.2"/>
            <path d="M8 1.5C8 1.5 5 4 5 8s3 6.5 3 6.5" stroke="currentColor" strokeWidth="1.2"/>
            <path d="M1.5 8h13M2 5h12M2 11h12" stroke="currentColor" strokeWidth="1.2"/>
          </svg>
        ),
      },
    ],
  },
  {
    title: 'Insights',
    items: [
      {
        label: 'Reports',
        path: '/reports',
        badge: 'Soon',
        icon: (
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M2 12V4l4 3 2-4 2 5 2-2v6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        ),
      },
      {
        label: 'Analytics',
        path: '/analytics',
        badge: 'Soon',
        icon: (
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="1" y="9" width="3" height="5" rx="1" fill="currentColor" opacity="0.6"/>
            <rect x="6" y="5" width="3" height="9" rx="1" fill="currentColor"/>
            <rect x="11" y="2" width="3" height="12" rx="1" fill="currentColor" opacity="0.6"/>
          </svg>
        ),
      },
    ],
  },
  {
    title: 'System',
    items: [
      {
        label: 'Settings',
        path: '/settings',
        icon: (
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <circle cx="8" cy="8" r="2.5" stroke="currentColor" strokeWidth="1.2"/>
            <path d="M8 1v2M8 13v2M1 8h2M13 8h2M2.93 2.93l1.41 1.41M11.66 11.66l1.41 1.41M2.93 13.07l1.41-1.41M11.66 4.34l1.41-1.41" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
          </svg>
        ),
      },
    ],
  },
];

const Sidebar = ({ isOpen, onClose }) => {
  const location = useLocation();

  const sidebarBase = `
    fixed top-0 left-0 z-30 h-full bg-surface-white flex flex-col
    transition-transform duration-300 ease-in-out
  `;
  const sidebarStyle = {
    width: 'var(--sidebar-width)',
    paddingTop: 'var(--nav-height)',
    borderRight: '1px solid var(--border)',
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/20 lg:hidden backdrop-blur-sm"
          onClick={onClose}
        />
      )}

      <aside
        className={`${sidebarBase} ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
        style={sidebarStyle}
      >
        <div className="flex-1 overflow-y-auto py-4 px-3">
          {navSections.map((section) => (
            <div key={section.title} className="mb-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-secondary px-3 mb-1.5">
                {section.title}
              </p>
              <ul className="space-y-0.5 list-none p-0 m-0">
                {section.items.map((item) => {
                  const active = location.pathname === item.path;
                  return (
                    <li key={item.path}>
                      <Link
                        to={item.path}
                        onClick={onClose}
                        className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium no-underline transition-all duration-150 ${
                          active
                            ? 'bg-gray-100 text-ink'
                            : 'text-ink-secondary hover:bg-gray-50 hover:text-ink'
                        }`}
                      >
                        <span className={active ? 'text-ink' : 'text-ink-secondary'}>
                          {item.icon}
                        </span>
                        <span className="flex-1">{item.label}</span>
                        {item.badge && (
                          <span className="text-xs font-semibold px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                            {item.badge}
                          </span>
                        )}
                        {active && (
                          <span
                            className="w-1 h-1 rounded-full flex-shrink-0"
                            style={{ background: 'var(--grad)' }}
                          />
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom: version badge */}
        <div className="p-4 border-t" style={{ borderColor: 'var(--border)' }}>
          <div className="flex items-center gap-2">
            <div
              className="w-6 h-6 rounded flex items-center justify-center text-white text-xs flex-shrink-0"
              style={{ background: 'var(--grad)' }}
            >
              A
            </div>
            <div>
              <p className="text-xs font-semibold text-ink leading-none">AEM Insight</p>
              <p className="text-xs text-ink-secondary leading-none mt-0.5">v1.0.0-alpha</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
