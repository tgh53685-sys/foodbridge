import React from 'react';
import type { CityId, SupporterEntry } from '../types';
import { getCityConfig } from '../data/cities';
import { SPOTLIGHT_TAG_LABEL, SUPPORT_KIND_LABEL } from '../data/campaigns';
import { formatRelativeTime } from '../utils/format';
import { IconUsers } from './Icons';

interface CommunityThanksSectionProps {
  selectedCity: CityId;
  supporters: SupporterEntry[];
  compact?: boolean;
  onQuickDonate?: () => void;
}

/**
 * SAATH — Equal-treatment Community Supporters & Impact Partners wall.
 * Never reveals a supporter's name or amount unless they explicitly opted in.
 * Optional spotlight tags ("Campaign Sponsor" / "Impact Partner") never rank donors higher.
 * All sample entries are clearly labelled as fictional demo content.
 */
export const CommunityThanksSection: React.FC<CommunityThanksSectionProps> = ({
  selectedCity,
  supporters,
  compact = false,
  onQuickDonate,
}) => {
  const cityConfig = getCityConfig(selectedCity);
  const shown = compact ? supporters.slice(0, 4) : supporters;

  return (
    <div className="thanks-section" aria-label="Community Supporters and Impact Partners">
      <div className="thanks-head">
        <div>
          <span className="section-kicker" style={{ marginBottom: 4 }}>
            Community Supporters &amp; Impact Partners · Demo
          </span>
          <h2 style={{ fontSize: 'var(--text-2xl)' }}>
            Every supporter matters equally
          </h2>
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-secondary)', marginTop: 4, maxWidth: '62ch' }}>
            Fictional demo entries for {cityConfig.label}. Supporters stay anonymous unless they
            actively opt in. Larger sponsors may choose an optional thank-you tag, never a higher rank.
          </p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <span className="thanks-demo-badge">
            <IconUsers size={14} /> Fictional demo entries
          </span>
          {onQuickDonate && (
            <button type="button" className="btn btn--coral btn--sm" onClick={onQuickDonate}>
              Preview giving (opt-in)
            </button>
          )}
        </div>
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

            {entry.spotlightTag && !entry.isAnonymous && (
              <span className={`thanks-spotlight-tag thanks-spotlight-tag--${entry.spotlightTag}`}>
                {SPOTLIGHT_TAG_LABEL[entry.spotlightTag]}
              </span>
            )}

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
