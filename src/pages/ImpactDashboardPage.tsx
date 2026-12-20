import React from 'react';
import type { ActivityEvent, AppPage, Donation, NotificationItem } from '../types';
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
  activity: ActivityEvent[];
  notifications: NotificationItem[];
  onNavigate: (page: AppPage) => void;
  onOpenNotifications: () => void;
  onOpenReset: () => void;
}

export const ImpactDashboardPage: React.FC<ImpactDashboardPageProps> = ({
  donations,
  activity,
  notifications,
  onNavigate,
  onOpenNotifications,
  onOpenReset,
}) => {
  const stats = computeImpactStats(donations);

  const animatedRescued = useCountUp(stats.servingsRescued);
  const animatedClaimed = useCountUp(stats.totalClaimed);
  const animatedVerified = useCountUp(stats.totalVerified);
  const animatedPosted = useCountUp(stats.totalPosted);

  return (
    <div className="page-transition">
      <section className="page-header">
        <div
          className="container"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            gap: 16,
          }}
        >
          <div>
            <span className="section-kicker">Operations telemetry</span>
            <h1>Impact dashboard</h1>
            <p>
              Live estimates calculated from donations posted, claimed, and
              OTP-verified in this browser session.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={onOpenNotifications}
            >
              <IconActivity size={14} />
              Open notification log
            </button>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={onOpenReset}
            >
              <IconRefresh size={14} />
              Reset demo data
            </button>
          </div>
        </div>
      </section>

      <section className="container" style={{ paddingBottom: 56 }}>
        <div className="alert-banner alert-banner--info">
          <span
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              fontSize: 'var(--text-xs)',
            }}
          >
            <IconShield size={16} />
            <span>
              <strong>Demo estimates only:</strong> All metrics, OTP handoffs,
              and notification logs are simulated locally from app activity
              rather than independently verified impact.
            </span>
          </span>
        </div>

        {/* KPI Grid */}
        <div className="kpi-grid">
          <div className="kpi-card kpi-card--accent">
            <span className="kpi-label">Est. servings rescued</span>
            <div className="kpi-value" id="kpi-servings-rescued">
              {animatedRescued}
            </div>
            <span className="kpi-sub">
              ~{stats.estimatedKgRescued} kg rough demo estimate
            </span>
          </div>

          <div className="kpi-card">
            <span className="kpi-label">OTP handoffs verified</span>
            <div
              className="kpi-value"
              id="kpi-otp-verified"
              style={{ color: 'var(--emerald-400)' }}
            >
              {animatedVerified}
            </div>
            <span className="kpi-sub">
              {stats.totalOtpPending} pickup{stats.totalOtpPending === 1 ? '' : 's'} awaiting OTP
            </span>
          </div>

          <div className="kpi-card">
            <span className="kpi-label">Donations claimed</span>
            <div className="kpi-value" id="kpi-donations-claimed">
              {animatedClaimed}
            </div>
            <span className="kpi-sub">{stats.claimRate}% of posted listings</span>
          </div>

          <div className="kpi-card">
            <span className="kpi-label">Donations posted</span>
            <div className="kpi-value" id="kpi-donations-posted">
              {animatedPosted}
            </div>
            <span className="kpi-sub">
              {stats.totalAvailable} open · {stats.totalExpired} expired
            </span>
          </div>
        </div>

        {/* Visual Summary Charts */}
        <div className="charts-grid">
          <div className="chart-card">
            <h2>Pickup status breakdown</h2>
            <p className="chart-card-desc">
              Verified OTP handoffs, pending claims, open listings, and expired
              windows.
            </p>
            <StatusDonutChart stats={stats} />
          </div>

          <div className="chart-card">
            <h2>Servings by food category</h2>
            <p className="chart-card-desc">
              Estimated servings claimed vs. currently open across categories.
            </p>
            <CategoryBarChart stats={stats} />
          </div>
        </div>

        {/* Activity & Notification Split */}
        <div className="charts-grid" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
          <div className="chart-card">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
                marginBottom: 14,
              }}
            >
              <div>
                <h2>Recent activity</h2>
                <p className="chart-card-desc" style={{ marginBottom: 0 }}>
                  Posts, claims, and verified OTP handoffs.
                </p>
              </div>
              <button
                type="button"
                className="btn btn--lime btn--sm"
                onClick={() => onNavigate({ name: 'find' })}
              >
                Browse
              </button>
            </div>

            {activity.length === 0 ? (
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-muted)' }}>
                No activity recorded yet.
              </p>
            ) : (
              <div className="activity-list">
                {activity.slice(0, 8).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="activity-row"
                    onClick={() =>
                      onNavigate({ name: 'detail', id: item.donationId })
                    }
                  >
                    <div className="activity-left">
                      <span
                        className={`activity-badge-icon activity-badge-icon--${item.type}`}
                      >
                        {item.type === 'verified' ? (
                          <IconKey size={16} />
                        ) : item.type === 'claimed' ? (
                          <IconCheckCircle size={16} />
                        ) : (
                          <IconBox size={16} />
                        )}
                      </span>
                      <div className="activity-text">
                        <strong>{item.actor}</strong>{' '}
                        {item.type === 'verified'
                          ? 'verified OTP for'
                          : item.type === 'claimed'
                          ? 'claimed'
                          : 'posted'}{' '}
                        <span
                          style={{
                            color: 'var(--ink-primary)',
                            fontWeight: 600,
                          }}
                        >
                          {item.title}
                        </span>
                      </div>
                    </div>
                    <span className="activity-time">
                      {formatRelativeTime(item.timestamp)}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="chart-card">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
                marginBottom: 14,
              }}
            >
              <div>
                <h2>Live notification log</h2>
                <p className="chart-card-desc" style={{ marginBottom: 0 }}>
                  Simulated SMS &amp; ops alerts (demo).
                </p>
              </div>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={onOpenNotifications}
              >
                Full log
              </button>
            </div>

            {notifications.length === 0 ? (
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-muted)' }}>
                Log cleared. Actions will appear here live.
              </p>
            ) : (
              <div className="activity-list">
                {notifications.slice(0, 6).map((n) => {
                  const IconComp =
                    n.category === 'claims'
                      ? n.level === 'warning'
                        ? IconKey
                        : IconCheckCircle
                      : n.level === 'warning'
                      ? IconAlert
                      : IconActivity;
                  return (
                    <button
                      key={n.id}
                      type="button"
                      className="activity-row"
                      onClick={() =>
                        n.donationId
                          ? onNavigate({ name: 'detail', id: n.donationId })
                          : onOpenNotifications()
                      }
                    >
                      <div className="activity-left">
                        <span className={`notif-icon notif-icon--${n.level}`}>
                          <IconComp size={15} />
                        </span>
                        <div className="activity-text">
                          <strong>{n.title}</strong>
                          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-muted)', marginTop: 2 }}>
                            {n.message}
                          </div>
                        </div>
                      </div>
                      <span className="activity-time" style={{ fontFamily: 'var(--font-mono)' }}>
                        {formatClockTime(n.timestamp)}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div
          style={{
            marginTop: 24,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            fontSize: 'var(--text-xs)',
            color: 'var(--ink-muted)',
          }}
        >
          <IconLeaf size={16} />
          <span>
            Weight estimate uses a simple 0.45 kg-per-serving assumption purely
            for prototype illustration.
          </span>
        </div>
      </section>
    </div>
  );
};
