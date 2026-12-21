import React from 'react';
import type {
  AppPage,
  CityId,
  CommunityCampaign,
} from '../types';
import {
  CAMPAIGN_CATEGORY_META,
  SUPPORT_KIND_LABEL,
  createCityCampaigns,
} from '../data/campaigns';
import { getCityConfig } from '../data/cities';
import { CampaignArtwork } from '../components/CampaignArtwork';
import {
  IconArrowLeft,
  IconArrowRight,
  IconCheckCircle,
  IconMapPin,
  IconShield,
} from '../components/Icons';

interface CampaignDetailPageProps {
  campaignId: string;
  selectedCity: CityId;
  onNavigate: (page: AppPage) => void;
  onOpenCampaignSupport: (campaign: CommunityCampaign, mode?: 'default' | 'money') => void;
}

export const CampaignDetailPage: React.FC<CampaignDetailPageProps> = ({
  campaignId,
  selectedCity,
  onNavigate,
  onOpenCampaignSupport,
}) => {
  const cityConfig = getCityConfig(selectedCity);
  const campaigns = createCityCampaigns(selectedCity);
  const campaign = campaigns.find((c) => c.id === campaignId);

  if (!campaign) {
    return (
      <div className="container" style={{ paddingBlock: 64 }}>
        <div className="state-panel">
          <h2>Campaign not found in {cityConfig.label}</h2>
          <p>Switching cities updates demo campaigns. Browse all active {cityConfig.label} campaigns below.</p>
          <button type="button" className="btn btn--primary" onClick={() => onNavigate({ name: 'campaigns', initialCategory: 'all' })}>
            Explore {cityConfig.label} campaigns
          </button>
        </div>
      </div>
    );
  }

  const meta = CAMPAIGN_CATEGORY_META[campaign.category];

  return (
    <div className="page-transition">
      <section className="page-header">
        <div className="container">
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            style={{ marginBottom: 14 }}
            onClick={() => onNavigate({ name: 'campaigns', initialCategory: 'all' })}
          >
            <IconArrowLeft size={14} /> Back to campaigns
          </button>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', marginBottom: 10 }}>
            <span className="support-kind-pill" style={{ background: meta.bg, color: meta.text, borderColor: meta.border }}>
              {SUPPORT_KIND_LABEL[campaign.supportKind]}
            </span>
            <span className="badge badge--code">Sample demo campaign · {cityConfig.label}</span>
          </div>
          <h1>{campaign.title}</h1>
          <p style={{ maxWidth: '64ch' }}>{campaign.summary}</p>
        </div>
      </section>

      <section className="container" style={{ paddingBottom: 60 }}>
        <div className="detail-grid">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div className={`campaign-detail-hero campaign-card--${campaign.accent}`}>
              <div className="campaign-card-media" style={{ minHeight: 190, borderRadius: 'var(--radius-lg)' }}>
                <CampaignArtwork category={campaign.category} size={98} />
              </div>
              <div className="campaign-meta-row" style={{ marginTop: 14 }}>
                <IconMapPin size={15} />
                <span><strong>{campaign.orgName}</strong> · {campaign.area}</span>
              </div>
              <h2 style={{ fontSize: 'var(--text-xl)', marginTop: 14, marginBottom: 8 }}>About this campaign</h2>
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-secondary)', lineHeight: 1.65 }}>
                {campaign.fullStory}
              </p>
            </div>

            <div className="detail-card">
              <h2 style={{ fontSize: 'var(--text-lg)', marginBottom: 12 }}>What support includes / items needed</h2>
              <ul className="campaign-contents-list" style={{ gap: 10 }}>
                {campaign.contents.map((item) => (
                  <li key={item} style={{ fontSize: 'var(--text-sm)' }}>
                    <IconCheckCircle size={15} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="detail-card">
              <h2 style={{ fontSize: 'var(--text-lg)', marginBottom: 12 }}>How coordination works (demo)</h2>
              <ol className="saath-coord-steps">
                {campaign.coordinationSteps.map((step, i) => (
                  <li key={step}>
                    <span className="saath-step-dot">{i + 1}</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="detail-card" style={{ background: 'var(--bg-surface-elevated)' }}>
              <span className="section-kicker" style={{ marginBottom: 6 }}>Fictional update note</span>
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-secondary)', lineHeight: 1.6, margin: 0 }}>
                {campaign.demoUpdate}
              </p>
            </div>
          </div>

          <aside className="contact-panel" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="detail-card">
              <span className="section-kicker" style={{ marginBottom: 6 }}>Illustrative demo target</span>
              <div className="campaign-progress-labels" style={{ fontSize: 'var(--text-sm)' }}>
                <strong>{campaign.targetLabel}</strong>
              </div>
              <div className="campaign-progress-track" style={{ height: 9, margin: '8px 0 6px' }}>
                <div className="campaign-progress-fill" style={{ width: `${campaign.progressPct}%` }} />
              </div>
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-muted)' }}>
                {campaign.progressLabel} · demo estimate only
              </span>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 18 }}>
                <button
                  type="button"
                  id="detail-support-cta"
                  className={`btn btn--block ${campaign.supportKind === 'money' ? 'btn--coral' : 'btn--primary'}`}
                  onClick={() => onOpenCampaignSupport(campaign, 'default')}
                >
                  {campaign.ctaLabel} <IconArrowRight size={15} />
                </button>
                {campaign.supportKind === 'food' && (
                  <>
                    <button
                      type="button"
                      className="btn btn--coral btn--block"
                      onClick={() => onOpenCampaignSupport(campaign, 'money')}
                    >
                      Sponsor a meal batch (demo)
                    </button>
                    <button
                      type="button"
                      className="btn btn--secondary btn--block"
                      onClick={() => onNavigate({ name: 'find' })}
                    >
                      Browse surplus listings
                    </button>
                  </>
                )}
                <button
                  type="button"
                  className="btn btn--ghost btn--block"
                  onClick={() => onNavigate({ name: 'volunteer' })}
                >
                  Volunteer for this drive
                </button>
              </div>
            </div>

            <div className="safety-banner" style={{ padding: 16 }}>
              <div className="safety-banner-icon"><IconShield size={18} /></div>
              <div>
                <h3 style={{ fontSize: 'var(--text-sm)' }}>Honest demo limits</h3>
                <p style={{ fontSize: 'var(--text-xs)' }}>
                  No real payments, tax receipts, verified NGO partnerships, or food-safety
                  certifications apply in this prototype. Real launch requires verified partners
                  and secure payment processing.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
};
