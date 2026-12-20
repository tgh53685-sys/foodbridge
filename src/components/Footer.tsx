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
            <span
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.25rem',
                fontWeight: 700,
                color: '#FAF6EE',
              }}
            >
              FoodBridge
            </span>
          </div>
          <p className="footer-desc">
            A student-built hackathon showcase helping restaurants, college
            canteens, and event organizers route surplus food to nearby NGOs and
            shelters.
          </p>
        </div>

        <div>
          <h3 className="footer-heading">Explore</h3>
          <div className="footer-links">
            <button
              type="button"
              className="footer-link"
              onClick={() => onNavigate({ name: 'home' })}
            >
              Home
            </button>
            <button
              type="button"
              className="footer-link"
              onClick={() => onNavigate({ name: 'find' })}
            >
              Find available food
            </button>
            <button
              type="button"
              className="footer-link"
              onClick={() => onNavigate({ name: 'donate' })}
            >
              Donate surplus food
            </button>
            <button
              type="button"
              className="footer-link"
              onClick={() => onNavigate({ name: 'impact' })}
            >
              Impact dashboard
            </button>
          </div>
        </div>

        <div>
          <h3 className="footer-heading">Demo &amp; safety</h3>
          <p
            style={{
              fontSize: 'var(--text-xs)',
              color: 'var(--ink-muted)',
              lineHeight: 1.55,
              marginBottom: 12,
            }}
          >
            All listings, notifications, and impact metrics are demo estimates
            stored locally in your browser. FoodBridge does not inspect, certify,
            or guarantee food safety.
          </p>
          <button
            type="button"
            className="btn btn--sm"
            style={{
              background: 'rgba(255,255,255,0.1)',
              color: '#FAF6EE',
              borderColor: 'rgba(255,255,255,0.2)',
            }}
            onClick={onOpenReset}
          >
            <IconRefresh size={14} />
            Reset demo data
          </button>
        </div>
      </div>

      <div className="footer-bottom">
        <span>FoodBridge — College Hackathon Prototype</span>
        <span>Privacy notice: Donor contacts stay hidden until claimed</span>
      </div>
    </div>
  </footer>
);
