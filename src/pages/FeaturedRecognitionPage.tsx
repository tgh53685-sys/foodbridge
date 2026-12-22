import React from 'react';
import type { AppPage, CityId, SupporterEntry } from '../types';
import { getCityConfig } from '../data/cities';
import { SPOTLIGHT_DURATION_LABEL, SPOTLIGHT_TAG_LABEL, SUPPORT_KIND_LABEL } from '../data/campaigns';
import { formatRelativeTime } from '../utils/format';
import { PlaceholderPortrait } from '../components/PlaceholderPortrait';
import { IconArrowRight, IconEyeOff, IconShield, IconUsers } from '../components/Icons';

interface FeaturedRecognitionPageProps {
  selectedCity: CityId;
  supporters: SupporterEntry[];
  onNavigate: (page: AppPage) => void;
  onQuickDonate: () => void;
  onRemovePreview: (id: string) => void;
}

/**
 * Secondary optional page accessed strictly via:
 * Donate → Sponsor a campaign → Optional featured recognition.
 * Kept intentionally off the homepage and main campaign list.
 * Never reveals a donor's name, photo, or amount without explicit opt-in consent.
 */
export const FeaturedRecognitionPage: React.FC<FeaturedRecognitionPageProps> = ({
  selectedCity,
  supporters,
  onNavigate,
  onQuickDonate,
  onRemovePreview,
}) => {
  const cityConfig = getCityConfig(selectedCity);

  // Strict privacy filter: NEVER show private / anonymous personal details
  const featured = supporters.filter(
    (s) => !s.isAnonymous && s.recognitionMode === 'featured_spotlight'
  );
  const namedThanks = supporters.filter(
    (s) => !s.isAnonymous && s.recognitionMode === 'display_name'
  );
  const privateCount = supporters.filter((s) => s.isAnonymous || s.recognitionMode === 'private').length;

  return (
    <div className="page-transition">
      <section className="page-header">
        <div className="container">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginBottom: 10 }}>
            <span className="badge badge--code">Donate → Sponsor a campaign → Optional featured recognition</span>
          </div>
          <h1>Optional Featured Supporter Recognition</h1>
          <p style={{ maxWidth: '68ch' }}>
            This secondary page recognises supporters in <strong>{cityConfig.label}</strong> who
            actively opted in to be thanked publicly. Donor promotion and photos are never placed
            on the homepage or main campaign list. Anonymous, smaller, and featured supporters are
            all valued equally.
          </p>
        </div>
      </section>

      <section className="container" style={{ paddingBottom: 56 }}>
        {/* Clear Consent, Duration & Removal Policy Box */}
        <div className="recognition-policy-card">
          <div>
            <span className="section-kicker" style={{ marginBottom: 4 }}>Consent &amp; privacy policy</span>
            <h2 style={{ fontSize: '1.15rem', marginBottom: 8 }}>How optional recognition works</h2>
            <ul className="campaign-contents-list" style={{ gap: 7 }}>
              <li><IconShield size={14} /><span><strong>Where it appears:</strong> Only on this secondary page — never on the homepage, main campaign list, or social media automatically.</span></li>
              <li><IconShield size={14} /><span><strong>Display duration:</strong> In a real launch, donors choose 30 days, 90 days, or until removed. Here, previews stay only in your browser session.</span></li>
              <li><IconShield size={14} /><span><strong>Photos &amp; identity:</strong> Sample entries use fictional SVG placeholder illustrations (no real photos from the internet). In production, only donor-provided consented photos would appear.</span></li>
              <li><IconShield size={14} /><span><strong>Easy removal:</strong> Click <strong>Remove from preview</strong> on any entry you added, or use <strong>Reset demo</strong> in the header anytime.</span></li>
            </ul>
          </div>
          <div className="recognition-policy-actions">
            <button type="button" id="rec-sponsor-cta" className="btn btn--coral btn--sm btn--block" onClick={onQuickDonate}>
              Sponsor with recognition options <IconArrowRight size={14} />
            </button>
            <button type="button" className="btn btn--secondary btn--sm btn--block" onClick={() => onNavigate({ name: 'campaigns', initialCategory: 'all' })}>
              Back to campaigns
            </button>
          </div>
        </div>

        {/* Equal-value privacy summary */}
        <div className="rec-summary-strip">
          <div className="rec-summary-pill">
            <IconEyeOff size={15} />
            <span>
              <strong>{privateCount}</strong> private/anonymous {privateCount === 1 ? 'contribution' : 'contributions'} (names, photos &amp; amounts hidden)
            </span>
          </div>
          <span className="badge badge--code">All entries are fictional demo content</span>
        </div>

        {/* Featured Spotlights (Only explicit opt-in) */}
        <div style={{ marginTop: 26 }}>
          <div style={{ marginBottom: 14 }}>
            <span className="section-kicker" style={{ marginBottom: 2 }}>Opt-in spotlights · Equal respect</span>
            <h2 style={{ fontSize: 'var(--text-2xl)', margin: 0 }}>Featured supporter spotlights (demo)</h2>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-secondary)', marginTop: 4 }}>
              No rankings or larger-donor sorting. Demo placeholder illustrations are used for fictional entries.
            </p>
          </div>

          {featured.length === 0 ? (
            <div className="state-panel">
              <h3>No featured spotlights opted in for {cityConfig.label}</h3>
              <p>Donations default to private. Use the sponsor preview flow to test requesting an optional spotlight.</p>
            </div>
          ) : (
            <div className="spotlight-grid">
              {featured.map((entry) => (
                <article
                  key={entry.id}
                  className={`spotlight-card ${entry.isUserPreview ? 'is-user-preview' : ''}`}
                >
                  <div className="spotlight-card-top">
                    <PlaceholderPortrait
                      portraitId={entry.placeholderPortraitId ?? 'portrait_warm'}
                      customPhotoDataUrl={entry.usePhoto ? entry.customPhotoDataUrl : undefined}
                      size={74}
                      label={
                        entry.customPhotoDataUrl
                          ? `Consented local preview photo for ${entry.displayName}`
                          : `Fictional demo placeholder illustration for ${entry.displayName}`
                      }
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 6 }}>
                        {entry.spotlightTag && (
                          <span className={`thanks-spotlight-tag thanks-spotlight-tag--${entry.spotlightTag}`}>
                            {SPOTLIGHT_TAG_LABEL[entry.spotlightTag]}
                          </span>
                        )}
                        {entry.isUserPreview && <span className="thanks-user-pill" style={{ marginLeft: 0 }}>Your demo preview</span>}
                      </div>
                      <h3 className="spotlight-name">{entry.displayName}</h3>
                      <div className="thanks-meta">
                        {SUPPORT_KIND_LABEL[entry.supportKind]} · {formatRelativeTime(entry.createdAt)}
                      </div>
                    </div>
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

                  <div className="spotlight-meta-foot">
                    <span>
                      Duration: {SPOTLIGHT_DURATION_LABEL[entry.displayDuration ?? '30_days']}
                    </span>
                    {entry.isUserPreview && (
                      <button
                        type="button"
                        className="btn btn--ghost btn--sm"
                        style={{ color: 'var(--status-danger)', padding: '4px 10px' }}
                        onClick={() => onRemovePreview(entry.id)}
                      >
                        Remove from preview
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        {/* Display-Name-Only Thank Yous (no photo) */}
        <div style={{ marginTop: 34 }}>
          <div style={{ marginBottom: 14 }}>
            <span className="section-kicker" style={{ marginBottom: 2 }}>Opt-in display names</span>
            <h2 style={{ fontSize: 'var(--text-xl)', margin: 0 }}>Community thank-you notes (no photo)</h2>
          </div>

          <div className="thanks-grid">
            {namedThanks.map((entry) => (
              <article
                key={entry.id}
                className={`thanks-card ${entry.isUserPreview ? 'is-user-preview' : ''}`}
              >
                <div className="thanks-card-top">
                  <div className="thanks-avatar" aria-hidden="true">
                    {entry.displayName.slice(0, 1).toUpperCase()}
                  </div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <strong className="thanks-name">{entry.displayName}</strong>
                    <div className="thanks-meta">
                      {SUPPORT_KIND_LABEL[entry.supportKind]} · {formatRelativeTime(entry.createdAt)}
                    </div>
                  </div>
                  {entry.isUserPreview && <span className="thanks-user-pill">Your demo preview</span>}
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
                {entry.isUserPreview && (
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    style={{ alignSelf: 'flex-start', color: 'var(--status-danger)', padding: '2px 8px', marginTop: 4 }}
                    onClick={() => onRemovePreview(entry.id)}
                  >
                    Remove from preview
                  </button>
                )}
              </article>
            ))}
          </div>
        </div>

        <div className="safety-banner" style={{ marginTop: 32 }}>
          <div className="safety-banner-icon"><IconUsers size={20} /></div>
          <div>
            <h3>Demo honesty notice</h3>
            <p>
              All names, notes, portraits, and acknowledgements here are fictional demo entries or
              local browser previews. No real donor data is stored on a remote server, no real payments
              are processed, and no tax receipts are issued.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
