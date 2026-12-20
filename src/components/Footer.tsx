import React from 'react';
import type { AppPage } from '../types';
import { LogoMark } from './Logo';
import { IconRefresh } from './Icons';

interface FooterProps {
  onNavigate: (page: AppPage) => void;
  onOpenReset: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onOpenReset }) => (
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
            AI-assisted food redistribution ecosystem connecting restaurants,
            college canteens, and event organizers with verified nearby NGOs and
            shelters.
          </p>
        </div>

        <div>
          <h3 className="footer-heading">Platform</h3>
          <div className="footer-links">
            <button type="button" className="footer-link" onClick={() => onNavigate({ name: 'home' })}>Overview</button>
            <button type="button" className="footer-link" onClick={() => onNavigate({ name: 'find' })}>Find surplus food</button>
            <button type="button" className="footer-link" onClick={() => onNavigate({ name: 'donate' })}>Donate with AI</button>
            <button type="button" className="footer-link" onClick={() => onNavigate({ name: 'routes' })}>Route optimizer</button>
            <button type="button" className="footer-link" onClick={() => onNavigate({ name: 'donor-dashboard' })}>Donor dashboard</button>
            <button type="button" className="footer-link" onClick={() => onNavigate({ name: 'ngo-dashboard' })}>NGO dashboard</button>
            <button type="button" className="footer-link" onClick={() => onNavigate({ name: 'admin-dashboard' })}>Admin console</button>
          </div>
        </div>

        <div>
          <h3 className="footer-heading">Transparency &amp; safety</h3>
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-muted)', lineHeight: 1.55, marginBottom: 12 }}>
            FoodBridge and its AI photo analysis do not inspect, certify, or
            guarantee food safety. Donors remain responsible for local
            food-safety compliance. Demo simulations and rough environmental
            estimates are clearly flagged.
          </p>
          <button type="button" className="btn btn--secondary btn--sm" onClick={onOpenReset}>
            <IconRefresh size={14} /> Reset demo data
          </button>
        </div>
      </div>

      <div className="footer-bottom">
        <span>FoodBridge — Good food deserves another destination</span>
        <span>Donor contact privacy enforced until accepted</span>
      </div>
    </div>
  </footer>
);
