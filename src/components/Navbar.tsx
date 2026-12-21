import React, { useEffect, useState } from 'react';
import type { AppPage, CityId, UserProfile } from '../types';
import { CITY_LIST, getCityConfig } from '../data/cities';
import { LogoMark } from './Logo';
import {
  IconBell,
  IconClose,
  IconMapPin,
  IconMenu,
  IconRefresh,
  IconUser,
} from './Icons';

interface NavbarProps {
  currentPage: AppPage;
  currentUser: UserProfile | null;
  selectedCity: CityId;
  availableCount: number;
  unreadNotifications: number;
  apiMode: 'sqlite-api' | 'local-demo';
  onCityChange: (city: CityId) => void;
  onNavigate: (page: AppPage) => void;
  onOpenNotifications: () => void;
  onOpenReset: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentPage,
  currentUser,
  selectedCity,
  availableCount,
  unreadNotifications,
  apiMode,
  onCityChange,
  onNavigate,
  onOpenNotifications,
  onOpenReset,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const cityConfig = getCityConfig(selectedCity);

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

  const handleCitySelect = (nextCity: CityId) => {
    if (nextCity === selectedCity) return;
    setMenuOpen(false);
    onCityChange(nextCity);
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
    { id: 'find', label: `Find (${availableCount})` },
    { id: 'donate', label: 'Donate' },
    { id: 'campaigns', label: 'Support' },
    { id: 'routes', label: 'Routes' },
    { id: 'impact', label: 'Impact' },
  ];

  return (
    <>
      <div className="demo-strip" role="note" aria-label="Demo status notice">
        <span className="demo-strip-badge">
          {apiMode === 'sqlite-api' ? 'Local server demo' : 'Browser demo'}
        </span>
        <span>
          <strong>Sample data ({cityConfig.label}):</strong> surplus rescue
          listings, NGOs, alerts, demo pickup codes, routes, and estimates are
          simulated — not a live ordering or delivery service.
        </span>
      </div>

      <header className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
        <div className="container navbar-inner">
          <div className="navbar-left">
            <button
              type="button"
              className="brand-btn"
              onClick={() => handleNav({ name: 'home' })}
              aria-label="FoodBridge Home"
            >
              <LogoMark size={34} />
              <div className="brand-text-wrap">
                <span className="brand-wordmark">FoodBridge</span>
                <span className="brand-sub">Based in Bengaluru · Demo</span>
              </div>
            </button>

            <div
              className="city-selector-pill"
              title="Choose a demo city — updates sample listings, areas, and NGO examples (not a live network)"
            >
              <IconMapPin size={14} className="city-selector-icon" />
              <label htmlFor="header-city-select" className="sr-only">
                Choose demo city (sample data only)
              </label>
              <select
                id="header-city-select"
                className="city-selector-native"
                value={selectedCity}
                onChange={(e) => handleCitySelect(e.target.value as CityId)}
                aria-label="Choose demo city (sample data only)"
              >
                {CITY_LIST.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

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
              title={`Restore original ${cityConfig.label} sample listings and counters`}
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
        <div className="mobile-city-note">
          <strong>Demo city: {cityConfig.label}</strong>
          <span>Switching cities changes sample listings and NGO examples — not a live network.</span>
          <div className="chip-bar" role="group" aria-label="Switch demo city">
            {CITY_LIST.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`filter-chip ${selectedCity === c.id ? 'is-active' : ''}`}
                onClick={() => handleCitySelect(c.id)}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>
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
          <IconRefresh size={14} /> Reset {cityConfig.label} demo data
        </button>
      </div>
    </>
  );
};
