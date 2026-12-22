import React from 'react';
import type {
  ActivityEvent,
  AppPage,
  CityId,
  Donation,
  NotificationItem,
  SupporterEntry,
  UserProfile,
  VolunteerInterest,
} from '../types';
import { getCityConfig } from '../data/cities';
import {
  CAMPAIGN_CATEGORY_META,
  FUND_ALLOCATION_DEMO,
  computeCrossCategoryImpact,
  createCityCampaigns,
} from '../data/campaigns';
import {
  computeImpactStats,
  formatClockTime,
  formatRelativeTime,
} from '../utils/format';
import { useCountUp } from '../hooks/useCountUp';
import { useReveal } from '../hooks/useReveal';
import { CampaignArtwork } from '../components/CampaignArtwork';
import { CategoryBarChart, StatusDonutChart } from '../components/ImpactCharts';
import {
  IconActivity,
  IconAlert,
  IconArrowRight,
  IconBox,
  IconCheckCircle,
  IconKey,
  IconLeaf,
  IconRefresh,
  IconShield,
  IconUsers,
} from '../components/Icons';

interface ImpactDashboardPageProps {
  selectedCity: CityId;
  donations: Donation[];
  users: UserProfile[];
  supporters: SupporterEntry[];
  volunteerInterests: VolunteerInterest[];
  activity: ActivityEvent[];
  notifications: NotificationItem[];
  apiMode: 'sqlite-api' | 'local-demo';
  onNavigate: (page: AppPage) => void;
  onOpenNotifications: () => void;
  onOpenReset: () => void;
}

