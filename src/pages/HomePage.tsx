import React, { useMemo, useRef, useState } from 'react';
import type {
  AppPage,
  CampaignCategory,
  CityId,
  CommunityCampaign,
  Donation,
  NotificationItem,
  SupporterEntry,
  SupportPackage,
  UserProfile,
} from '../types';
import { CITY_LIST, getCityConfig } from '../data/cities';
import {
  CAMPAIGN_CATEGORY_LIST,
  CAMPAIGN_CATEGORY_META,
  SUPPORT_KIND_LABEL,
  SUPPORT_PACKAGES,
  createCityCampaigns,
} from '../data/campaigns';
import {
  computeImpactStats,
  formatClockTime,
  formatRelativeTime,
  getEffectiveStatus,
} from '../utils/format';
import { useCountUp } from '../hooks/useCountUp';
import { useReveal } from '../hooks/useReveal';
import { FoodBridgeScene3D } from '../components/FoodBridgeScene3D';
import { StoryOverlay } from '../components/StoryOverlay';
import { DonationCard } from '../components/DonationCard';
import { CampaignArtwork } from '../components/CampaignArtwork';
import { CommunityThanksSection } from '../components/CommunityThanksSection';
import {
  IconActivity,
  IconAlert,
  IconArrowRight,
  IconBox,
  IconCheckCircle,
  IconKey,
  IconMapPin,
  IconRefresh,
  IconRoute,
  IconSearch,
  IconShield,
  IconUsers,
} from '../components/Icons';

