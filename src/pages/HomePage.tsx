import React, { useMemo, useRef, useState } from 'react';
import type {
  AppPage,
  CampaignCategory,
  CityId,
  CommunityCampaign,
  Donation,
  SupporterEntry,
  SupportPackage,
  UserProfile,
  VolunteerInterest,
  VolunteerOpportunity,
} from '../types';
import { CITY_LIST, getCityConfig } from '../data/cities';
import {
  CAMPAIGN_CATEGORY_LIST,
  CAMPAIGN_CATEGORY_META,
  FUND_ALLOCATION_DEMO,
  SAATH_FAQS,
  SUPPORT_KIND_LABEL,
  SUPPORT_PACKAGES,
  computeCrossCategoryImpact,
  createCityCampaigns,
  createCommunityStories,
  createVolunteerOpportunities,
} from '../data/campaigns';
import { useCountUp } from '../hooks/useCountUp';
import { useReveal } from '../hooks/useReveal';
import { SaathHubScene3D } from '../components/SaathHubScene3D';
import { StoryOverlay } from '../components/StoryOverlay';
import { CampaignArtwork } from '../components/CampaignArtwork';
import {
  IconArrowRight,
  IconBox,
  IconCalendar,
  IconCheckCircle,
  IconHeart,
  IconMail,
  IconMapPin,
  IconRoute,
  IconShield,
  IconUsers,
} from '../components/Icons';

