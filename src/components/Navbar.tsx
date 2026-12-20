import React, { useEffect, useState } from 'react';
import type { AppPage, UserProfile } from '../types';
import { LogoMark } from './Logo';
import { IconBell, IconClose, IconMenu, IconRefresh, IconUser } from './Icons';

interface NavbarProps {
  currentPage: AppPage;
  currentUser: UserProfile | null;
  availableCount: number;
  unreadNotifications: number;
  apiMode: 'sqlite-api' | 'local-demo';
  onNavigate: (page: AppPage) => void;
  onOpenNotifications: () => void;
  onOpenReset: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentPage,
  currentUser,
  availableCount,
  unreadNotifications,
  apiMode,
  onNavigate,
  onOpenNotifications,
  onOpenReset,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNav = (page: AppPage) => {
    setMenuOpen(false);
    onNavigate(page);
  };

  const rolePage: AppPage['name'] =
    currentUser?.role === 'admin'
      ? 'admin-dashboard'
      : currentUser?.role === 'ngo'
      ? 'ngo-dashboard'
      : 'donor-dashboard';

  const activeName = currentPage.name === 'detail' ? 'find' : currentPage.name;

  const navItems: Array<{ id: AppPage['name']; label: string }> = [
    { id: 'home', label: 'Overview' },
    { id: 'find', label: `Find (${availableCount})` },
    { id: 'donate', label: 'Donate AI' },
    { id: 'routes', label: 'Routes' },
    { id: rolePage, label: currentUser ? `${currentUser.role[0].toUpperCase()}${currentUser.role.slice(1)}` : 'Dashboards' },
    { id: 'impact', label: 'Impact' },
  ];

  return (
    <>
      <header className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
        <div className="container navbar-inner">
          <button type="button" className="brand-btn" onClick={() => handleNav({ name: 'home' })} aria-label="FoodBridge Home">
            <LogoMark size={34} />
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', lineHeight: 1.05 }}>
              <span className="brand-wordmark">FoodBridge</span>
              <span className="brand-sub">{apiMode === 'sqlite-api' ? 'SQLITE API · LIVE' : 'LOCAL DEMO MODE'}</span>
            </div>
          </button>

          <nav className="nav-links" aria-label="Main navigation">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                id={`nav-${item.id}`}
                className={`nav-link ${activeName === item.id || (item.id === rolePage && ['donor-dashboard', 'ngo-dashboard', 'admin-dashboard'].includes(activeName)) ? 'nav-link--active' : ''}`}
                onClick={() => handleNav({ name: item.id } as AppPage)}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="nav-actions">
            <button
              type="button"
              id="nav-notifications"
              className="icon-nav-btn"
              onClick={onOpenNotifications}
              aria-label={`Open live notification log (${unreadNotifications} unread)`}
            >
              <IconBell size={18} />
              {unreadNotifications > 0 && (
                <span className="notif-count-badge" aria-hidden="true">
                  {unreadNotifications > 9 ? '9+' : unreadNotifications}
                </span>
              )}
            </button>
            <button
              type="button"
              id="nav-auth"
              className="btn btn--secondary btn--sm btn--hide-mobile"
              onClick={() => handleNav({ name: 'auth' })}
            >
              <IconUser size={14} />
              {currentUser ? currentUser.role.toUpperCase() : 'Sign in'}
            </button>
            <button
              type="button"
              id="nav-reset-demo"
              className="icon-nav-btn btn--hide-mobile"
              onClick={onOpenReset}
              title="Reset sample demo data"
              aria-label="Reset demo data"
            >
              <IconRefresh size={16} />
            </button>
            <button
              type="button"
              className="nav-mobile-toggle"
              onClick={() => setMenuOpen((o) => !o)}
              aria-expanded={menuOpen}
              aria-label="Toggle navigation menu"
            >
              {menuOpen ? <IconClose size={20} /> : <IconMenu size={20} />}
            </button>
          </div>
        </div>
      </header>

      <div id="mobile-nav-menu" className={`mobile-menu ${menuOpen ? 'is-open' : ''}`} aria-hidden={!menuOpen}>
        {navItems.map((item) => (
          <button key={item.id} type="button" className={`nav-link ${activeName === item.id ? 'nav-link--active' : ''}`} onClick={() => handleNav({ name: item.id } as AppPage)}>
            {item.label}
          </button>
        ))}
        <button type="button" className="nav-link" onClick={() => handleNav({ name: 'donor-dashboard' })}>Donor dashboard</button>
        <button type="button" className="nav-link" onClick={() => handleNav({ name: 'ngo-dashboard' })}>NGO dashboard</button>
        <button type="button" className="nav-link" onClick={() => handleNav({ name: 'admin-dashboard' })}>Admin console</button>
        <button type="button" className="btn btn--lime btn--sm" style={{ marginTop: 6 }} onClick={() => handleNav({ name: 'auth' })}>
          {currentUser ? `Account: ${currentUser.orgName}` : 'Sign in / Switch role'}
        </button>
        <button type="button" className="btn btn--secondary btn--sm" onClick={() => { setMenuOpen(false); onOpenReset(); }}>
          <IconRefresh size={14} /> Reset demo data
        </button>
      </div>
    </>
  );
};
