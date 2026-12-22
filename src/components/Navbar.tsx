import React, { useEffect, useRef, useState } from 'react';
import type { AppPage, CityId, UserProfile } from '../types';
import { CITY_LIST, getCityConfig } from '../data/cities';
import { LogoMark } from './Logo';
import {
  IconBell,
  IconChevronDown,
  IconClose,
  IconMapPin,
  IconMenu,
  IconRefresh,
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
  onQuickDonate: () => void;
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
  onQuickDonate,
  onOpenNotifications,
  onOpenReset,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [donateOpen, setDonateOpen] = useState(false);
  const [sponsorSubOpen, setSponsorSubOpen] = useState(false);
  const donateWrapRef = useRef<HTMLDivElement | null>(null);
  const cityConfig = getCityConfig(selectedCity);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!donateOpen) return;
    const onClickOutside = (e: MouseEvent) => {
      if (donateWrapRef.current && !donateWrapRef.current.contains(e.target as Node)) {
        setDonateOpen(false);
        setSponsorSubOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDonateOpen(false);
        setSponsorSubOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      window.removeEventListener('keydown', onKey);
    };
  }, [donateOpen]);

  const handleNav = (page: AppPage) => {
    setMenuOpen(false);
    setDonateOpen(false);
    setSponsorSubOpen(false);
    onNavigate(page);
  };

  const handleCitySelect = (nextCity: CityId) => {
    if (nextCity === selectedCity) return;
    setMenuOpen(false);
    onCityChange(nextCity);
  };

  const activeName =
    currentPage.name === 'detail'
      ? 'find'
      : currentPage.name === 'campaign-detail'
      ? 'campaigns'
      : currentPage.name;

  return (
    <>
      <div className="demo-strip" role="note" aria-label="Demo status notice">
        <span className="demo-strip-badge">
          {apiMode === 'sqlite-api' ? 'Prototype demo' : 'Interactive demo'}
        </span>
        <span>
          <strong>Sample data ({cityConfig.label}):</strong> campaigns, supporters, organisations,
          and impact figures are fictional demo content — no real payments are collected.
        </span>
      </div>

      <header className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
        <div className="container navbar-inner">
          <div className="navbar-left">
            <button
              type="button"
              className="brand-btn"
              onClick={() => handleNav({ name: 'home' })}
              aria-label="SAATH Community Support Network Home"
            >
              <LogoMark size={36} />
              <div className="brand-text-wrap">
                <span className="brand-wordmark">SAATH</span>
                <span className="brand-sub">Community Support Network</span>
              </div>
            </button>

            <div
              className="city-selector-pill"
              title="Choose a demo city — updates sample campaigns, neighbourhoods, and supporters"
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
            <button
              type="button"
              id="nav-home"
              className={`nav-link ${activeName === 'home' ? 'nav-link--active' : ''}`}
              onClick={() => handleNav({ name: 'home' })}
              aria-current={activeName === 'home' ? 'page' : undefined}
            >
              Home
            </button>
            <button
              type="button"
              id="nav-campaigns"
              className={`nav-link ${activeName === 'campaigns' ? 'nav-link--active' : ''}`}
              onClick={() => handleNav({ name: 'campaigns', initialCategory: 'all' })}
              aria-current={activeName === 'campaigns' ? 'page' : undefined}
            >
              Campaigns
            </button>

            {/* Accessible Donate dropdown menu with nested Sponsor a campaign submenu */}
            <div className="nav-dropdown-wrap" ref={donateWrapRef}>
              <button
                type="button"
                id="nav-donate-menu"
                className={`nav-link nav-dropdown-trigger ${donateOpen || activeName === 'donate' || activeName === 'find' || activeName === 'featured-recognition' ? 'nav-link--active' : ''}`}
                aria-expanded={donateOpen}
                aria-haspopup="menu"
                onClick={() => {
                  setDonateOpen((o) => {
                    if (o) setSponsorSubOpen(false);
                    return !o;
                  });
                }}
              >
                Donate <IconChevronDown size={14} />
              </button>
              {donateOpen && (
                <div className="nav-dropdown-panel" role="menu" aria-label="Ways to donate">
                  <button
                    type="button"
                    role="menuitem"
                    id="menu-quick-donation"
                    className="nav-dropdown-item"
                    onClick={() => {
                      setDonateOpen(false);
                      setSponsorSubOpen(false);
                      onQuickDonate();
                    }}
                  >
                    <strong>Quick Donation (demo)</strong>
                    <span>Flexible money support — no real charge</span>
                  </button>

                  {/* Nested submenu: Sponsor a campaign -> Optional featured recognition */}
                  <div
                    className="nav-submenu-wrap"
                    onMouseEnter={() => setSponsorSubOpen(true)}
                  >
                    <button
                      type="button"
                      role="menuitem"
                      id="menu-sponsor-campaign"
                      className="nav-dropdown-item nav-submenu-trigger"
                      aria-expanded={sponsorSubOpen}
                      aria-haspopup="menu"
                      onClick={() => setSponsorSubOpen((s) => !s)}
                    >
                      <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                        <strong>Sponsor a campaign</strong>
                        <span aria-hidden="true" style={{ fontSize: '0.85rem', color: 'var(--coral-600)' }}>▸</span>
                      </span>
                      <span>Packages &amp; optional featured recognition</span>
                    </button>
                    {sponsorSubOpen && (
                      <div className="nav-submenu-panel" role="menu" aria-label="Sponsor a campaign options">
                        <button
                          type="button"
                          role="menuitem"
                          id="submenu-choose-campaign"
                          className="nav-dropdown-item"
                          onClick={() => handleNav({ name: 'campaigns', initialCategory: 'all' })}
                        >
                          <strong>Choose a campaign / package</strong>
                          <span>Food, groceries, clothing, school &amp; health kits</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          id="submenu-featured-recognition"
                          className="nav-dropdown-item"
                          onClick={() => handleNav({ name: 'featured-recognition' })}
                        >
                          <strong>Optional featured recognition</strong>
                          <span>Secondary thank-you page &amp; consent controls</span>
                        </button>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    role="menuitem"
                    className="nav-dropdown-item"
                    onClick={() => handleNav({ name: 'campaigns', initialCategory: 'food_relief' })}
                  >
                    <strong>Sponsor a Community Meal</strong>
                    <span>Shared warm batches &amp; food relief</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className="nav-dropdown-item"
                    onClick={() => handleNav({ name: 'campaigns', initialCategory: 'clothing_toys' })}
                  >
                    <strong>Clothing and Toy Drive</strong>
                    <span>Clean, sorted everyday wear &amp; books</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className="nav-dropdown-item"
                    onClick={() => handleNav({ name: 'donate' })}
                  >
                    <strong>Post Surplus Food</strong>
                    <span>Coordinate bulk kitchen trays ({availableCount} open)</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className="nav-dropdown-item"
                    onClick={() => handleNav({ name: 'campaigns', initialCategory: 'all' })}
                  >
                    <strong>Explore All Campaigns</strong>
                    <span>Groceries, education, health &amp; more</span>
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              id="nav-volunteer"
              className={`nav-link ${activeName === 'volunteer' ? 'nav-link--active' : ''}`}
              onClick={() => handleNav({ name: 'volunteer' })}
              aria-current={activeName === 'volunteer' ? 'page' : undefined}
            >
              Volunteer
            </button>
            <button
              type="button"
              id="nav-impact"
              className={`nav-link ${activeName === 'impact' ? 'nav-link--active' : ''}`}
              onClick={() => handleNav({ name: 'impact' })}
              aria-current={activeName === 'impact' ? 'page' : undefined}
            >
              Impact
            </button>
          </nav>

          <div className="nav-actions">
            <button
              type="button"
              id="nav-notifications"
              className="icon-nav-btn"
              onClick={onOpenNotifications}
              aria-label={`Open demo activity log (${unreadNotifications} unread)`}
              title="Simulated activity log (no real SMS sent)"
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
              id="nav-quick-donate-btn"
              className="btn btn--coral btn--sm btn--hide-mobile"
              onClick={onQuickDonate}
            >
              Donate now
            </button>
            <button
              type="button"
              id="nav-reset-demo"
              className="btn btn--ghost btn--sm btn--hide-mobile"
              onClick={onOpenReset}
              title={`Restore original ${cityConfig.label} demo data`}
            >
              <IconRefresh size={14} />
              Reset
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
          <span>Switching cities changes fictional sample campaigns and community drives.</span>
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
        <button type="button" className="nav-link" onClick={() => handleNav({ name: 'home' })}>Home</button>
        <button type="button" className="nav-link" onClick={() => handleNav({ name: 'campaigns', initialCategory: 'all' })}>Explore Campaigns</button>
        <button type="button" className="nav-link" onClick={() => { setMenuOpen(false); onQuickDonate(); }}>Quick Donation (demo)</button>
        <div className="mobile-submenu-group">
          <span className="mobile-submenu-label">Donate → Sponsor a campaign</span>
          <button type="button" className="nav-link" onClick={() => handleNav({ name: 'campaigns', initialCategory: 'all' })}>Choose a package / sponsor</button>
          <button type="button" className="nav-link" onClick={() => handleNav({ name: 'featured-recognition' })}>Optional featured recognition</button>
        </div>
        <button type="button" className="nav-link" onClick={() => handleNav({ name: 'campaigns', initialCategory: 'food_relief' })}>Sponsor a Community Meal</button>
        <button type="button" className="nav-link" onClick={() => handleNav({ name: 'campaigns', initialCategory: 'clothing_toys' })}>Clothing &amp; Toy Drive</button>
        <button type="button" className="nav-link" onClick={() => handleNav({ name: 'volunteer' })}>Volunteer</button>
        <button type="button" className="nav-link" onClick={() => handleNav({ name: 'impact' })}>Community Impact</button>
        <button type="button" className="nav-link" onClick={() => handleNav({ name: 'find' })}>Browse Surplus Food ({availableCount})</button>
        <button type="button" className="nav-link" onClick={() => handleNav({ name: 'donate' })}>Post Surplus Food</button>
        <button type="button" className="nav-link" onClick={() => handleNav({ name: 'auth' })}>
          {currentUser ? `Role: ${currentUser.orgName}` : 'Demo role views (Donor / NGO / Admin)'}
        </button>
        <button type="button" className="btn btn--coral btn--sm" style={{ marginTop: 6 }} onClick={() => { setMenuOpen(false); onQuickDonate(); }}>
          Donate now (demo)
        </button>
        <button type="button" className="btn btn--secondary btn--sm" onClick={() => { setMenuOpen(false); onOpenReset(); }}>
          <IconRefresh size={14} /> Reset {cityConfig.label} demo data
        </button>
      </div>
    </>
  );
};
