import React from 'react';
import type { ActivityEvent, AppPage, Donation, NotificationItem, UserProfile } from '../types';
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
  donations,
  users,
  activity,
  notifications,
  apiMode,
  onNavigate,
  onOpenNotifications,
  onOpenReset,
}) => {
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
            <span className="section-kicker">Verified database telemetry</span>
            <h1>Advanced impact dashboard</h1>
            <p>
              Real statistics aggregated directly from {apiMode === 'sqlite-api' ? 'SQLite database records' : 'local browser storage records'}. Sample demo records are clearly flagged.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn--secondary btn--sm" onClick={onOpenNotifications}>
              <IconActivity size={14} /> Open notification log
            </button>
            <button type="button" className="btn btn--ghost btn--sm" onClick={onOpenReset}>
              <IconRefresh size={14} /> Reset demo
            </button>
          </div>
        </div>
      </section>

      <section className="container" style={{ paddingBottom: 56 }}>
        <div className="alert-banner alert-banner--info">
          <span style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 'var(--text-xs)' }}>
            <IconShield size={16} />
            <span>
              <strong>Transparent methodology:</strong> Counts reflect actual stored records ({stats.totalPosted} donations, {stats.activeNgos} active NGOs, {stats.activeDonors} active donors). Environmental figures use rough FAO/EPA-inspired estimates (~2.5 kg CO₂e &amp; ~1,000 L water per kg saved) and include clearly marked demo seed listings.
            </span>
          </span>
        </div>

        {/* Primary Impact KPIs */}
        <div className="kpi-grid">
          <div className="kpi-card kpi-card--accent">
            <span className="kpi-label">Food redistributed</span>
            <div className="kpi-value" id="kpi-kg-redistributed">{animatedKg} kg</div>
            <span className="kpi-sub">Exact sum: {stats.totalKgRedistributed} kg saved</span>
          </div>
          <div className="kpi-card">
            <span className="kpi-label">Estimated meals served</span>
            <div className="kpi-value" id="kpi-servings-rescued">{animatedMeals}</div>
            <span className="kpi-sub">{stats.totalClaimed} claimed · {stats.totalCompleted} completed</span>
          </div>
          <div className="kpi-card">
            <span className="kpi-label">Est. CO₂e prevented</span>
            <div className="kpi-value" style={{ color: 'var(--emerald-400)' }}>{animatedCo2} kg</div>
            <span className="kpi-sub">~{stats.waterSavedLiters.toLocaleString()} L est. water saved</span>
          </div>
          <div className="kpi-card">
            <span className="kpi-label">OTP handoffs verified</span>
            <div className="kpi-value" id="kpi-otp-verified">{animatedVerified}</div>
            <span className="kpi-sub">{stats.totalOtpPending} pending · {stats.totalAvailable} open · {stats.totalExpired} expired</span>
          </div>
        </div>

        {/* Secondary Organization Counts */}
        <div className="kpi-grid" style={{ marginBottom: 22 }}>
          <div className="kpi-card"><span className="kpi-label">Total donations</span><div className="kpi-value">{stats.totalPosted}</div><span className="kpi-sub">{stats.claimRate}% claim rate</span></div>
          <div className="kpi-card"><span className="kpi-label">Active NGOs</span><div className="kpi-value">{stats.activeNgos}</div><span className="kpi-sub">Participating receivers</span></div>
          <div className="kpi-card"><span className="kpi-label">Active donors</span><div className="kpi-value">{stats.activeDonors}</div><span className="kpi-sub">Restaurants, canteens &amp; events</span></div>
          <div className="kpi-card"><span className="kpi-label">Pending pickups</span><div className="kpi-value" style={{ color: 'var(--orange-400)' }}>{stats.totalAvailable}</div><span className="kpi-sub">{stats.urgentCount} marked urgent</span></div>
        </div>

        {/* Charts */}
        <div className="charts-grid">
          <div className="chart-card">
            <h2>Pickup status breakdown</h2>
            <p className="chart-card-desc">Verified handoffs, pending OTPs, open donations, and blocked expired windows.</p>
            <StatusDonutChart stats={stats} />
          </div>
          <div className="chart-card">
            <h2>Servings by food category</h2>
            <p className="chart-card-desc">Rescued vs. currently open servings computed from stored records.</p>
            <CategoryBarChart stats={stats} />
          </div>
        </div>

        {/* Real DB Flow Summary Bar (No fabricated historical months!) */}
        <div className="card-panel" style={{ marginBottom: 22 }}>
          <h2 style={{ fontSize: '1.2rem', marginBottom: 4 }}>Current redistribution pipeline (actual stored records)</h2>
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-muted)', marginBottom: 16 }}>
            We show live stored cohorts instead of invented weekly/monthly historical curves. Connect persistent daily logs over time to populate multi-month comparisons.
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
                  <div className="bar-fill" style={{ width: `${(row.kg / maxPeriodKg) * 100}%`, background: '#9be055' }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Activity & Notifications */}
        <div className="charts-grid" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
          <div className="chart-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <div><h2>Recent activity</h2><p className="chart-card-desc" style={{ marginBottom: 0 }}>Audit feed across all lifecycle events.</p></div>
              <button type="button" className="btn btn--lime btn--sm" onClick={() => onNavigate({ name: 'find' })}>Browse</button>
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
              <div><h2>Live notification log</h2><p className="chart-card-desc" style={{ marginBottom: 0 }}>Simulated dispatch &amp; OTP alerts.</p></div>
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
