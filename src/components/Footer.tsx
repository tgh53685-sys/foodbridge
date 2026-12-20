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
            College hackathon demo helping canteens, restaurants, and events
            share surplus food with nearby NGOs and shelters.
          </p>
        </div>

        <div>
          <h3 className="footer-heading">Explore</h3>
          <div className="footer-links">
            <button type="button" className="footer-link" onClick={() => onNavigate({ name: 'home' })}>Home</button>
            <button type="button" className="footer-link" onClick={() => onNavigate({ name: 'find' })}>Find food</button>
            <button type="button" className="footer-link" onClick={() => onNavigate({ name: 'donate' })}>Donate food</button>
            <button type="button" className="footer-link" onClick={() => onNavigate({ name: 'routes' })}>Pickup order</button>
            <button type="button" className="footer-link" onClick={() => onNavigate({ name: 'impact' })}>Impact estimates</button>
            <button type="button" className="footer-link" onClick={() => onNavigate({ name: 'donor-dashboard' })}>Donor view</button>
            <button type="button" className="footer-link" onClick={() => onNavigate({ name: 'ngo-dashboard' })}>NGO view</button>
            <button type="button" className="footer-link" onClick={() => onNavigate({ name: 'admin-dashboard' })}>Admin view</button>
          </div>
        </div>

        <div>
          <h3 className="footer-heading">Food safety &amp; demo note</h3>
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-on-dark-muted)', lineHeight: 1.55, marginBottom: 12 }}>
            FoodBridge does not inspect, certify, or guarantee food safety.
            Donors remain responsible for following local food-safety rules.
            Sample listings, SMS alerts, pickup codes, routes, and impact
            numbers are clearly labeled demo data.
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
