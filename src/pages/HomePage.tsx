import React from 'react';
import type { AppPage, Donation, NotificationItem, UserProfile } from '../types';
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
  IconCheckCircle,
  IconKey,
  IconMap,
  IconRoute,
  IconShield,
  IconSparkles,
} from '../components/Icons';

interface HomePageProps {
  donations: Donation[];
  users: UserProfile[];
  notifications: NotificationItem[];
  onNavigate: (page: AppPage) => void;
  onClaim: (donation: Donation) => void;
  onOpenNotifications: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  donations,
  users,
  notifications,
  onNavigate,
  onClaim,
  onOpenNotifications,
}) => {
  const stats = computeImpactStats(donations, users);
  const mealsRescued = useCountUp(stats.servingsRescued);
  const kgSaved = useCountUp(Math.round(stats.totalKgRedistributed));
  const otpVerified = useCountUp(stats.totalVerified);
  const activeOrgs = useCountUp(stats.activeNgos + stats.activeDonors);

  const revealInnov = useReveal<HTMLElement>();
  const revealFeatured = useReveal<HTMLElement>();
  const revealPitch = useReveal<HTMLElement>();

  const featuredDonations = donations
    .filter((d) => getEffectiveStatus(d) === 'available')
    .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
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
              FoodBridge is an AI-assisted food redistribution ecosystem connecting
              restaurants, college canteens, and events with the best-matched
              nearby NGOs—featuring photo recognition, smart matching, route
              optimization, and 7-stage pickup OTP tracking.
            </p>
            <div className="hero-cta-row">
              <button type="button" id="hero-donate-btn" className="btn btn--lime btn--lg" onClick={() => onNavigate({ name: 'donate' })}>
                <IconSparkles size={18} />
                Donate with AI
              </button>
              <button type="button" id="hero-find-btn" className="btn btn--secondary btn--lg" onClick={() => onNavigate({ name: 'find' })}>
                Find food
              </button>
              <button type="button" className="btn btn--ghost btn--lg" onClick={() => onNavigate({ name: 'routes' })}>
                <IconMap size={18} />
                Route map
              </button>
            </div>

            {pendingOtpListing && (
              <button
                type="button"
                className="hero-otp-shortcut"
                onClick={() => onNavigate({ name: 'detail', id: pendingOtpListing.id })}
              >
                <IconKey size={15} />
                <span>
                  <strong>{pendingOtpListing.code}</strong> awaiting pickup OTP handoff · Track &amp; verify →
                </span>
              </button>
            )}

            <p className="hero-trust-note">
              <IconShield size={15} />
              Role dashboards (Donor · NGO · Admin) · Demo estimates clearly labeled
            </p>
          </div>

          <FoodBridgeScene3D />
        </div>
      </section>

      {/* Telemetry Strip & Embedded Live Log */}
      <section className="section--tight" aria-label="Operations telemetry">
        <div className="container">
          <div className="impact-strip">
            <div className="impact-strip-top">
              <span className="impact-strip-label">Operations telemetry</span>
              <span className="impact-demo-tag">Derived from active records · sample demo data flagged</span>
            </div>
            <div className="impact-metrics-grid impact-metrics-grid--4">
              <div className="impact-metric">
                <div className="impact-metric-value">{mealsRescued}</div>
                <div className="impact-metric-label">Meals rescued</div>
                <div className="impact-metric-note">Est. servings redistributed</div>
              </div>
              <div className="impact-metric">
                <div className="impact-metric-value">{kgSaved} kg</div>
                <div className="impact-metric-label">Food saved</div>
                <div className="impact-metric-note">~{stats.co2PreventedKg} kg CO₂e est.</div>
              </div>
              <div className="impact-metric">
                <div className="impact-metric-value" style={{ color: 'var(--emerald-400)' }}>{otpVerified}</div>
                <div className="impact-metric-label">OTP handoffs verified</div>
                <div className="impact-metric-note">{stats.totalOtpPending} pending · {stats.urgentCount} urgent open</div>
              </div>
              <div className="impact-metric">
                <div className="impact-metric-value">{activeOrgs}</div>
                <div className="impact-metric-label">Active orgs</div>
                <div className="impact-metric-note">{stats.activeDonors} donors · {stats.activeNgos} NGOs</div>
              </div>
            </div>
          </div>

          <div className="ops-log-panel" aria-label="Live notification log">
            <div className="ops-log-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span className="ops-live-tag"><span className="ops-live-dot" />Live notification log</span>
                <span className="ops-log-sub">Urgent alerts, matches &amp; OTP events (simulated demo)</span>
              </div>
              <button type="button" className="btn btn--ghost btn--sm" onClick={onOpenNotifications}>
                Open full log ({notifications.length}) <IconArrowRight size={14} />
              </button>
            </div>
            <div className="ops-log-rows">
              {notifications.slice(0, 3).map((n) => {
                const IconComp = n.level === 'warning' || n.level === 'danger' ? IconAlert : n.category === 'claims' ? IconCheckCircle : IconActivity;
                return (
                  <button
                    key={n.id}
                    type="button"
                    className="ops-log-row"
                    onClick={() => (n.donationId ? onNavigate({ name: 'detail', id: n.donationId }) : onOpenNotifications())}
                  >
                    <span className={`notif-icon notif-icon--${n.level === 'danger' ? 'warning' : n.level}`}><IconComp size={14} /></span>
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

      {/* 3 Core Hackathon Innovations */}
      <section ref={revealInnov.ref} className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-kicker">Core innovations</span>
              <h2 className="section-title">What makes FoodBridge intelligent</h2>
              <p className="section-subtitle">
                Three working engines that turn basic donation posting into an automated, safety-aware redistribution network.
              </p>
            </div>
          </div>
          <div className="steps-grid">
            <article className="step-card" style={{ cursor: 'pointer' }} onClick={() => onNavigate({ name: 'donate' })}>
              <div className="step-icon-3d step-icon-3d--green"><IconSparkles size={24} /></div>
              <div className="step-num">INNOVATION 01</div>
              <h3 className="step-title">AI Food Photo Analysis</h3>
              <p className="step-desc">Suggests dish name, category, quantity, allergens, storage tips, and visible quality cues—using Gemini Vision API when configured or an honest heuristic fallback.</p>
            </article>
            <article className="step-card" style={{ cursor: 'pointer' }} onClick={() => onNavigate({ name: 'ngo-dashboard' })}>
              <div className="step-icon-3d step-icon-3d--cream"><IconShield size={24} /></div>
              <div className="step-num">INNOVATION 02</div>
              <h3 className="step-title">Smart NGO Matching</h3>
              <p className="step-desc">Multi-factor scoring ranks NGOs by Haversine distance, kg capacity, veg/non-veg compatibility, pickup availability, and urgent remaining pickup windows.</p>
            </article>
            <article className="step-card" style={{ cursor: 'pointer' }} onClick={() => onNavigate({ name: 'routes' })}>
              <div className="step-icon-3d step-icon-3d--orange"><IconRoute size={24} /></div>
              <div className="step-num">INNOVATION 03</div>
              <h3 className="step-title">2-Opt Route Optimization</h3>
              <p className="step-desc">Combines urgency weighting with 2-opt local search to minimize multi-stop pickup distance and flag deadline feasibility on an interactive map.</p>
            </article>
          </div>
        </div>
      </section>

      {/* Featured Available Donations */}
      <section ref={revealFeatured.ref} className={`section section--tight reveal ${revealFeatured.visible ? 'is-visible' : ''}`}>
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-kicker">Urgent &amp; open listings</span>
              <h2 className="section-title">Featured available donations</h2>
            </div>
            <button type="button" className="btn btn--secondary" onClick={() => onNavigate({ name: 'find' })}>
              Browse all ({stats.totalAvailable} open) <IconArrowRight size={16} />
            </button>
          </div>
          {featuredDonations.length > 0 ? (
            <div className="donations-grid">
              {featuredDonations.map((d) => (
                <DonationCard key={d.id} donation={d} onViewDetails={(id) => onNavigate({ name: 'detail', id })} onClaim={onClaim} />
              ))}
            </div>
          ) : (
            <div className="state-panel">
              <h3>All open donations are claimed</h3>
              <button type="button" className="btn btn--lime" onClick={() => onNavigate({ name: 'donate' })}>Post a donation</button>
            </div>
          )}
        </div>
      </section>

      {/* Hackathon Innovation Pitch Summary */}
      <section ref={revealPitch.ref} className={`section reveal ${revealPitch.visible ? 'is-visible' : ''}`}>
        <div className="container">
          <div className="card-panel" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div>
              <span className="section-kicker">About this platform</span>
              <h2 className="section-title" style={{ fontSize: '1.8rem' }}>From college hackathons to city-scale food rescue</h2>
            </div>
            <div className="pitch-grid">
              <div><strong>Problem solved</strong><p>Tonnes of edible surplus from college events, canteens, and restaurants spoil daily because donors lack fast, trusted coordination with nearby shelters.</p></div>
              <div><strong>How AI is used</strong><p>Server-side Gemini Vision API analyzes food photos for draft listing metadata, handling guidance, and visual anomalies—never overriding human safety checks.</p></div>
              <div><strong>Key differentiator</strong><p>Unlike basic bulletin boards, FoodBridge scores NGO fit automatically, enforces dietary/expiry rules, optimizes multi-stop routes, and audits handoffs via OTP + 7-stage tracking.</p></div>
              <div><strong>Future scalability</strong><p>Designed to evolve from a campus pilot with SQLite into a multi-city PostgreSQL + Redis dispatch platform with live fleet GPS and FSSAI verification APIs.</p></div>
            </div>
            <div className="safety-banner" style={{ padding: 16 }}>
              <div className="safety-banner-icon" style={{ width: 34, height: 34 }}><IconShield size={16} /></div>
              <div>
                <h3>Food safety &amp; privacy notice</h3>
                <p>Donors remain responsible for local food-safety compliance. FoodBridge and its AI assistant do not inspect, certify, or guarantee food. Donor contacts stay hidden until accepted.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
