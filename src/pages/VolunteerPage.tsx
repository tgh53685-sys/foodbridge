import React from 'react';
import type {
  CityId,
  VolunteerInterest,
  VolunteerOpportunity,
} from '../types';
import {
  CAMPAIGN_CATEGORY_META,
  createVolunteerOpportunities,
} from '../data/campaigns';
import { getCityConfig } from '../data/cities';
import { CampaignArtwork } from '../components/CampaignArtwork';
import {
  IconArrowRight,
  IconCalendar,
  IconCheckCircle,
  IconMapPin,
  IconShield,
} from '../components/Icons';

interface VolunteerPageProps {
  selectedCity: CityId;
  savedInterests: VolunteerInterest[];
  onOpenVolunteerModal: (opp: VolunteerOpportunity) => void;
}

export const VolunteerPage: React.FC<VolunteerPageProps> = ({
  selectedCity,
  savedInterests,
  onOpenVolunteerModal,
}) => {
  const cityConfig = getCityConfig(selectedCity);
  const roles = createVolunteerOpportunities(selectedCity);

  return (
    <div className="page-transition">
      <section className="page-header">
        <div className="container">
          <span className="section-kicker">Volunteer with SAATH · {cityConfig.label} demo</span>
          <h1>Give your time alongside your neighbourhood</h1>
          <p>
            Help sort pantry kits, support weekend reading rooms, or coordinate safe surplus
            food relief in {cityConfig.label}. All roles below are fictional demo listings.
          </p>
        </div>
      </section>

      <section className="container" style={{ paddingBottom: 40 }}>
        <div className="campaign-grid">
          {roles.map((opp) => {
            const meta = CAMPAIGN_CATEGORY_META[opp.category];
            const isSaved = savedInterests.some((s) => s.opportunityId === opp.id);
            return (
              <article key={opp.id} className="campaign-card campaign-card--sage">
                <div className="campaign-card-media" style={{ background: meta.bg }}>
                  <div className="campaign-card-badges">
                    <span className="support-kind-pill" style={{ background: '#fffdf9', color: meta.text, borderColor: meta.border }}>
                      {opp.commitment}
                    </span>
                    <span className="badge badge--code">Demo role</span>
                  </div>
                  <CampaignArtwork category={opp.category} size={62} />
                </div>
                <div className="campaign-card-body">
                  <span className="campaign-cat-kicker" style={{ color: meta.text }}>{meta.shortLabel}</span>
                  <h2 className="campaign-card-title">{opp.title}</h2>
                  <p className="campaign-card-desc">{opp.summary}</p>
                  <div className="campaign-meta-row">
                    <IconMapPin size={14} /> <span>{opp.area}</span>
                  </div>
                  <div className="campaign-meta-row">
                    <IconCalendar size={14} /> <span>{opp.schedule}</span>
                  </div>
                  <ul className="campaign-contents-list">
                    {opp.tasks.map((t) => (
                      <li key={t}><IconCheckCircle size={13} /><span>{t}</span></li>
                    ))}
                  </ul>
                  <div className="campaign-card-foot">
                    <button
                      type="button"
                      className={`btn btn--sm ${isSaved ? 'btn--secondary' : 'btn--coral'}`}
                      onClick={() => onOpenVolunteerModal(opp)}
                    >
                      {isSaved ? 'Preview saved (edit)' : 'Express interest (demo)'} <IconArrowRight size={14} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {savedInterests.length > 0 && (
          <div className="detail-card" style={{ marginTop: 28 }}>
            <span className="section-kicker" style={{ marginBottom: 6 }}>Saved in this demo browser</span>
            <h2 style={{ fontSize: 'var(--text-lg)', marginBottom: 12 }}>Your volunteer interest previews ({cityConfig.label})</h2>
            <div className="saath-saved-vol-list">
              {savedInterests.map((item) => (
                <div key={item.id} className="saath-saved-vol-row">
                  <div>
                    <strong>{item.opportunityTitle}</strong>
                    <span>{item.name} · {item.availability}{item.note ? ` · “${item.note}”` : ''}</span>
                  </div>
                  <span className="badge badge--code">Demo only</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <section className="container" style={{ paddingBottom: 56 }}>
        <div className="safety-banner">
          <div className="safety-banner-icon"><IconShield size={20} /></div>
          <div>
            <h3>Safe volunteering &amp; prototype notice</h3>
            <p>
              Real-world volunteering requires partner verification, orientation, safeguarding
              policies, and local coordination. No personal phone numbers or emails are sent here.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