interface HomePageProps {
  selectedCity: CityId;
  donations: Donation[];
  users: UserProfile[];
  supporters: SupporterEntry[];
  volunteerInterests: VolunteerInterest[];
  onCityChange: (city: CityId) => void;
  onNavigate: (page: AppPage) => void;
  onQuickDonate: () => void;
  onOpenCampaignSupport: (campaign: CommunityCampaign, mode?: 'default' | 'money') => void;
  onOpenPackageSupport: (pkg: SupportPackage) => void;
  onOpenVolunteerModal: (opp: VolunteerOpportunity) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  selectedCity,
  donations,
  users,
  supporters,
  volunteerInterests,
  onCityChange,
  onNavigate,
  onQuickDonate,
  onOpenCampaignSupport,
  onOpenPackageSupport,
  onOpenVolunteerModal,
}) => {
  const [storyOpen, setStoryOpen] = useState(false);
  const [campaignFilter, setCampaignFilter] = useState<CampaignCategory | 'all'>('all');
  const launchStoryBtnRef = useRef<HTMLButtonElement | null>(null);

  const aboutReveal = useReveal<HTMLElement>();
  const campaignsReveal = useReveal<HTMLElement>();
  const impactReveal = useReveal<HTMLElement>();
  const volReveal = useReveal<HTMLElement>();
  const storiesReveal = useReveal<HTMLElement>();

  const cityConfig = getCityConfig(selectedCity);
  const cityCampaigns = useMemo(() => createCityCampaigns(selectedCity), [selectedCity]);
  const visibleCampaigns = useMemo(
    () =>
      campaignFilter === 'all'
        ? cityCampaigns
        : cityCampaigns.filter((c) => c.category === campaignFilter),
    [cityCampaigns, campaignFilter]
  );
  const volunteerRoles = useMemo(() => createVolunteerOpportunities(selectedCity), [selectedCity]);
  const stories = useMemo(() => createCommunityStories(selectedCity), [selectedCity]);

  const cross = computeCrossCategoryImpact(selectedCity, donations, users, supporters, volunteerInterests);
  const animServings = useCountUp(cross.food.servingsShared, 700, impactReveal.visible);
  const animFunds = useCountUp(cross.money.totalDemoInr, 750, impactReveal.visible);
  const animClothing = useCountUp(cross.clothing.estimatedItems, 680, impactReveal.visible);
  const animGroceries = useCountUp(cross.groceries.totalDemoKits, 660, impactReveal.visible);
  const animEdu = useCountUp(cross.education.totalDemoKits, 660, impactReveal.visible);
  const animVolHours = useCountUp(cross.volunteering.baseSampleHours, 680, impactReveal.visible);

  return (
    <div className="page-transition">
      {/* 1. HERO — Clear NGO mission, 4 visible actions & interactive 3D community hub */}
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <div className="hero-city-tag" role="status">
              <IconMapPin size={14} />
              <span>
                <strong>SAATH</strong> · Community Support Network · {cityConfig.label} demo
              </span>
            </div>

            <h1 className="hero-title">Standing together for every neighbourhood.</h1>
            <p className="hero-desc">
              SAATH brings neighbours, local groups, and volunteers together to support
              community campaigns — from food relief and dry groceries to clothing drives,
              school supplies, wellness programmes, and volunteering. All data shown is
              fictional demo content.
            </p>

            {/* 4 Visible Primary Actions */}
            <div className="hero-cta-row">
              <button
                type="button"
                id="hero-donate-now-btn"
                className="btn btn--coral"
                onClick={onQuickDonate}
              >
                <IconHeart size={16} />
                Donate now
              </button>
              <button
                type="button"
                id="hero-explore-campaigns-btn"
                className="btn btn--primary"
                onClick={() => onNavigate({ name: 'campaigns', initialCategory: 'all' })}
              >
                Explore campaigns
                <IconArrowRight size={16} />
              </button>
              <button
                type="button"
                id="hero-volunteer-btn"
                className="btn btn--secondary"
                onClick={() => onNavigate({ name: 'volunteer' })}
              >
                <IconUsers size={16} />
                Become a volunteer
              </button>
              <button
                type="button"
                id="hero-impact-btn"
                className="btn btn--ghost"
                onClick={() => {
                  const el = document.getElementById('community-impact-section');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                  else onNavigate({ name: 'impact' });
                }}
              >
                See the impact →
              </button>
            </div>

            <p className="hero-trust-note">
              <IconShield size={15} />
              Prototype demo only — no real payments, tax receipts, or verified NGO partnerships.
            </p>
          </div>

          <SaathHubScene3D
            selectedCity={selectedCity}
            onLaunchStory={() => setStoryOpen(true)}
            launchButtonRef={launchStoryBtnRef}
          />
        </div>
      </section>

      {/* Inline Demo Communities Bar */}
      <section className="section--tight" style={{ paddingBlock: '6px 18px' }} aria-label="Explore demo communities">
        <div className="container">
          <div className="city-bar-inline">
            <span className="city-bar-inline-label">Choose demo city</span>
            <div className="city-bar-pills" role="group" aria-label="Switch demo city">
              {CITY_LIST.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`city-pill-btn ${selectedCity === c.id ? 'is-active' : ''}`}
                  onClick={() => onCityChange(c.id)}
                  aria-pressed={selectedCity === c.id}
                >
                  {c.label}
                </button>
              ))}
            </div>
            <span className="city-bar-inline-note">Updates sample campaigns, stories &amp; supporters</span>
          </div>
        </div>
      </section>

      {/* 2. ABOUT SAATH & MISSION */}
      <section
        ref={aboutReveal.ref}
        className={`section--tight reveal ${aboutReveal.visible ? 'is-visible' : ''}`}
        aria-label="About SAATH"
      >
        <div className="container">
          <div className="saath-about-wrap">
            <div className="saath-about-copy">
              <span className="section-kicker">About SAATH</span>
              <h2 className="section-title">One trusted network for everyday community care</h2>
              <p className="section-subtitle" style={{ marginTop: 10 }}>
                “Saath” means <em>together</em>. Rather than acting like a food-delivery app or
                ecommerce store, SAATH is designed as a transparent community-support platform
                where food relief stands beside groceries, education kits, clothing drives,
                health programmes, and hands-on volunteering.
              </p>
            </div>
            <div className="saath-pillars-grid">
              <article className="saath-pillar-card">
                <span className="saath-pillar-num">01</span>
                <h3>Dignity first</h3>
                <p>Clean sorted items, respectful copy, and zero exploitative imagery of people in need.</p>
              </article>
              <article className="saath-pillar-card">
                <span className="saath-pillar-num">02</span>
                <h3>Privacy by default</h3>
                <p>Donors stay anonymous unless they explicitly opt in. No private details are ever shown.</p>
              </article>
              <article className="saath-pillar-card">
                <span className="saath-pillar-num">03</span>
                <h3>Honest transparency</h3>
                <p>Every sample listing, goal, story, and impact figure is clearly labelled as demo data.</p>
              </article>
            </div>
          </div>
        </div>
      </section>

      {/* 3. CURRENT CAMPAIGNS (6 Categories + Filter Tabs + Detail View) */}
      <section
        ref={campaignsReveal.ref}
        className={`home-campaigns-wrap reveal ${campaignsReveal.visible ? 'is-visible' : ''}`}
        aria-label="Current community campaigns"
      >
        <div className="container">
          <div className="section-header" style={{ marginBottom: 18 }}>
            <div>
              <span className="section-kicker">Current campaigns · {cityConfig.label} demo</span>
              <h2 className="section-title">Support a cause that matters locally</h2>
              <p className="section-subtitle">
                Choose from food relief, flexible funds, clothing drives, groceries, education
                kits, or wellness programmes. Sample goals and contents shown for demonstration.
              </p>
            </div>
            <button
              type="button"
              className="btn btn--secondary"
              onClick={() => onNavigate({ name: 'campaigns', initialCategory: campaignFilter })}
            >
              All campaigns &amp; packages <IconArrowRight size={16} />
            </button>
          </div>

          <div className="campaign-filter-bar" role="tablist" aria-label="Filter homepage campaigns">
            <button
              type="button"
              role="tab"
              aria-selected={campaignFilter === 'all'}
              className={`campaign-filter-chip ${campaignFilter === 'all' ? 'is-active' : ''}`}
              onClick={() => setCampaignFilter('all')}
            >
              All ({cityCampaigns.length})
            </button>
            {CAMPAIGN_CATEGORY_LIST.map((cat) => (
              <button
                key={cat.value}
                type="button"
                role="tab"
                aria-selected={campaignFilter === cat.value}
                className={`campaign-filter-chip ${campaignFilter === cat.value ? 'is-active' : ''}`}
                onClick={() => setCampaignFilter(cat.value)}
              >
                {cat.shortLabel}
              </button>
            ))}
          </div>

          <div className="campaign-grid campaign-grid--compact" key={`${selectedCity}-home-${campaignFilter}`}>
            {visibleCampaigns.map((cmp) => {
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
                    <CampaignArtwork category={cmp.category} size={62} />
                  </div>
                  <div className="campaign-card-body">
                    <span className="campaign-cat-kicker" style={{ color: meta.text }}>{meta.shortLabel}</span>
                    <h3 className="campaign-card-title">{cmp.title}</h3>
                    <p className="campaign-card-desc">{cmp.summary}</p>
                    <div className="campaign-meta-row">
                      <IconMapPin size={13} /> <span>{cmp.orgName} · {cmp.area}</span>
                    </div>
                    <div className="campaign-progress-box">
                      <div className="campaign-progress-labels">
                        <strong>{cmp.targetLabel}</strong>
                        <span>{cmp.progressPct}%</span>
                      </div>
                      <div className="campaign-progress-track" aria-hidden="true">
                        <div className="campaign-progress-fill" style={{ width: `${cmp.progressPct}%` }} />
                      </div>
                    </div>
                    <div className="campaign-card-foot">
                      <button
                        type="button"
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

          <div className="home-package-strip">
            <div>
              <strong style={{ fontSize: 'var(--text-base)', color: 'var(--navy-950)' }}>
                Support packages (illustrative demo costs)
              </strong>
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)', margin: '2px 0 0' }}>
                Meal batch (₹{SUPPORT_PACKAGES[0].demoCostInr}) · Grocery kit (₹{SUPPORT_PACKAGES[1].demoCostInr}) ·
                Clothing bundle (₹{SUPPORT_PACKAGES[2].demoCostInr}) · Learning kit (₹{SUPPORT_PACKAGES[3].demoCostInr}) ·
                Wellness kit (₹{SUPPORT_PACKAGES[4].demoCostInr})
              </p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <button
                type="button"
                className="btn btn--coral btn--sm"
                onClick={() => onOpenPackageSupport(SUPPORT_PACKAGES[0])}
              >
                Preview meal package
              </button>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => onNavigate({ name: 'campaigns', initialCategory: 'all' })}
              >
                Compare all 5 kits
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. COMMUNITY IMPACT + HOW DONATIONS ARE USED (Sample Demo Figures) */}
      <section
        id="community-impact-section"
        ref={impactReveal.ref}
        className={`section--tight reveal ${impactReveal.visible ? 'is-visible' : ''}`}
        aria-label="Community impact and fund transparency"
      >
        <div className="container">
          <div className="saath-impact-band">
            <div className="saath-impact-head">
              <div>
                <span className="saath-impact-kicker">Community impact · Sample demo figures</span>
                <h2>Small neighbourhood actions add up</h2>
                <p>
                  All numbers below are illustrative demo estimates for {cityConfig.label} — not
                  audited or verified real-world impact.
                </p>
              </div>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => onNavigate({ name: 'impact' })}
              >
                Detailed demo report <IconArrowRight size={14} />
              </button>
            </div>

            <div className="impact-metrics-grid impact-metrics-grid--3" style={{ marginTop: 22 }}>
              <div className="saath-impact-stat">
                <div className="saath-impact-val">{animServings}</div>
                <div className="saath-impact-lbl">Food · Servings shared (est.)</div>
                <div className="saath-impact-note">{cross.food.donationsCollected} collected · ~{Math.round(cross.food.wasteAvoidedKg)} kg est. waste avoided</div>
              </div>
              <div className="saath-impact-stat">
                <div className="saath-impact-val">₹{animFunds.toLocaleString('en-IN')}</div>
                <div className="saath-impact-lbl">Money · Sample funds raised</div>
                <div className="saath-impact-note">₹{cross.money.baseSampleInr.toLocaleString('en-IN')} base + ₹{cross.money.previewPledgesInr.toLocaleString('en-IN')} preview</div>
              </div>
              <div className="saath-impact-stat">
                <div className="saath-impact-val">{animClothing}</div>
                <div className="saath-impact-lbl">Clothing &amp; toys · Est. items</div>
                <div className="saath-impact-note">{cross.clothing.totalDemoBundles} bundles × ~3 items assumed</div>
              </div>
              <div className="saath-impact-stat">
                <div className="saath-impact-val">{animGroceries}</div>
                <div className="saath-impact-lbl">Groceries · Pantry kits (demo)</div>
                <div className="saath-impact-note">Assumes ~1 kit per household in planning</div>
              </div>
              <div className="saath-impact-stat">
                <div className="saath-impact-val">{animEdu}</div>
                <div className="saath-impact-lbl">Education · School kits (demo)</div>
                <div className="saath-impact-note">~{cross.education.estimatedMaterials.toLocaleString('en-IN')} stationery items (~16/kit)</div>
              </div>
              <div className="saath-impact-stat">
                <div className="saath-impact-val">{animVolHours} hrs</div>
                <div className="saath-impact-lbl">Volunteering · Sample hours</div>
                <div className="saath-impact-note">{cross.volunteering.baseActivities} sample activities · {cross.volunteering.previewSignups} preview interest</div>
              </div>
            </div>

            {/* How donations are used (illustrative allocation bar chart) */}
            <div className="saath-alloc-card">
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8, marginBottom: 14 }}>
                <strong style={{ color: '#fbf7f0', fontSize: 'var(--text-base)' }}>
                  How sample funds are allocated across campaigns (demo model)
                </strong>
                <span style={{ fontSize: 'var(--text-xs)', color: 'rgba(251,247,240,0.74)' }}>
                  Target split only — requires audited accounts in production
                </span>
              </div>
              <div className="saath-alloc-list">
                {FUND_ALLOCATION_DEMO.map((row) => (
                  <div key={row.label} className="saath-alloc-row">
                    <div className="saath-alloc-meta">
                      <span>{row.label}</span>
                      <strong>{row.pct}%</strong>
                    </div>
                    <div className="saath-alloc-track" aria-hidden="true">
                      <div
                        className="saath-alloc-fill"
                        style={{
                          width: impactReveal.visible ? `${row.pct}%` : '0%',
                          background: row.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. QUIET PRIVACY NOTE (No donor promotion or donor photos on homepage!) */}
      <section className="section--tight" aria-label="Private giving and optional recognition">
        <div className="container">
          <div className="privacy-quiet-strip">
            <div>
              <strong>Anonymous by default — no public donor promotion here</strong>
              <span>
                SAATH keeps donor names, photos, and donation amounts off the homepage and main campaign list.
                To read our consent policy or view optional thank-you recognition, open{' '}
                <em>Donate → Sponsor a campaign → Optional featured recognition</em>.
              </span>
            </div>
            <button
              type="button"
              id="home-optional-recognition-btn"
              className="btn btn--secondary btn--sm"
              onClick={() => onNavigate({ name: 'featured-recognition' })}
            >
              Optional recognition <IconArrowRight size={14} />
            </button>
          </div>
        </div>
      </section>

      {/* 6. VOLUNTEER OPPORTUNITIES */}
      <section
        ref={volReveal.ref}
        className={`section--tight reveal ${volReveal.visible ? 'is-visible' : ''}`}
        aria-label="Volunteer opportunities"
      >
        <div className="container">
          <div className="section-header" style={{ marginBottom: 18 }}>
            <div>
              <span className="section-kicker">Volunteer with us · {cityConfig.label} demo</span>
              <h2 className="section-title">Lend a hand this weekend</h2>
              <p className="section-subtitle">
                Fictional sample volunteer roles showing how neighbours can contribute time,
                sorting care, and mentorship.
              </p>
            </div>
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={() => onNavigate({ name: 'volunteer' })}
            >
              All volunteer roles <IconArrowRight size={14} />
            </button>
          </div>
          <div className="saath-vol-grid">
            {volunteerRoles.map((opp) => (
              <article key={opp.id} className="saath-vol-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span className="badge badge--code">{opp.commitment}</span>
                  <span style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-muted)' }}>{opp.spotsDemo}</span>
                </div>
                <h3>{opp.title}</h3>
                <p>{opp.summary}</p>
                <div className="campaign-meta-row">
                  <IconMapPin size={13} /> <span>{opp.area}</span>
                </div>
                <div className="campaign-meta-row">
                  <IconCalendar size={13} /> <span>{opp.schedule}</span>
                </div>
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  style={{ marginTop: 'auto', alignSelf: 'flex-start' }}
                  onClick={() => onOpenVolunteerModal(opp)}
                >
                  Express interest (demo) <IconArrowRight size={14} />
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 7. COMMUNITY STORIES & UPDATES (Fictional Demo Examples) */}
      <section
        ref={storiesReveal.ref}
        className={`section--tight reveal ${storiesReveal.visible ? 'is-visible' : ''}`}
        aria-label="Community stories and updates"
      >
        <div className="container">
          <div className="section-header" style={{ marginBottom: 18 }}>
            <div>
              <span className="section-kicker">Community stories &amp; updates · Fictional demo</span>
              <h2 className="section-title">How neighbourhoods come together</h2>
              <p className="section-subtitle">
                Sample updates illustrating respectful campaign reporting — no identifiable photos
                or fabricated real-world claims.
              </p>
            </div>
          </div>
          <div className="saath-stories-grid">
            {stories.map((st) => {
              const meta = CAMPAIGN_CATEGORY_META[st.category];
              return (
                <article key={st.id} className="saath-story-card">
                  <div className="saath-story-art" style={{ background: meta.bg }}>
                    <CampaignArtwork category={st.category} size={52} />
                    <span className="badge badge--code">{st.dateLabel}</span>
                  </div>
                  <div className="saath-story-body">
                    <h3>{st.title}</h3>
                    <p>{st.excerpt}</p>
                    <div className="campaign-meta-row">
                      <IconMapPin size={13} /> <span>{st.area}</span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. PRESERVED SURPLUS FOOD RELIEF COORDINATION PATHWAY */}
      <section className="section--tight" aria-label="Surplus food relief tools">
        <div className="container">
          <div className="saath-food-strip">
            <div style={{ maxWidth: '58ch' }}>
              <span className="section-kicker" style={{ marginBottom: 4 }}>
                Food relief pillar · Working prototype tool
              </span>
              <h2 style={{ fontSize: 'var(--text-xl)', marginBottom: 6 }}>
                Have safe surplus food from a canteen, café, or event?
              </h2>
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-secondary)', margin: 0, lineHeight: 1.55 }}>
                Our working surplus-food coordination flow lets kitchens post covered bulk trays,
                sample NGOs browse &amp; claim privately, and coordinators review shorter pickup
                orders. SAATH does not inspect or certify food safety.
              </p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <button type="button" className="btn btn--primary btn--sm" onClick={() => onNavigate({ name: 'donate' })}>
                <IconBox size={15} /> Post surplus food
              </button>
              <button type="button" className="btn btn--secondary btn--sm" onClick={() => onNavigate({ name: 'find' })}>
                Browse open trays
              </button>
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => onNavigate({ name: 'routes' })}>
                <IconRoute size={15} /> Pickup order
              </button>
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => onNavigate({ name: 'auth' })}>
                Role demo views
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 9. CONTACT & FREQUENTLY ASKED QUESTIONS */}
      <section className="section--tight" style={{ paddingBottom: 44 }} aria-label="Contact and FAQ">
        <div className="container">
          <div className="saath-faq-grid">
            <div className="saath-contact-card">
              <span className="section-kicker">Contact &amp; organisation note</span>
              <h2 style={{ fontSize: 'var(--text-2xl)', marginBottom: 10 }}>Reach out (demo)</h2>
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-secondary)', lineHeight: 1.6 }}>
                SAATH — Community Support Network is an educational prototype demonstrating how a
                unified Indian nonprofit portal can stay warm, honest, and privacy-respecting.
              </p>
              <div className="saath-contact-rows">
                <div><IconMail size={16} /> <span>hello@saath-demo.example (fictional)</span></div>
                <div><IconMapPin size={16} /> <span>Demo cities: Bengaluru · Delhi · Mumbai</span></div>
                <div><IconCheckCircle size={16} /> <span>No real fundraising, SMS, or legal registration</span></div>
              </div>
              <button type="button" className="btn btn--coral btn--sm" style={{ marginTop: 16 }} onClick={onQuickDonate}>
                Try quick donation preview
              </button>
            </div>

            <div className="saath-faq-list">
              <h2 style={{ fontSize: 'var(--text-2xl)', marginBottom: 14 }}>Frequently asked questions</h2>
              {SAATH_FAQS.map((item) => (
                <details key={item.q} className="saath-faq-item">
                  <summary>{item.q}</summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 10. TRUST & REAL LAUNCH REQUIREMENTS */}
      <section className="container" style={{ paddingBottom: 56 }}>
        <div className="safety-banner">
          <div className="safety-banner-icon"><IconShield size={20} /></div>
          <div>
            <h3>Honest demo limits &amp; real launch requirements</h3>
            <p>
              All campaigns, organisations, people, goals, stories, and impact figures on SAATH
              are fictional demo data. No real payments, tax receipts, or verified partnerships
              are active. A real launch would require verified NGO partners, secure payment
              processing, consent-based donor recognition records, local food-safety oversight
              for meal relief, and reliable audited campaign reporting.
            </p>
          </div>
        </div>
      </section>

      {storyOpen && (
        <StoryOverlay
          key={selectedCity}
          open={storyOpen}
          selectedCity={selectedCity}
          onClose={() => setStoryOpen(false)}
          onNavigate={onNavigate}
          restoreFocusRef={launchStoryBtnRef}
        />
      )}
    </div>
  );
};
