import React from 'react';
import type { CityId, SupporterEntry } from '../types';
import { getCityConfig } from '../data/cities';
import { SUPPORT_KIND_LABEL } from '../data/campaigns';
import { formatRelativeTime } from '../utils/format';
import { IconUsers } from './Icons';

interface CommunityThanksSectionProps {
  selectedCity: CityId;
  supporters: SupporterEntry[];
  compact?: boolean;
}

/**
 * Equal-treatment Community thanks wall clearly labeled as fictional demo content.
 * Never reveals a supporter's name or amount unless they explicitly opted in.
 * No leaderboards, crowns, or larger-donor ranking.
 */
export const CommunityThanksSection: React.FC<CommunityThanksSectionProps> = ({
  selectedCity,
  supporters,
  compact = false,
}) => {
  const cityConfig = getCityConfig(selectedCity);
  const shown = compact ? supporters.slice(0, 4) : supporters;

  return (
    <div className="thanks-section" aria-label="Community thanks preview">
      <div className="thanks-head">
        <div>
          <span className="section-kicker" style={{ marginBottom: 4 }}>
            Community thanks · Demo content
          </span>
          <h2 style={{ fontSize: compact ? 'var(--text-2xl)' : 'var(--text-2xl)' }}>
            Every contribution helps equally
          </h2>
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-secondary)', marginTop: 4, maxWidth: '58ch' }}>
            Fictional sample entries for {cityConfig.label}. Supporters stay anonymous unless they
            actively opt in, and demo amounts stay hidden unless shared explicitly.
          </p>
        </div>
        <span className="thanks-demo-badge">
          <IconUsers size={14} /> Sample demo entries
        </span>
      </div>

      <div className="thanks-grid">
        {shown.map((entry) => (
          <article
            key={entry.id}
            className={`thanks-card ${entry.isUserPreview ? 'is-user-preview' : ''}`}
          >
            <div className="thanks-card-top">
              <div className="thanks-avatar" aria-hidden="true">
                {entry.isAnonymous ? '•' : entry.displayName.slice(0, 1).toUpperCase()}
              </div>
              <div style={{ minWidth: 0, flex: 1 }}>
                <strong className="thanks-name">
                  {entry.isAnonymous ? 'Anonymous supporter' : entry.displayName}
                </strong>
                <div className="thanks-meta">
                  {SUPPORT_KIND_LABEL[entry.supportKind]} · {formatRelativeTime(entry.createdAt)}
                </div>
              </div>
              {entry.isUserPreview && (
                <span className="thanks-user-pill">Your demo preview</span>
              )}
            </div>

            <div className="thanks-campaign">{entry.campaignTitle}</div>

            {(entry.itemSummary || (entry.showAmount && typeof entry.amountInr === 'number')) && (
              <div className="thanks-detail">
                {entry.itemSummary
                  ? entry.itemSummary
                  : `Demo pledge: ₹${entry.amountInr?.toLocaleString('en-IN')}`}
              </div>
            )}

            {entry.note && <p className="thanks-note">“{entry.note}”</p>}
          </article>
        ))}
      </div>
    </div>
  );
};
