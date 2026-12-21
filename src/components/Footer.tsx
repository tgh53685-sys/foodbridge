import React from 'react';
import type { AppPage } from '../types';
import { LogoMark } from './Logo';
import { IconRefresh } from './Icons';

interface FooterProps {
  cityLabel: string;
  onNavigate: (page: AppPage) => void;
  onQuickDonate: () => void;
  onOpenReset: () => void;
}

export const Footer: React.FC<FooterProps> = ({ cityLabel, onNavigate, onQuickDonate, onOpenReset }) => (
  <footer className="footer">
    <div className="container">
      <div className="footer-grid">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <LogoMark size={36} />
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 700, color: '#FBF7F0', lineHeight: 1.05 }}>
                SAATH
              </div>
              <div style={{ fontSize: '0.68rem', letterSpacing: '0.06em', textTransform: 'uppercase', color: 'rgba(251,247,240,0.72)' }}>
                Community Support Network
              </div>
            </div>
          </div>
          <p className="footer-desc">
            A student-built nonprofit prototype connecting neighbours, volunteers,
            and local organisations around food relief, dry groceries, clothing drives,
            education supplies, health awareness, and dignified mutual support.
            Currently showing <strong>{cityLabel}</strong> fictional sample data.
          </p>
        </div>

        <div>
          <h3 className="footer-heading">Explore SAATH</h3>
          <div className="footer-links">
            <button type="button" className="footer-link" onClick={() => onNavigate({ name: 'home' })}>Home</button>
            <button type="button" className="footer-link" onClick={() => onNavigate({ name: 'campaigns', initialCategory: 'all' })}>Explore campaigns</button>
            <button type="button" className="footer-link" onClick={onQuickDonate}>Quick donation (demo)</button>
            <button type="button" className="footer-link" onClick={() => onNavigate({ name: 'volunteer' })}>Volunteer opportunities</button>
            <button type="button" className="footer-link" onClick={() => onNavigate({ name: 'impact' })}>Community impact (demo)</button>
            <button type="button" className="footer-link" onClick={() => onNavigate({ name: 'find' })}>Surplus food listings</button>
            <button type="button" className="footer-link" onClick={() => onNavigate({ name: 'donate' })}>Post surplus food</button>
            <button type="button" className="footer-link" onClick={() => onNavigate({ name: 'auth' })}>Role demo views</button>
          </div>
        </div>

        <div>
          <h3 className="footer-heading">Transparency &amp; demo limits</h3>
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-on-dark-muted)', lineHeight: 1.58, marginBottom: 12 }}>
            This is an interactive prototype — not a registered charity or live payment
            platform. Campaigns, partners, supporters, stories, and impact figures are
            fictional demo content. No real payments or tax receipts are processed.
            For food relief, SAATH does not inspect, certify, or guarantee food safety;
            donors remain responsible for local rules.
          </p>
          <button type="button" className="btn btn--secondary btn--sm" onClick={onOpenReset}>
            <IconRefresh size={14} /> Reset {cityLabel} demo
          </button>
        </div>
      </div>

      <div className="footer-bottom">
        <span>SAATH · Community Support Network — Demo cities: Bengaluru, Delhi, Mumbai</span>
        <span>Demo contact: hello@saath-demo.example (fictional)</span>
      </div>
    </div>
  </footer>
);
