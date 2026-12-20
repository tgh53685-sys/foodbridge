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

  const activeName = currentPage.name === 'detail' ? 'find' : currentPage.name;
  const roleDashboardPage: AppPage['name'] | null = currentUser
    ? currentUser.role === 'admin'
      ? 'admin-dashboard'
      : currentUser.role === 'ngo'
      ? 'ngo-dashboard'
      : 'donor-dashboard'
    : null;

  const navItems: Array<{ id: AppPage['name']; label: string }> = [
    { id: 'home', label: 'Home' },
    { id: 'find', label: `Find food (${availableCount})` },
    { id: 'donate', label: 'Donate food' },
    { id: 'routes', label: 'Pickup order' },
    { id: 'impact', label: 'Impact' },
  ];

  return (
    <>
      <div className="demo-strip" role="note" aria-label="Demo status notice">
        <span className="demo-strip-badge">
          {apiMode === 'sqlite-api' ? 'Local server demo' : 'Browser demo'}
        </span>
        <span>
          <strong>Sample data:</strong> listings, impact numbers, SMS alerts,
          pickup codes (OTP), and routes are simulated.
        </span>
      </div>

      <header className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
        <div className="container navbar-inner">
          <button
            type="button"
            className="brand-btn"
            onClick={() => handleNav({ name: 'home' })}
            aria-label="FoodBridge Home"
          >
            <LogoMark size={36} />
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', lineHeight: 1.05 }}>
              <span className="brand-wordmark">FoodBridge</span>
              <span className="brand-sub">Hackathon demo</span>
            </div>
          </button>

          <nav className="nav-links" aria-label="Main navigation">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                id={`nav-${item.id}`}
                className={`nav-link ${activeName === item.id ? 'nav-link--active' : ''}`}
                onClick={() => handleNav({ name: item.id } as AppPage)}
                aria-current={activeName === item.id ? 'page' : undefined}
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
              aria-label={`Open simulated alert log (${unreadNotifications} unread)`}
              title="Simulated alert log (no real SMS sent)"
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
              onClick={() =>
                handleNav(roleDashboardPage ? { name: roleDashboardPage } : { name: 'auth' })
              }
            >
              <IconUser size={14} />
              {currentUser ? `${currentUser.role[0].toUpperCase()}${currentUser.role.slice(1)} view` : 'Sign in'}
            </button>
            <button
              type="button"
              id="nav-reset-demo"
              className="btn btn--ghost btn--sm btn--hide-mobile"
              onClick={onOpenReset}
              title="Restore original sample listings and counters"
            >
              <IconRefresh size={14} />
              Reset demo
            </button>
            <button
              type="button"
              className="nav-mobile-toggle"
              onClick={() => setMenuOpen((o) => !o)}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-menu"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {menuOpen ? <IconClose size={20} /> : <IconMenu size={20} />}
            </button>
          </div>
        </div>
      </header>

      <div id="mobile-nav-menu" className={`mobile-menu ${menuOpen ? 'is-open' : ''}`} aria-hidden={!menuOpen}>
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`nav-link ${activeName === item.id ? 'nav-link--active' : ''}`}
            onClick={() => handleNav({ name: item.id } as AppPage)}
          >
            {item.label}
          </button>
        ))}
        <button type="button" className="nav-link" onClick={() => handleNav({ name: 'donor-dashboard' })}>Donor dashboard</button>
        <button type="button" className="nav-link" onClick={() => handleNav({ name: 'ngo-dashboard' })}>NGO dashboard</button>
        <button type="button" className="nav-link" onClick={() => handleNav({ name: 'admin-dashboard' })}>Admin console</button>
        <button type="button" className="btn btn--primary btn--sm" style={{ marginTop: 6 }} onClick={() => handleNav({ name: 'auth' })}>
          {currentUser ? `Account: ${currentUser.orgName}` : 'Sign in / Switch demo role'}
        </button>
        <button type="button" className="btn btn--secondary btn--sm" onClick={() => { setMenuOpen(false); onOpenReset(); }}>
          <IconRefresh size={14} /> Reset demo data
        </button>
      </div>
    </>
  );
};