export const ImpactDashboardPage: React.FC<ImpactDashboardPageProps> = ({
  selectedCity,
  donations,
  users,
  supporters,
  volunteerInterests,
  activity,
  notifications,
  apiMode,
  onNavigate,
  onOpenNotifications,
  onOpenReset,
}) => {
  const cityConfig = getCityConfig(selectedCity);
  const stats = computeImpactStats(donations, users);
  const cross = computeCrossCategoryImpact(selectedCity, donations, users, supporters, volunteerInterests);
  const campaigns = createCityCampaigns(selectedCity);

  const cardsReveal = useReveal<HTMLDivElement>();
  const progressReveal = useReveal<HTMLDivElement>();
  const allocReveal = useReveal<HTMLDivElement>();

  const animServings = useCountUp(cross.food.servingsShared, 700, cardsReveal.visible);
  const animMoney = useCountUp(cross.money.totalDemoInr, 750, cardsReveal.visible);
  const animClothingItems = useCountUp(cross.clothing.estimatedItems, 700, cardsReveal.visible);
  const animGroceries = useCountUp(cross.groceries.totalDemoKits, 680, cardsReveal.visible);
  const animEduKits = useCountUp(cross.education.totalDemoKits, 680, cardsReveal.visible);
  const animVolHours = useCountUp(cross.volunteering.baseSampleHours, 700, cardsReveal.visible);

  const maxPeriodKg = Math.max(...stats.periodSeries.map((p) => p.kg), 20);

  return (
    <div className="page-transition">
      <section className="page-header">
        <div
          className="container"
          style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16 }}
        >
          <div>
            <span className="section-kicker">Community impact · Sample demo data · {cityConfig.label}</span>
            <h1>{cityConfig.label} impact across every pillar</h1>
            <p style={{ maxWidth: '68ch' }}>
              SAATH tracks food relief alongside money support, clothing &amp; toy drives, dry groceries,
              education kits, and volunteering. All numbers below come from{' '}
              {apiMode === 'sqlite-api' ? 'demo records and local preview activity' : 'fictional sample data and your browser previews'} —
              never verified outcomes or audited savings.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn--secondary btn--sm" onClick={onOpenNotifications}>
              <IconActivity size={14} /> Simulated activity log
            </button>
            <button type="button" className="btn btn--ghost btn--sm" onClick={onOpenReset}>
              <IconRefresh size={14} /> Reset {cityConfig.label}
            </button>
          </div>
        </div>
      </section>

      <section className="container" style={{ paddingBottom: 56 }}>
        <div className="alert-banner alert-banner--info" style={{ marginBottom: 22 }}>
          <span style={{ display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: 'var(--text-xs)', lineHeight: 1.5 }}>
            <span style={{ flexShrink: 0, marginTop: 2, display: 'inline-flex' }}><IconShield size={16} /></span>
            <span>
              <strong>Transparent demo estimates ({cityConfig.label}):</strong> Every category below labels what the
              number represents, separates fictional sample baselines from your interactive browser previews, and states
              its calculation assumption. Do not treat demo counts as real people helped or verified tax/environmental impact.
            </span>
          </span>
        </div>

        {/* 6-Pillar Cross-Category Impact Grid */}
        <div
          ref={cardsReveal.ref}
          className={`impact-pillar-grid reveal ${cardsReveal.visible ? 'is-visible' : ''}`}
          aria-label="Impact across six community support categories"
        >
          {/* 1. Food Donations */}
          <article className="impact-pillar-card impact-pillar-card--green">
            <div className="impact-pillar-head">
              <div className="impact-pillar-art" style={{ background: CAMPAIGN_CATEGORY_META.food_relief.bg }}>
                <CampaignArtwork category="food_relief" size={44} />
              </div>
              <span className="badge badge--code">Demo data</span>
            </div>
            <h2>Food donations</h2>
            <div className="impact-pillar-primary">
              <span className="impact-pillar-num" id="kpi-servings-rescued">{animServings}</span>
              <span className="impact-pillar-unit">servings shared (est.)</span>
            </div>
            <div className="impact-pillar-substats">
              <div><strong>{cross.food.donationsCollected}</strong><span>{cross.food.donationsCollected === 1 ? 'donation' : 'donations'} collected (demo)</span></div>
              <div><strong id="kpi-kg-redistributed">{Math.round(cross.food.wasteAvoidedKg)} kg</strong><span>est. waste avoided</span></div>
            </div>
            <p className="impact-pillar-formula">
              <strong>Calculation:</strong> {cross.food.formulaNote}
            </p>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => onNavigate({ name: 'find' })}>
              View surplus listings <IconArrowRight size={13} />
            </button>
          </article>

          {/* 2. Money Donations */}
          <article className="impact-pillar-card impact-pillar-card--orange">
            <div className="impact-pillar-head">
              <div className="impact-pillar-art" style={{ background: CAMPAIGN_CATEGORY_META.money_donations.bg }}>
                <CampaignArtwork category="money_donations" size={44} />
              </div>
              <span className="badge badge--code">No real money</span>
            </div>
            <h2>Money donations</h2>
            <div className="impact-pillar-primary">
              <span className="impact-pillar-num">₹{animMoney.toLocaleString('en-IN')}</span>
              <span className="impact-pillar-unit">sample funds raised</span>
            </div>
            <div className="impact-pillar-substats">
              <div><strong>₹{cross.money.baseSampleInr.toLocaleString('en-IN')}</strong><span>fictional base total</span></div>
              <div><strong>₹{cross.money.previewPledgesInr.toLocaleString('en-IN')}</strong><span>your browser previews</span></div>
            </div>
            <p className="impact-pillar-formula">
              <strong>Calculation:</strong> {cross.money.formulaNote}
            </p>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => onNavigate({ name: 'campaigns', initialCategory: 'money_donations' })}>
              See fund campaigns <IconArrowRight size={13} />
            </button>
          </article>

          {/* 3. Clothing & Toy Drives */}
          <article className="impact-pillar-card impact-pillar-card--sage">
            <div className="impact-pillar-head">
              <div className="impact-pillar-art" style={{ background: CAMPAIGN_CATEGORY_META.clothing_toys.bg }}>
                <CampaignArtwork category="clothing_toys" size={44} />
              </div>
              <span className="badge badge--code">Demo data</span>
            </div>
            <h2>Clothing &amp; toy drives</h2>
            <div className="impact-pillar-primary">
              <span className="impact-pillar-num">{animClothingItems}</span>
              <span className="impact-pillar-unit">est. sorted items</span>
            </div>
            <div className="impact-pillar-substats">
              <div><strong>{cross.clothing.totalDemoBundles}</strong><span>bundles ({cross.clothing.previewBundles} preview)</span></div>
              <div><strong>~3 items</strong><span>assumed per bundle</span></div>
            </div>
            <p className="impact-pillar-formula">
              <strong>Assumption:</strong> {cross.clothing.formulaNote}
            </p>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => onNavigate({ name: 'campaigns', initialCategory: 'clothing_toys' })}>
              Explore clothing drive <IconArrowRight size={13} />
            </button>
          </article>

          {/* 4. Groceries & Essentials */}
          <article className="impact-pillar-card impact-pillar-card--lime">
            <div className="impact-pillar-head">
              <div className="impact-pillar-art" style={{ background: CAMPAIGN_CATEGORY_META.groceries.bg }}>
                <CampaignArtwork category="groceries" size={44} />
              </div>
              <span className="badge badge--code">Demo data</span>
            </div>
            <h2>Groceries &amp; essentials</h2>
            <div className="impact-pillar-primary">
              <span className="impact-pillar-num">{animGroceries}</span>
              <span className="impact-pillar-unit">pantry kits (demo)</span>
            </div>
            <div className="impact-pillar-substats">
              <div><strong>~{cross.groceries.estimatedFamilies}</strong><span>households planned (est.)</span></div>
              <div><strong>{cross.groceries.previewKits}</strong><span>browser preview kits</span></div>
            </div>
            <p className="impact-pillar-formula">
              <strong>Assumption:</strong> {cross.groceries.formulaNote}
            </p>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => onNavigate({ name: 'campaigns', initialCategory: 'groceries' })}>
              Explore groceries <IconArrowRight size={13} />
            </button>
          </article>

          {/* 5. Education */}
          <article className="impact-pillar-card impact-pillar-card--amber">
            <div className="impact-pillar-head">
              <div className="impact-pillar-art" style={{ background: CAMPAIGN_CATEGORY_META.education.bg }}>
                <CampaignArtwork category="education" size={44} />
              </div>
              <span className="badge badge--code">Demo data</span>
            </div>
            <h2>Education &amp; supplies</h2>
            <div className="impact-pillar-primary">
              <span className="impact-pillar-num">{animEduKits}</span>
              <span className="impact-pillar-unit">school kits (demo)</span>
            </div>
            <div className="impact-pillar-substats">
              <div><strong>{cross.education.estimatedMaterials.toLocaleString('en-IN')}</strong><span>est. stationery items</span></div>
              <div><strong>{cross.education.previewKits}</strong><span>browser preview kits</span></div>
            </div>
            <p className="impact-pillar-formula">
              <strong>Assumption:</strong> {cross.education.formulaNote}
            </p>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => onNavigate({ name: 'campaigns', initialCategory: 'education' })}>
              Explore education kits <IconArrowRight size={13} />
            </button>
          </article>

          {/* 6. Volunteering */}
          <article className="impact-pillar-card impact-pillar-card--teal">
            <div className="impact-pillar-head">
              <div className="impact-pillar-art" style={{ background: CAMPAIGN_CATEGORY_META.health_community.bg }}>
                <span className="impact-vol-emblem" aria-hidden="true">
                  <IconUsers size={26} />
                </span>
              </div>
              <span className="badge badge--code">Demo data</span>
            </div>
            <h2>Volunteering</h2>
            <div className="impact-pillar-primary">
              <span className="impact-pillar-num">{animVolHours} hrs</span>
              <span className="impact-pillar-unit">sample activities time</span>
            </div>
            <div className="impact-pillar-substats">
              <div><strong>{cross.volunteering.baseActivities}</strong><span>sample activities logged</span></div>
              <div><strong>{cross.volunteering.previewSignups}</strong><span>your interest previews</span></div>
            </div>
            <p className="impact-pillar-formula">
              <strong>Calculation:</strong> {cross.volunteering.formulaNote}
            </p>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => onNavigate({ name: 'volunteer' })}>
              View volunteer roles <IconArrowRight size={13} />
            </button>
          </article>
        </div>

        {/* Sample Fund Allocation Display */}
        <div
          ref={allocReveal.ref}
          className={`saath-impact-band reveal ${allocReveal.visible ? 'is-visible' : ''}`}
          style={{ marginTop: 26, marginBottom: 24 }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
            <div>
              <span className="saath-impact-kicker">Sample fund allocation · Demo model</span>
              <h2 style={{ color: '#fbf7f0', fontSize: 'var(--text-2xl)', margin: 0 }}>
                How sample funds are allocated across campaigns
              </h2>
              <p style={{ color: 'rgba(251,247,240,0.8)', fontSize: 'var(--text-sm)', marginTop: 6, maxWidth: '64ch' }}>
                Illustrative target split applied to ₹{cross.money.totalDemoInr.toLocaleString('en-IN')} in demo funds — real-world reporting requires audited nonprofit accounts.
              </p>
            </div>
            <span className="badge badge--code" style={{ background: 'rgba(251,247,240,0.14)', color: '#fbf7f0' }}>
              Example model · not audited
            </span>
          </div>
          <div className="saath-alloc-list" style={{ marginTop: 18 }}>
            {FUND_ALLOCATION_DEMO.map((row) => {
              const estInr = Math.round((cross.money.totalDemoInr * row.pct) / 100);
              return (
                <div key={row.label} className="saath-alloc-row">
                  <div className="saath-alloc-meta">
                    <span>{row.label}</span>
                    <strong>{row.pct}% · ~₹{estInr.toLocaleString('en-IN')} (demo)</strong>
                  </div>
                  <div className="saath-alloc-track" aria-hidden="true">
                    <div
                      className="saath-alloc-fill"
                      style={{
                        width: allocReveal.visible ? `${row.pct}%` : '0%',
                        background: row.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Campaign Progress Display */}
        <div
          ref={progressReveal.ref}
          className={`card-panel reveal ${progressReveal.visible ? 'is-visible' : ''}`}
          style={{ marginBottom: 26 }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <div>
              <span className="section-kicker" style={{ marginBottom: 4 }}>Campaign progress · {cityConfig.label} demo</span>
              <h2 style={{ fontSize: '1.25rem', margin: 0 }}>Progress across active sample campaigns</h2>
            </div>
            <button type="button" className="btn btn--secondary btn--sm" onClick={() => onNavigate({ name: 'campaigns', initialCategory: 'all' })}>
              Explore all campaigns <IconArrowRight size={14} />
            </button>
          </div>
          <div className="impact-campaign-progress-grid">
            {campaigns.map((cmp) => {
              const meta = CAMPAIGN_CATEGORY_META[cmp.category];
              return (
                <button
                  key={cmp.id}
                  type="button"
                  className="impact-progress-item"
                  onClick={() => onNavigate({ name: 'campaign-detail', id: cmp.id })}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8, width: '100%' }}>
                    <strong style={{ color: 'var(--navy-950)', fontSize: 'var(--text-sm)', textAlign: 'left' }}>
                      {cmp.title}
                    </strong>
                    <span className="mono" style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: meta.text }}>
                      {cmp.progressPct}%
                    </span>
                  </div>
                  <div className="campaign-progress-track" style={{ width: '100%' }} aria-hidden="true">
                    <div
                      className="impact-progress-fill-anim"
                      style={{
                        width: progressReveal.visible ? `${cmp.progressPct}%` : '0%',
                        background:
                          cmp.accent === 'orange'
                            ? '#e05a37'
                            : cmp.accent === 'amber'
                            ? '#c48422'
                            : cmp.accent === 'teal'
                            ? '#2c7a84'
                            : cmp.accent === 'sage'
                            ? '#2d527d'
                            : '#2d6e4e',
                      }}
                    />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--ink-muted)', width: '100%' }}>
                    <span>{cmp.targetLabel}</span>
                    <span>{cmp.progressLabel}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Preserved Detailed Food-Relief Breakdown */}
        <details className="tech-details" style={{ marginBottom: 22 }} open>
          <summary style={{ fontSize: '1rem' }}>
            Detailed food-relief &amp; activity breakdown ({stats.totalPosted} sample/posted food listings)
          </summary>
          <div className="tech-details-body" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div className="kpi-grid" style={{ marginBottom: 0 }}>
              <div className="kpi-card">
                <span className="kpi-label">Available right now</span>
                <div className="kpi-value" style={{ color: 'var(--orange-600)' }}>{cross.food.openListings}</div>
                <span className="kpi-sub">{stats.urgentCount} closing soon · {stats.totalExpired} expired</span>
              </div>
              <div className="kpi-card">
                <span className="kpi-label">Donations collected</span>
                <div className="kpi-value" id="kpi-otp-verified" style={{ color: 'var(--emerald-400)' }}>{cross.food.donationsCollected}</div>
                <span className="kpi-sub">{stats.totalPickupScheduled} scheduled · {stats.totalClaimedOnly} claimed</span>
              </div>
              <div className="kpi-card">
                <span className="kpi-label">Sample NGOs &amp; kitchens</span>
                <div className="kpi-value">{stats.activeNgos}</div>
                <span className="kpi-sub">Fictional demo partners</span>
              </div>
              <div className="kpi-card">
                <span className="kpi-label">Sample donor kitchens</span>
                <div className="kpi-value">{stats.activeDonors}</div>
                <span className="kpi-sub">Cafés, canteens &amp; events</span>
              </div>
            </div>

            <div className="charts-grid">
              <div className="chart-card">
                <h2>Donation status breakdown</h2>
                <p className="chart-card-desc">Available, claimed, pickup scheduled, collected (demo handoff), and expired listings.</p>
                <StatusDonutChart stats={stats} />
              </div>
              <div className="chart-card">
                <h2>Surplus portions by food type</h2>
                <p className="chart-card-desc">Claimed/collected vs. open surplus portions from current demo records.</p>
                <CategoryBarChart stats={stats} />
              </div>
            </div>

            <div className="card-panel" style={{ marginBottom: 0 }}>
              <h2 style={{ fontSize: '1.1rem', marginBottom: 4 }}>Current demo food weight by stage</h2>
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-muted)', marginBottom: 14 }}>
                Derived strictly from today’s listings instead of fabricated monthly history.
              </p>
              <div className="bar-chart-list">
                {stats.periodSeries.map((row) => (
                  <div key={row.label}>
                    <div className="bar-row-head">
                      <strong>{row.label}</strong>
                      <span className="mono" style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)' }}>
                        {row.kg} kg · {row.meals} servings
                      </span>
                    </div>
                    <div className="bar-track">
                      <div className="bar-fill" style={{ width: `${(row.kg / maxPeriodKg) * 100}%`, background: 'linear-gradient(90deg, #162b45, #4ca375)' }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="charts-grid" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
              <div className="chart-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <div><h2>Recent demo activity</h2><p className="chart-card-desc" style={{ marginBottom: 0 }}>Updates from posting, claiming, or handoffs.</p></div>
                  <button type="button" className="btn btn--primary btn--sm" onClick={() => onNavigate({ name: 'find' })}>Browse</button>
                </div>
                <div className="activity-list">
                  {activity.slice(0, 6).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className="activity-row"
                      onClick={() => item.donationId && onNavigate({ name: 'detail', id: item.donationId })}
                    >
                      <div className="activity-left">
                        <span className={`activity-badge-icon activity-badge-icon--${item.type === 'verified' ? 'verified' : item.type === 'claimed' ? 'claimed' : 'posted'}`}>
                          {item.type === 'verified' ? <IconKey size={15} /> : item.type === 'claimed' ? <IconCheckCircle size={15} /> : <IconBox size={15} />}
                        </span>
                        <div className="activity-text">
                          <strong>{item.actor}</strong> — {item.title}
                        </div>
                      </div>
                      <span className="activity-time">{formatRelativeTime(item.timestamp)}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="chart-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <div><h2>Simulated alert log</h2><p className="chart-card-desc" style={{ marginBottom: 0 }}>No real SMS or email is sent.</p></div>
                  <button type="button" className="btn btn--secondary btn--sm" onClick={onOpenNotifications}>Full log</button>
                </div>
                <div className="activity-list">
                  {notifications.slice(0, 5).map((n) => {
                    const IconComp = n.level === 'warning' || n.level === 'danger' ? IconAlert : n.category === 'claims' ? IconCheckCircle : IconActivity;
                    return (
                      <button
                        key={n.id}
                        type="button"
                        className="activity-row"
                        onClick={() => (n.donationId ? onNavigate({ name: 'detail', id: n.donationId }) : onOpenNotifications())}
                      >
                        <div className="activity-left">
                          <span className={`notif-icon notif-icon--${n.level === 'danger' ? 'warning' : n.level}`}><IconComp size={15} /></span>
                          <div className="activity-text">
                            <strong>{n.title}</strong>
                            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-muted)' }}>{n.message}</div>
                          </div>
                        </div>
                        <span className="activity-time">{formatClockTime(n.timestamp)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </details>

        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: 'var(--text-xs)', color: 'var(--ink-muted)', lineHeight: 1.55 }}>
          <IconLeaf size={16} />
          <span>
            Prototype notice: All figures above are fictional sample estimates or browser-local demo previews. No audited financial report, verified carbon savings, or confirmed beneficiary counts are claimed.
          </span>
        </div>
      </section>
    </div>
  );
};
