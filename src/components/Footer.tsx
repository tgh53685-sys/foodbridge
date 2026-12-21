import React from 'react';
import type { AppPage } from '../types';
import { LogoMark } from './Logo';
import { IconRefresh } from './Icons';

interface FooterProps {
  cityLabel: string;
  onNavigate: (page: AppPage) => void;
  onOpenReset: () => void;
}

export const Footer: React.FC<FooterProps> = ({ cityLabel, onNavigate, onOpenReset }) => (
  <footer className="footer">
    <div className="container">
      <div className="footer-grid">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <LogoMark size={34} />
            <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.22rem', fontWeight: 700, color: '#F2F7F3' }}>
              FoodBridge
            </span>
          </div>
          <p className="footer-desc">
            College hackathon demo based in Bengaluru, helping cafés,
            restaurants, college canteens, and event organisers donate safe
            surplus food to nearby NGOs, shelters, and community kitchens.
            Currently viewing <strong>{cityLabel}</strong> sample data
            (Bengaluru, Delhi, and Mumbai demo sets available in the header).
          </p>
        </div>

        <div>
          <h3 className="footer-heading">Explore</h3>
          <div className="footer-links">
            <button type="button" className="footer-link" onClick={() => onNavigate({ name: 'home' })}>Home</button>
            <button type="button" className="footer-link" onClick={() => onNavigate({ name: 'find' })}>Find surplus food</button>
            <button type="button" className="footer-link" onClick={() => onNavigate({ name: 'donate' })}>Donate surplus</button>
            <button type="button" className="footer-link" onClick={() => onNavigate({ name: 'campaigns' })}>Campaigns &amp; kits</button>
            <button type="button" className="footer-link" onClick={() => onNavigate({ name: 'routes' })}>Pickup order</button>
            <button type="button" className="footer-link" onClick={() => onNavigate({ name: 'impact' })}>Impact estimates</button>
            <button type="button" className="footer-link" onClick={() => onNavigate({ name: 'donor-dashboard' })}>Donor view</button>
            <button type="button" className="footer-link" onClick={() => onNavigate({ name: 'ngo-dashboard' })}>NGO view</button>
            <button type="button" className="footer-link" onClick={() => onNavigate({ name: 'admin-dashboard' })}>Admin demo view</button>
          </div>
        </div>

        <div>
          <h3 className="footer-heading">Food safety &amp; demo note</h3>
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-on-dark-muted)', lineHeight: 1.55, marginBottom: 12 }}>
            FoodBridge is a surplus food rescue coordination prototype — not a
            tiffin, ordering, or delivery service. It does not inspect, certify,
            or guarantee food safety; donors remain responsible for following
            local rules. Listings, NGOs, demo verification tags, alerts, pickup
            codes, routes, and impact numbers are sample/demo data only.
          </p>
          <button type="button" className="btn btn--secondary btn--sm" onClick={onOpenReset}>
            <IconRefresh size={14} /> Reset {cityLabel} demo
          </button>
        </div>
      </div>

      <div className="footer-bottom">
        <span>FoodBridge — Based in Bengaluru · Demo cities: Bengaluru, Delhi, Mumbai</span>
        <span>Donor contact privacy enforced until claimed</span>
      </div>
    </div>
  </footer>
);