interface HomePageProps {
  selectedCity: CityId;
  donations: Donation[];
  users: UserProfile[];
  notifications: NotificationItem[];
  supporters: SupporterEntry[];
  onCityChange: (city: CityId) => void;
  onNavigate: (page: AppPage) => void;
  onClaim: (donation: Donation) => void;
  onOpenCampaignSupport: (campaign: CommunityCampaign) => void;
  onOpenPackageSupport: (pkg: SupportPackage) => void;
  onOpenNotifications: () => void;
  onOpenReset: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  selectedCity,
  donations,
  users,
  notifications,
  supporters,
  onCityChange,
  onNavigate,
  onClaim,
  onOpenCampaignSupport,
  onOpenPackageSupport,
  onOpenNotifications,
  onOpenReset,
}) => {
  const [storyOpen, setStoryOpen] = useState(false);
  const [campaignFilter, setCampaignFilter] = useState<CampaignCategory | 'all'>('all');
  const launchStoryBtnRef = useRef<HTMLButtonElement | null>(null);
  const stepsReveal = useReveal<HTMLElement>();
  const impactReveal = useReveal<HTMLElement>();
  const featuredReveal = useReveal<HTMLElement>();
  const safetyReveal = useReveal<HTMLElement>();

  const cityConfig = getCityConfig(selectedCity);
  const cityCampaigns = useMemo(() => createCityCampaigns(selectedCity), [selectedCity]);
  const visibleCampaigns = useMemo(
    () =>
      campaignFilter === 'all'
        ? cityCampaigns
        : cityCampaigns.filter((c) => c.category === campaignFilter),
    [cityCampaigns, campaignFilter]
  );
  const stats = computeImpactStats(donations, users);
  const mealsRescued = useCountUp(stats.servingsRescued, 750, impactReveal.visible);
  const donationsShared = useCountUp(stats.totalClaimed, 700, impactReveal.visible);
  const handoffsConfirmed = useCountUp(stats.totalCollected, 700, impactReveal.visible);
  const sampleOrgs = useCountUp(stats.activeNgos + stats.activeDonors, 650, impactReveal.visible);

  const featuredDonations = donations
    .filter((d) => getEffectiveStatus(d) === 'available')
    .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
    .slice(0, 3);

  const pendingOtpListing = donations.find(
    (d) => d.status === 'claimed' && d.claim && !d.claim.otpVerified
  );

  return (
    <div className="page-transition">
      {/* Hero Section — Obvious in under 1 minute */}
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <div className="hero-city-tag" role="status">
              <IconMapPin size={14} />
              <span>
                Based in Bengaluru · Showing <strong>{cityConfig.label}</strong> sample data
              </span>
            </div>
            <h1 className="hero-title">Good food deserves another destination.</h1>
            <p className="hero-desc">
              FoodBridge helps cafés, restaurants, college canteens, and event
              organisers donate safe surplus food to nearby NGOs, shelters, and
              community kitchens. This is a food rescue coordination platform —
              not a tiffin, food-ordering, or delivery service.
            </p>

            {/* Clear "Try the demo" path with two choices */}
            <div className="try-demo-box" aria-label="Try the demo">
              <div className="try-demo-label">Try the demo — pick a role</div>
              <div className="try-demo-grid">
                <button
                  type="button"
                  id="hero-donor-btn"
                  className="role-choice-card role-choice-card--donor"
                  onClick={() => onNavigate({ name: 'donate' })}
                >
                  <span className="role-choice-title">
                    I’m a donor <IconArrowRight size={17} />
                  </span>
                  <span className="role-choice-sub">
                    Record extra trays with portions, allergens &amp; pickup deadline
                  </span>
                </button>

                <button
                  type="button"
                  id="hero-ngo-btn"
                  className="role-choice-card role-choice-card--ngo"
                  onClick={() => onNavigate({ name: 'find' })}
                >
                  <span className="role-choice-title">
                    I’m an NGO / kitchen <IconArrowRight size={17} />
                  </span>
                  <span className="role-choice-sub">
                    Browse surplus food, see match fit &amp; arrange collection
                  </span>
                </button>
              </div>
            </div>

            <div className="hero-secondary-actions">
              {pendingOtpListing && (
                <button
                  type="button"
                  className="hero-otp-shortcut"
                  onClick={() => onNavigate({ name: 'detail', id: pendingOtpListing.id })}
                >
                  <IconKey size={15} />
                  <span>
                    Try demo pickup code on <strong>{pendingOtpListing.code}</strong> →
                  </span>
                </button>
              )}
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => onNavigate({ name: 'auth' })}
              >
                <IconUsers size={15} />
                Open role &amp; admin views
              </button>
            </div>

            <p className="hero-trust-note">
              <IconShield size={15} />
              FoodBridge does not inspect, certify, or guarantee food safety. Donors follow local rules.
            </p>
          </div>

          <FoodBridgeScene3D
            selectedCity={selectedCity}
            onLaunchStory={() => setStoryOpen(true)}
            launchButtonRef={launchStoryBtnRef}
          />
        </div>
      </section>

      {/* Inline Demo Communities Bar (inspired by example layout) */}
      <section className="section--tight" style={{ paddingBlock: '8px 18px' }} aria-label="Explore demo communities">
        <div className="container">
          <div className="city-bar-inline">
            <span className="city-bar-inline-label">Explore demo communities</span>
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
            <span className="city-bar-inline-note">Three cities · sample data only</span>
          </div>
        </div>
      </section>

      {/* Simple 3-step Main Demo Flow */}
      <section
        ref={stepsReveal.ref}
        className={`section--tight reveal ${stepsReveal.visible ? 'is-visible' : ''}`}
        aria-label="Main demo flow"
      >
        <div className="container">
          <div className="steps-grid">
            <article className={`step-card reveal reveal-d1 ${stepsReveal.visible ? 'is-visible' : ''}`}>
              <div className="step-icon-3d step-icon-3d--green">
                <IconBox size={24} />
              </div>
              <div className="step-num">STEP 1</div>
              <h2 className="step-title">Donor records surplus</h2>
              <p className="step-desc">
                Log bulk catering trays or extra event food with servings,
                veg/non-veg type, allergens, pickup window, and neighbourhood.
                Contacts stay hidden until claimed.
              </p>
            </article>

            <article className={`step-card reveal reveal-d2 ${stepsReveal.visible ? 'is-visible' : ''}`}>
              <div className="step-icon-3d step-icon-3d--cream">
                <IconSearch size={24} />
              </div>
              <div className="step-num">STEP 2</div>
              <h2 className="step-title">NGO matches &amp; claims</h2>
              <p className="step-desc">
                Nearby shelters and community kitchens compare distance, diet,
                capacity, and deadline — then claim suitable surplus to unlock
                pickup details.
              </p>
            </article>

            <article className={`step-card reveal reveal-d3 ${stepsReveal.visible ? 'is-visible' : ''}`}>
              <div className="step-icon-3d step-icon-3d--orange">
                <IconRoute size={24} />
              </div>
              <div className="step-num">STEP 3</div>
              <h2 className="step-title">Collected &amp; logged</h2>
              <p className="step-desc">
                Confirm the simulated handoff with a demo pickup code (no real
                SMS sent). Listing status and demo food-waste estimates update
                immediately.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Clearly Labeled Demo Impact Strip */}
      <section
        ref={impactReveal.ref}
        className={`section--tight reveal ${impactReveal.visible ? 'is-visible' : ''}`}
        aria-label="Demo impact snapshot"
      >
        <div className="container">
          <div className="impact-strip">
            <div className="impact-strip-top">
              <span className="impact-strip-label">Demo rescue snapshot · {cityConfig.label}</span>
              <span className="impact-demo-tag">
                Demo estimates from {cityConfig.label} sample data — updates when you claim
              </span>
            </div>
            <div className="impact-metrics-grid impact-metrics-grid--4">
              <div className="impact-metric">
                <div className="impact-metric-value">{mealsRescued}</div>
                <div className="impact-metric-label">Servings rescued (est.)</div>
                <div className="impact-metric-note">Demo portions redirected in {cityConfig.label}</div>
              </div>
              <div className="impact-metric">
                <div className="impact-metric-value">{donationsShared}</div>
                <div className="impact-metric-label">Donations claimed</div>
                <div className="impact-metric-note">Out of {stats.totalPosted} sample/posted items</div>
              </div>
              <div className="impact-metric">
                <div className="impact-metric-value">{handoffsConfirmed}</div>
                <div className="impact-metric-label">Collected (demo)</div>
                <div className="impact-metric-note">{stats.totalOtpPending} scheduled / awaiting pickup</div>
              </div>
              <div className="impact-metric">
                <div className="impact-metric-value">{sampleOrgs}</div>
                <div className="impact-metric-label">Sample organizations</div>
                <div className="impact-metric-note">{stats.activeDonors} donors · {stats.activeNgos} NGOs (demo)</div>
              </div>
            </div>
          </div>

          <div className="ops-log-panel" aria-label="Simulated alert log preview">
            <div className="ops-log-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <span className="ops-live-tag"><span className="ops-live-dot" />Simulated alert log · {cityConfig.label}</span>
                <span className="ops-log-sub">Demo messages only — no real SMS or email is sent</span>
              </div>
              <button type="button" className="btn btn--ghost btn--sm" onClick={onOpenNotifications}>
                View all ({notifications.length}) <IconArrowRight size={14} />
              </button>
            </div>
            <div className="ops-log-rows">
              {notifications.slice(0, 3).map((n) => {
                const IconComp =
                  n.level === 'warning' || n.level === 'danger'
                    ? IconAlert
                    : n.category === 'claims'
                    ? IconCheckCircle
                    : IconActivity;
                return (
                  <button
                    key={n.id}
                    type="button"
                    className="ops-log-row"
                    onClick={() => (n.donationId ? onNavigate({ name: 'detail', id: n.donationId }) : onOpenNotifications())}
                  >
                    <span className={`notif-icon notif-icon--${n.level === 'danger' ? 'warning' : n.level}`}>
                      <IconComp size={14} />
                    </span>
                    <span className="ops-log-time">{formatClockTime(n.timestamp)}</span>
                    <span className="ops-log-title">{n.title}</span>
                    <span className="ops-log-msg">{n.message}</span>
                    <span className="ops-log-ago">{formatRelativeTime(n.timestamp)}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Featured Sample Donations */}
      <section
        ref={featuredReveal.ref}
        className={`section reveal ${featuredReveal.visible ? 'is-visible' : ''}`}
      >
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-kicker">Sample listings · {cityConfig.label} (demo data)</span>
              <h2 className="section-title">Available right now in {cityConfig.label}</h2>
              <p className="section-subtitle">
                Pick any sample donation below to see why {cityConfig.label} NGOs
                match, keep contacts private until claimed, and test the demo
                handoff.
              </p>
            </div>
            <button type="button" className="btn btn--secondary" onClick={() => onNavigate({ name: 'find' })}>
              See all ({stats.totalAvailable} open) <IconArrowRight size={16} />
            </button>
          </div>
          {featuredDonations.length > 0 ? (
            <div className="donations-grid">
              {featuredDonations.map((d) => (
                <DonationCard
                  key={d.id}
                  donation={d}
                  onViewDetails={(id) => onNavigate({ name: 'detail', id })}
                  onClaim={onClaim}
                />
              ))}
            </div>
          ) : (
            <div className="state-panel">
              <h3>No open sample donations in {cityConfig.label}</h3>
              <p>All {cityConfig.label} sample donations have been claimed or passed their deadline. Post a new donation, reset {cityConfig.label} demo data, or try another city.</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
                <button type="button" className="btn btn--primary" onClick={() => onNavigate({ name: 'donate' })}>
                  Post a donation in {cityConfig.label}
                </button>
                <button type="button" className="btn btn--secondary" onClick={onOpenReset}>
                  <IconRefresh size={14} /> Reset {cityConfig.label} demo
                </button>
                {CITY_LIST.filter((c) => c.id !== selectedCity).map((c) => (
                  <button key={c.id} type="button" className="btn btn--ghost" onClick={() => onCityChange(c.id)}>
                    Switch to {c.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Local Handoff · Demo Route Preview (inspired by example screenshot) */}
      <section className="section--tight" aria-label="Sample local rescue route">
        <div className="container">
          <div className="rescue-route-preview">
            <div className="rescue-route-head">
              <div>
                <span className="section-kicker" style={{ marginBottom: 4 }}>Local handoff · Demo route</span>
                <h2 style={{ fontSize: 'var(--text-2xl)' }}>Shorter routes, faster rescues.</h2>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-secondary)', marginTop: 4 }}>
                  A sample pickup connects a nearby {cityConfig.label} kitchen with a community organisation.
                </p>
              </div>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => onNavigate({ name: 'routes' })}
              >
                {cityConfig.label} · sample route <IconArrowRight size={14} />
              </button>
            </div>

            <div className="rescue-route-track-card">
              <div className="rescue-endpoint">
                <span className="rescue-endpoint-icon rescue-endpoint-icon--donor">
                  <IconBox size={20} />
                </span>
                <div>
                  <strong>Surplus ready</strong>
                  <span>{cityConfig.storyRoute.fromLabel} · {cityConfig.storyRoute.fromArea}</span>
                </div>
              </div>

              <div className="rescue-line-wrap" aria-hidden="true">
                <div className="rescue-line-track">
                  <div className="rescue-dashed-line" />
                  <span className="rescue-moving-marker" />
                </div>
                <span className="rescue-distance-pill">
                  {cityConfig.storyRoute.distanceNote} · pickup window open
                </span>
              </div>

              <div className="rescue-endpoint rescue-endpoint--end">
                <span className="rescue-endpoint-icon rescue-endpoint-icon--ngo">
                  <IconShield size={20} />
                </span>
                <div>
                  <strong>Community partner</strong>
                  <span>{cityConfig.storyRoute.toLabel} (sample NGO)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Community Campaigns & Support Kits (Core: Food Rescue + Extra Ways to Help) */}
      <section className="home-campaigns-wrap" aria-label="Community support campaigns">
        <div className="container">
          <div className="section-header" style={{ marginBottom: 18 }}>
            <div>
              <span className="section-kicker">Community support · {cityConfig.label} demo</span>
              <h2 className="section-title">More ways to help nearby</h2>
              <p className="section-subtitle">
                Surplus food rescue stays first — and you can also preview sponsoring meals,
                flexible demo funds, clothing &amp; toy drives, groceries, and school kits.
              </p>
            </div>
            <button
              type="button"
              id="home-view-campaigns-btn"
              className="btn btn--secondary"
              onClick={() => onNavigate({ name: 'campaigns', initialCategory: campaignFilter })}
            >
              All campaigns &amp; kits <IconArrowRight size={16} />
            </button>
          </div>

          <div
            className="campaign-filter-bar"
            role="tablist"
            aria-label="Filter homepage community campaigns"
          >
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
                  <div className="campaign-card-media" style={{ background: meta.bg, minHeight: 102 }}>
                    <div className="campaign-card-badges">
                      <span className="support-kind-pill" style={{ background: '#fffdf8', color: meta.text, borderColor: meta.border }}>
                        {SUPPORT_KIND_LABEL[cmp.supportKind]}
                      </span>
                      <span className="badge badge--code">Demo</span>
                    </div>
                    <CampaignArtwork category={cmp.category} size={58} />
                  </div>
                  <div className="campaign-card-body">
                    <span className="campaign-cat-kicker" style={{ color: meta.text }}>
                      {meta.shortLabel}
                    </span>
                    <h3 className="campaign-card-title">{cmp.title}</h3>
                    <p className="campaign-card-desc">{cmp.summary}</p>
                    <div className="campaign-meta-row">
                      <IconMapPin size={13} />
                      <span>{cmp.orgName} · {cmp.area}</span>
                    </div>
                    <div className="campaign-card-foot">
                      <button
                        type="button"
                        className={`btn btn--sm ${cmp.supportKind === 'money' ? 'btn--orange' : 'btn--primary'}`}
                        onClick={() =>
                          cmp.supportKind === 'food'
                            ? onNavigate({ name: 'donate' })
                            : onOpenCampaignSupport(cmp)
                        }
                      >
                        {cmp.ctaLabel} <IconArrowRight size={14} />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="home-package-strip">
            <div>
              <strong style={{ fontSize: 'var(--text-base)', color: 'var(--forest-950)' }}>
                Sponsor a package (demo preview)
              </strong>
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)', margin: '2px 0 0' }}>
                Meal kit (₹{SUPPORT_PACKAGES[0].demoCostInr}) · Family grocery kit (₹{SUPPORT_PACKAGES[1].demoCostInr}) ·
                Clothing kit (₹{SUPPORT_PACKAGES[2].demoCostInr}) · Learning kit (₹{SUPPORT_PACKAGES[3].demoCostInr}) — no real charge.
              </p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <button
                type="button"
                className="btn btn--orange btn--sm"
                onClick={() => onOpenPackageSupport(SUPPORT_PACKAGES[0])}
              >
                Preview meal package
              </button>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => onNavigate({ name: 'campaigns' })}
              >
                Compare all 4 kits
              </button>
            </div>
          </div>

          <div style={{ marginTop: 26 }}>
            <CommunityThanksSection selectedCity={selectedCity} supporters={supporters} compact />
          </div>
        </div>
      </section>

      {/* Optional Judge Technical Notes + Prominent Food Safety Notice */}
      <section
        ref={safetyReveal.ref}
        className={`section--tight reveal ${safetyReveal.visible ? 'is-visible' : ''}`}
        style={{ paddingBottom: 56 }}
      >
        <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <details className="tech-details">
            <summary>How it works — optional technical notes for judges</summary>
            <div className="tech-details-body">
              <div className="pitch-grid">
                <div>
                  <strong>What is genuinely functional</strong>
                  <p>
                    Donation posting with validation, dietary/search/status filters,
                    private-until-claimed donor contact gating, live state &amp; counter
                    updates, weighted NGO matching (distance, capacity, diet, readiness,
                    deadline), shorter-route ordering (straight-line distance + swap
                    optimization), and browser storage persistence. A local Node.js +
                    SQLite server (<code>server/</code>) also supports salted password auth and
                    role-protected Admin checks when started locally.
                  </p>
                </div>
                <div>
                  <strong>What is simulated in this demo</strong>
                  <p>
                    Sample listings and sample organizations, impact figures (rough
                    estimates based on demo activity), SMS/alert notifications, pickup
                    handoff OTP codes, live GPS tracking, driving time/distance maps,
                    and the default photo suggestion helper (basic filename + color
                    checks unless a server-side Gemini Vision key is configured in
                    <code>.env</code>).
                  </p>
                </div>
              </div>
            </div>
          </details>

          <div className="safety-banner">
            <div className="safety-banner-icon"><IconShield size={20} /></div>
            <div>
              <h3>Food safety &amp; privacy notice</h3>
              <p>
                FoodBridge does not inspect, certify, or guarantee food safety.
                Donors remain responsible for following local food-safety rules
                and checking food before sharing. Any photo helper output is a
                draft suggestion only and requires human review. Donor contact
                details stay hidden until a donation is claimed.
              </p>
            </div>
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
