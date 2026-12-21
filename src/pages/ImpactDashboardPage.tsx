import React from 'react';
import type { ActivityEvent, AppPage, CityId, Donation, NotificationItem, UserProfile } from '../types';
import { getCityConfig } from '../data/cities';
import {
  computeImpactStats,
  formatClockTime,
  formatRelativeTime,
} from '../utils/format';
import { useCountUp } from '../hooks/useCountUp';
import { CategoryBarChart, StatusDonutChart } from '../components/ImpactCharts';
import {
  IconActivity,
  IconAlert,
  IconBox,
  IconCheckCircle,
  IconKey,
  IconLeaf,
  IconRefresh,
  IconShield,
} from '../components/Icons';

interface ImpactDashboardPageProps {
  selectedCity: CityId;
  donations: Donation[];
  users: UserProfile[];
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
  activity,
  notifications,
  apiMode,
  onNavigate,
  onOpenNotifications,
  onOpenReset,
}) => {
  const cityConfig = getCityConfig(selectedCity);
  const stats = computeImpactStats(donations, users);

  const animatedMeals = useCountUp(stats.servingsRescued);
  const animatedKg = useCountUp(Math.round(stats.totalKgRedistributed));
  const animatedCo2 = useCountUp(Math.round(stats.co2PreventedKg));
  const animatedVerified = useCountUp(stats.totalVerified);

  const maxPeriodKg = Math.max(...stats.periodSeries.map((p) => p.kg), 20);

  return (
    <div className="page-transition">
      <section className="page-header">
        <div className="container" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16 }}>
          <div>
            <span className="section-kicker">Demo impact estimates · {cityConfig.label}</span>
            <h1>{cityConfig.label} impact dashboard</h1>
            <p>
              Numbers below update live from {cityConfig.label} records in{' '}
              {apiMode === 'sqlite-api' ? 'saved local server storage' : 'your browser storage'}.
              Because this uses sample listings, values are demo estimates rather than verified real-world impact.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn--secondary btn--sm" onClick={onOpenNotifications}>
              <IconActivity size={14} /> Open simulated alert log
            </button>
            <button type="button" className="btn btn--ghost btn--sm" onClick={onOpenReset}>
              <IconRefresh size={14} /> Reset {cityConfig.label}
            </button>
          </div>
        </div>
      </section>

      <section className="container" style={{ paddingBottom: 56 }}>
        <div className="alert-banner alert-banner--info">
          <span style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 'var(--text-xs)' }}>
            <IconShield size={16} />
            <span>
              <strong>About these estimates ({cityConfig.label}):</strong> Counts add up the current {cityConfig.label} demo records ({stats.totalPosted} sample/posted listings, {stats.activeNgos} sample NGOs, {stats.activeDonors} sample donors). CO₂e and water figures are rough textbook estimates (~2.5 kg CO₂e and ~1,000 L water per kg of food) — not independently audited impact.
            </span>
          </span>
        </div>

        {/* Primary Impact KPIs */}
        <div className="kpi-grid">
          <div className="kpi-card kpi-card--accent">
            <span className="kpi-label">Food redistributed (est.)</span>
            <div className="kpi-value" id="kpi-kg-redistributed">{animatedKg} kg</div>
            <span className="kpi-sub">Total claimed/completed: {stats.totalKgRedistributed} kg</span>
          </div>
          <div className="kpi-card">
            <span className="kpi-label">Meals rescued (est.)</span>
            <div className="kpi-value" id="kpi-servings-rescued">{animatedMeals}</div>
            <span className="kpi-sub">{stats.totalClaimed} claimed · {stats.totalCompleted} completed</span>
          </div>
          <div className="kpi-card">
            <span className="kpi-label">CO₂e prevented (est.)</span>
            <div className="kpi-value" style={{ color: 'var(--emerald-400)' }}>{animatedCo2} kg</div>
            <span className="kpi-sub">~{stats.waterSavedLiters.toLocaleString()} L est. water saved</span>
          </div>
          <div className="kpi-card">
            <span className="kpi-label">Demo handoffs confirmed</span>
            <div className="kpi-value" id="kpi-otp-verified">{animatedVerified}</div>
            <span className="kpi-sub">{stats.totalOtpPending} awaiting code · {stats.totalAvailable} open · {stats.totalExpired} past deadline</span>
          </div>
        </div>

        {/* Secondary Organization Counts */}
        <div className="kpi-grid" style={{ marginBottom: 22 }}>
          <div className="kpi-card"><span className="kpi-label">Total listings</span><div className="kpi-value">{stats.totalPosted}</div><span className="kpi-sub">{stats.claimRate}% claimed (demo)</span></div>
          <div className="kpi-card"><span className="kpi-label">Sample NGOs</span><div className="kpi-value">{stats.activeNgos}</div><span className="kpi-sub">Receiver organizations</span></div>
          <div className="kpi-card"><span className="kpi-label">Sample donors</span><div className="kpi-value">{stats.activeDonors}</div><span className="kpi-sub">Canteens, cafés &amp; events</span></div>
          <div className="kpi-card"><span className="kpi-label">Open right now</span><div className="kpi-value" style={{ color: 'var(--orange-600)' }}>{stats.totalAvailable}</div><span className="kpi-sub">{stats.urgentCount} closing soon</span></div>
        </div>

        {/* Charts */}
        <div className="charts-grid">
          <div className="chart-card">
            <h2>Pickup status breakdown</h2>
            <p className="chart-card-desc">Confirmed demo handoffs, claimed listings awaiting code, open listings, and past-deadline items.</p>
            <StatusDonutChart stats={stats} />
          </div>
          <div className="chart-card">
            <h2>Servings by food type</h2>
            <p className="chart-card-desc">Rescued vs. currently available servings from current app records.</p>
            <CategoryBarChart stats={stats} />
          </div>
        </div>

        {/* Honest Summary Bar (No fabricated historical months) */}
        <div className="card-panel" style={{ marginBottom: 22 }}>
          <h2 style={{ fontSize: '1.2rem', marginBottom: 4 }}>Current demo food totals by stage</h2>
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-muted)', marginBottom: 16 }}>
            We show today’s actual listing totals instead of making up past monthly trends.
          </p>
          <div className="bar-chart-list">
            {stats.periodSeries.map((row) => (
              <div key={row.label}>
                <div className="bar-row-head">
                  <strong>{row.label}</strong>
                  <span className="mono" style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)' }}>
                    {row.kg} kg · {row.meals} meals
                  </span>
                </div>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${(row.kg / maxPeriodKg) * 100}%`, background: 'linear-gradient(90deg, #1b4d3e, #69af28)' }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Activity & Notifications */}
        <div className="charts-grid" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
          <div className="chart-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <div><h2>Recent demo activity</h2><p className="chart-card-desc" style={{ marginBottom: 0 }}>Updates recorded when you post, claim, or hand off food.</p></div>
              <button type="button" className="btn btn--primary btn--sm" onClick={() => onNavigate({ name: 'find' })}>Browse</button>
            </div>
            <div className="activity-list">
              {activity.slice(0, 8).map((item) => (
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
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <div><h2>Simulated alert log</h2><p className="chart-card-desc" style={{ marginBottom: 0 }}>Demo messages only — no real SMS or email is sent.</p></div>
              <button type="button" className="btn btn--secondary btn--sm" onClick={onOpenNotifications}>Full log</button>
            </div>
            <div className="activity-list">
              {notifications.slice(0, 6).map((n) => {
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

        <div style={{ marginTop: 22, display: 'flex', alignItems: 'center', gap: 10, fontSize: 'var(--text-xs)', color: 'var(--ink-muted)' }}>
          <IconLeaf size={16} />
          <span>Environmental estimates use illustrative factors (2.5 kg CO₂e/kg and 1,000 L water/kg). Values are not externally audited.</span>
        </div>
      </section>
    </div>
  );
};
