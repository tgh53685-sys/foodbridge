import React from 'react';
import type { AppPage, Donation, NotificationItem } from '../types';
import {
  computeImpactStats,
  formatClockTime,
  formatRelativeTime,
  getEffectiveStatus,
} from '../utils/format';
import { useCountUp } from '../hooks/useCountUp';
import { useReveal } from '../hooks/useReveal';
import { FoodBridgeScene3D } from '../components/FoodBridgeScene3D';
import { DonationCard } from '../components/DonationCard';
import {
  IconActivity,
  IconAlert,
  IconArrowRight,
  IconBox,
  IconCheckCircle,
  IconKey,
  IconRoute,
  IconSearch,
  IconShield,
} from '../components/Icons';

interface HomePageProps {
  donations: Donation[];
  notifications: NotificationItem[];
  onNavigate: (page: AppPage) => void;
  onClaim: (donation: Donation) => void;
  onOpenNotifications: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  donations,
  notifications,
  onNavigate,
  onClaim,
  onOpenNotifications,
}) => {
  const stats = computeImpactStats(donations);
  const mealsRescued = useCountUp(stats.servingsRescued);
  const donationsShared = useCountUp(stats.totalClaimed);
  const otpVerified = useCountUp(stats.totalVerified);
  const partnerOrgs = useCountUp(stats.partnerOrganizations);

  const revealSteps = useReveal<HTMLElement>();
  const revealFeatured = useReveal<HTMLElement>();
  const revealSafety = useReveal<HTMLElement>();

  const featuredDonations = donations
    .filter((d) => getEffectiveStatus(d) === 'available')
    .sort(
      (a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime()
    )
    .slice(0, 3);

  const pendingOtpListing = donations.find(
    (d) => d.status === 'claimed' && d.claim && !d.claim.otpVerified
  );

  return (
    <div className="page-transition">
      {/* Hero Section */}
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <h1 className="hero-title">Good food deserves another destination.</h1>
            <p className="hero-desc">
              FoodBridge connects surplus food from restaurants, college
              canteens, and events with nearby NGOs and shelters—with pickup OTP
              verification and a live operations log.
            </p>
            <div className="hero-cta-row">
              <button
                type="button"
                id="hero-donate-btn"
                className="btn btn--lime btn--lg"
                onClick={() => onNavigate({ name: 'donate' })}
              >
                Donate food
                <IconArrowRight size={18} />
              </button>
              <button
                type="button"
                id="hero-find-btn"
                className="btn btn--secondary btn--lg"
                onClick={() => onNavigate({ name: 'find' })}
              >
                Find food
              </button>
            </div>

            {pendingOtpListing && (
              <button
                type="button"
                className="hero-otp-shortcut"
                onClick={() =>
                  onNavigate({ name: 'detail', id: pendingOtpListing.id })
                }
              >
                <IconKey size={15} />
                <span>
                  <strong>{pendingOtpListing.code}</strong> awaiting pickup OTP
                  handoff · Verify now →
                </span>
              </button>
            )}

            <p className="hero-trust-note">
              <IconShield size={15} />
              Demo operations prototype · OTP &amp; SMS alerts run locally in
              browser storage
            </p>
          </div>

          <FoodBridgeScene3D />
        </div>
      </section>

      {/* Operations Command Telemetry Strip */}
      <section className="section--tight" aria-label="Estimated impact counters">
        <div className="container">
          <div className="impact-strip">
            <div className="impact-strip-top">
              <span className="impact-strip-label">Operations telemetry</span>
              <span className="impact-demo-tag">
                Demo estimates · updates live with claims &amp; OTP handoffs
              </span>
            </div>

            <div className="impact-metrics-grid impact-metrics-grid--4">
              <div className="impact-metric">
                <div className="impact-metric-value">{mealsRescued}</div>
                <div className="impact-metric-label">Meals rescued</div>
                <div className="impact-metric-note">
                  Estimated servings claimed (demo)
                </div>
              </div>

              <div className="impact-metric">
                <div className="impact-metric-value">{donationsShared}</div>
                <div className="impact-metric-label">Donations shared</div>
                <div className="impact-metric-note">
                  Out of {stats.totalPosted} posted demo listings
                </div>
              </div>

              <div className="impact-metric">
                <div className="impact-metric-value" style={{ color: 'var(--emerald-400)' }}>
                  {otpVerified}
                </div>
                <div className="impact-metric-label">OTP handoffs verified</div>
                <div className="impact-metric-note">
                  {stats.totalOtpPending} pickup{stats.totalOtpPending === 1 ? '' : 's'} pending OTP
                </div>
              </div>

              <div className="impact-metric">
                <div className="impact-metric-value">{partnerOrgs}</div>
                <div className="impact-metric-label">Partner organizations</div>
                <div className="impact-metric-note">
                  Demo donors &amp; local NGOs
                </div>
              </div>
            </div>
          </div>

          {/* Live Notification Log Preview Strip */}
          <div className="ops-log-panel" aria-label="Live notification log preview">
            <div className="ops-log-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span className="ops-live-tag">
                  <span className="ops-live-dot" />
                  Live notification log
                </span>
                <span className="ops-log-sub">Simulated dispatch &amp; OTP events (demo)</span>
              </div>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={onOpenNotifications}
              >
                Open full log ({notifications.length})
                <IconArrowRight size={14} />
              </button>
            </div>

            <div className="ops-log-rows">
              {notifications.slice(0, 3).map((n) => {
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
                    className="ops-log-row"
                    onClick={() =>
                      n.donationId
                        ? onNavigate({ name: 'detail', id: n.donationId })
                        : onOpenNotifications()
                    }
                  >
                    <span className={`notif-icon notif-icon--${n.level}`}>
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

      {/* How It Works */}
      <section
        ref={revealSteps.ref}
        className={`section reveal ${revealSteps.visible ? 'is-visible' : ''}`}
      >
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-kicker">Workflow</span>
              <h2 className="section-title">Three verified steps to share a meal</h2>
              <p className="section-subtitle">
                Designed so busy canteen teams and local NGOs can coordinate
                safely—with contact privacy and 6-digit pickup OTP confirmation.
              </p>
            </div>
          </div>

          <div className="steps-grid">
            <article className="step-card reveal-delay-1">
              <div className="step-icon-3d step-icon-3d--green">
                <IconBox size={26} />
              </div>
              <div className="step-num">STEP 01</div>
              <h3 className="step-title">Post surplus food</h3>
              <p className="step-desc">
                Share title, servings, dietary category, pickup area, and
                deadline. Donor phone details remain hidden while browsing.
              </p>
            </article>

            <article className="step-card reveal-delay-2">
              <div className="step-icon-3d step-icon-3d--cream">
                <IconSearch size={26} />
              </div>
              <div className="step-num">STEP 02</div>
              <h3 className="step-title">Find &amp; claim donation</h3>
              <p className="step-desc">
                NGOs filter live listings and submit their organization details.
                Claiming unlocks pickup contact info and issues a 6-digit OTP.
              </p>
            </article>

            <article className="step-card reveal-delay-3">
              <div className="step-icon-3d step-icon-3d--orange">
                <IconRoute size={26} />
              </div>
              <div className="step-num">STEP 03</div>
              <h3 className="step-title">Verify pickup with OTP</h3>
              <p className="step-desc">
                Confirm physical handoff using the demo OTP code. The live log
                and impact metrics update immediately across the dashboard.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Featured Available Donations */}
      <section
        ref={revealFeatured.ref}
        className={`section section--tight reveal ${
          revealFeatured.visible ? 'is-visible' : ''
        }`}
      >
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-kicker">Demo listings</span>
              <h2 className="section-title">Featured available donations</h2>
              <p className="section-subtitle">
                Sample listings ready to inspect, claim, and verify with a demo
                pickup OTP right now.
              </p>
            </div>
            <button
              type="button"
              className="btn btn--secondary"
              onClick={() => onNavigate({ name: 'find' })}
            >
              Browse all ({stats.totalAvailable} open)
              <IconArrowRight size={16} />
            </button>
          </div>

          {featuredDonations.length > 0 ? (
            <div className="donations-grid">
              {featuredDonations.map((donation) => (
                <DonationCard
                  key={donation.id}
                  donation={donation}
                  onViewDetails={(id) => onNavigate({ name: 'detail', id })}
                  onClaim={onClaim}
                />
              ))}
            </div>
          ) : (
            <div className="state-panel">
              <h3>All sample donations have been claimed</h3>
              <p>
                Post a new surplus donation or reset demo data to replay the
                showcase from the start.
              </p>
              <button
                type="button"
                className="btn btn--lime"
                onClick={() => onNavigate({ name: 'donate' })}
              >
                Post a donation
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Safety & Privacy Notice */}
      <section
        ref={revealSafety.ref}
        className={`section section--tight reveal ${
          revealSafety.visible ? 'is-visible' : ''
        }`}
      >
        <div className="container">
          <div className="safety-banner">
            <div className="safety-banner-icon">
              <IconShield size={20} />
            </div>
            <div>
              <h3>Food safety &amp; privacy notice</h3>
              <p>
                Donors are responsible for following local food-safety and
                handling rules. FoodBridge does not inspect, certify, or
                guarantee food. Donor contacts stay hidden until claimed, and
                OTP verification, SMS alerts, and impact figures are simulated
                demo features stored locally in your browser.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
