import React, { useMemo, useState } from 'react';
import type {
  AppPage,
  CampaignCategory,
  CityId,
  CommunityCampaign,
  SupportPackage,
} from '../types';
import {
  CAMPAIGN_CATEGORY_LIST,
  CAMPAIGN_CATEGORY_META,
  SUPPORT_KIND_LABEL,
  SUPPORT_PACKAGES,
  createCityCampaigns,
} from '../data/campaigns';
import { getCityConfig } from '../data/cities';
import { CampaignArtwork } from '../components/CampaignArtwork';
import { IconArrowRight, IconCheckCircle, IconMapPin, IconShield } from '../components/Icons';

interface CampaignsPageProps {
  selectedCity: CityId;
  initialCategory?: CampaignCategory | 'all';
  onCityChange: (city: CityId) => void;
  onNavigate: (page: AppPage) => void;
  onOpenCampaignSupport: (campaign: CommunityCampaign, mode?: 'default' | 'money') => void;
  onOpenPackageSupport: (pkg: SupportPackage) => void;
}

export const CampaignsPage: React.FC<CampaignsPageProps> = ({
  selectedCity,
  initialCategory = 'all',
  onNavigate,
  onOpenCampaignSupport,
  onOpenPackageSupport,
}) => {
  const cityConfig = getCityConfig(selectedCity);
  const [activeCategory, setActiveCategory] = useState<CampaignCategory | 'all'>(initialCategory);

  const campaigns = useMemo(() => createCityCampaigns(selectedCity), [selectedCity]);
  const filtered = useMemo(
    () =>
      activeCategory === 'all'
        ? campaigns
        : campaigns.filter((c) => c.category === activeCategory),
    [campaigns, activeCategory]
  );

  return (
    <div className="page-transition">
      <section className="page-header">
        <div className="container">
          <span className="section-kicker">SAATH campaigns · {cityConfig.label} demo</span>
          <h1>Community campaigns &amp; support packages</h1>
          <p>
            Support food relief, flexible funds, clothing and toy drives, dry groceries,
            education kits, and wellness programmes in {cityConfig.label}. All data below
            is fictional demo content with zero real payments.
          </p>
        </div>
      </section>

      <section className="container" style={{ paddingBottom: 42 }}>
        <div className="campaign-filter-bar" role="tablist" aria-label="Filter community campaigns by category">
          <button
            type="button"
            role="tab"
            id="cmp-tab-all"
            aria-selected={activeCategory === 'all'}
            className={`campaign-filter-chip ${activeCategory === 'all' ? 'is-active' : ''}`}
            onClick={() => setActiveCategory('all')}
          >
            All campaigns ({campaigns.length})
          </button>
          {CAMPAIGN_CATEGORY_LIST.map((cat) => (
            <button
              key={cat.value}
              type="button"
              role="tab"
              id={`cmp-tab-${cat.value}`}
              aria-selected={activeCategory === cat.value}
              className={`campaign-filter-chip ${activeCategory === cat.value ? 'is-active' : ''}`}
              onClick={() => setActiveCategory(cat.value)}
            >
              {cat.shortLabel}
            </button>
          ))}
        </div>

        <div className="campaign-grid" key={`${selectedCity}-${activeCategory}`}>
          {filtered.map((cmp) => {
            const meta = CAMPAIGN_CATEGORY_META[cmp.category];
            return (
              <article key={cmp.id} className={`campaign-card campaign-card--${cmp.accent}`}>
                <div className="campaign-card-media">
                  <div className="campaign-card-badges">
                    <span className="support-kind-pill" style={{ background: '#fffdf9', color: meta.text, borderColor: meta.border }}>
                      {SUPPORT_KIND_LABEL[cmp.supportKind]}
                    </span>
                    <span className="badge badge--code">Demo</span>
                  </div>
                  <CampaignArtwork category={cmp.category} size={68} />
                </div>

                <div className="campaign-card-body">
                  <span className="campaign-cat-kicker" style={{ color: meta.text }}>
                    {meta.label}
                  </span>
                  <h2 className="campaign-card-title">{cmp.title}</h2>
                  <p className="campaign-card-desc">{cmp.summary}</p>

                  <div className="campaign-meta-row">
                    <IconMapPin size={14} />
                    <span>{cmp.orgName} · {cmp.area}</span>
                  </div>

                  <div className="campaign-progress-box">
                    <div className="campaign-progress-labels">
                      <strong>{cmp.targetLabel}</strong>
                      <span>{cmp.progressLabel}</span>
                    </div>
                    <div className="campaign-progress-track" aria-hidden="true">
                      <div className="campaign-progress-fill" style={{ width: `${cmp.progressPct}%` }} />
                    </div>
                  </div>

                  <ul className="campaign-contents-list">
                    {cmp.contents.slice(0, 2).map((line) => (
                      <li key={line}>
                        <IconCheckCircle size={13} />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="campaign-card-foot">
                    <button
                      type="button"
                      id={`cmp-cta-${cmp.category}`}
                      className={`btn btn--sm ${cmp.supportKind === 'money' ? 'btn--coral' : 'btn--primary'}`}
                      onClick={() => onOpenCampaignSupport(cmp, 'default')}
                    >
                      {cmp.ctaLabel} <IconArrowRight size={14} />
                    </button>
                    <button
                      type="button"
                      className="btn btn--ghost btn--sm"
                      onClick={() => onNavigate({ name: 'campaign-detail', id: cmp.id })}
                    >
                      View details
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="section--tight" style={{ background: 'rgba(243, 236, 224, 0.55)', borderBlock: '1px solid var(--border-subtle)' }}>
        <div className="container">
          <div className="section-header" style={{ marginBottom: 22 }}>
            <div>
              <span className="section-kicker">Optional demo packages · {cityConfig.label}</span>
              <h2 className="section-title">Sponsor a support package</h2>
              <p className="section-subtitle">
                Illustrative costs and contents for community kits. Previewing a package never
                charges a card, collects UPI details, or issues a tax receipt.
              </p>
            </div>
          </div>

          <div className="package-grid">
            {SUPPORT_PACKAGES.map((pkg) => {
              const meta = CAMPAIGN_CATEGORY_META[pkg.category];
              return (
                <article key={pkg.id} className="package-card">
                  <div className="package-head">
                    <div className="package-art-chip" style={{ background: meta.bg }}>
                      <CampaignArtwork category={pkg.category} size={46} />
                    </div>
                    <div>
                      <span className="package-cost">₹{pkg.demoCostInr.toLocaleString('en-IN')}</span>
                      <div className="package-unit">{pkg.unitLabel}</div>
                    </div>
                  </div>
                  <h3>{pkg.title}</h3>
                  <p>{pkg.shortDesc}</p>
                  <ul className="campaign-contents-list">
                    {pkg.includes.map((inc) => (
                      <li key={inc}><IconCheckCircle size={13} /><span>{inc}</span></li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    id={`pkg-btn-${pkg.id}`}
                    className="btn btn--secondary btn--sm btn--block"
                    style={{ marginTop: 'auto' }}
                    onClick={() => onOpenPackageSupport(pkg)}
                  >
                    Preview package (demo) <IconArrowRight size={14} />
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section--tight container" style={{ paddingBlock: '26px 20px' }}>
        <div className="privacy-quiet-strip">
          <div>
            <strong>Privacy-first giving</strong>
            <span>
              Donor names, photos, and amounts are never published on the homepage or main campaign list.
              To view or manage optional thank-you recognition, visit{' '}
              <em>Donate → Sponsor a campaign → Optional featured recognition</em>.
            </span>
          </div>
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            onClick={() => onNavigate({ name: 'featured-recognition' })}
          >
            Optional featured recognition <IconArrowRight size={14} />
          </button>
        </div>
      </section>

      <section className="container" style={{ paddingBottom: 56 }}>
        <div className="safety-banner">
          <div className="safety-banner-icon"><IconShield size={20} /></div>
          <div>
            <h3>Trust, transparency &amp; demo limits</h3>
            <p>
              All campaigns, organisations, kit costs, progress bars, and supporter entries are
              fictional demo content. No real payments, tax receipts, or verified partnerships
              exist in this prototype. For food relief, SAATH does not inspect, certify, or
              guarantee food safety — donors remain responsible for local rules.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
