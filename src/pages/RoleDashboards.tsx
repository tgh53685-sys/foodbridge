import React, { useMemo, useState } from 'react';
import type {
  AppPage,
  CityId,
  ComplaintItem,
  Donation,
  FoodCategory,
  RatingItem,
  UserProfile,
  VerificationStatus,
} from '../types';
import { CITY_LIST, getCityConfig } from '../data/cities';
import {
  CATEGORY_LIST,
  computeImpactStats,
  formatDateTime,
  formatTimeRemaining,
  getEffectiveStatus,
} from '../utils/format';
import {
  LIFECYCLE_STEPS,
  isUrgentPriority,
  matchNgosForDonation,
} from '../utils/intelligence';
import { VerificationBadge } from '../components/VerificationBadge';
import {
  IconAlert,
  IconArrowRight,
  IconMap,
  IconRefresh,
  IconShield,
  IconSparkles,
} from '../components/Icons';

/* ==========================================================================
   1. DONOR DASHBOARD
   ========================================================================== */
export const DonorDashboardPage: React.FC<{
  selectedCity: CityId;
  currentUser: UserProfile | null;
  donations: Donation[];
  users: UserProfile[];
  ratings: RatingItem[];
  onNavigate: (page: AppPage) => void;
}> = ({ selectedCity, currentUser, donations, users, ratings, onNavigate }) => {
  const cityConfig = getCityConfig(selectedCity);
  const mine = useMemo(
    () =>
      currentUser
        ? donations.filter((d) => d.donorId === currentUser.id || d.donorName === currentUser.orgName)
        : donations.slice(0, 5),
    [donations, currentUser]
  );

  const personalStats = computeImpactStats(mine, users);
  const myRatings = currentUser
    ? ratings.filter((r) => r.toOrgId === currentUser.id || r.toOrgName === currentUser.orgName)
    : ratings;

  return (
    <div className="page-transition container" style={{ paddingBlock: '28px 64px' }}>
      <div className="section-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6, flexWrap: 'wrap' }}>
            <span className="section-kicker" style={{ marginBottom: 0 }}>Donor dashboard · {cityConfig.label}</span>
            {currentUser && <VerificationBadge status={currentUser.verificationStatus} compact />}
          </div>
          <h1>{currentUser ? currentUser.orgName : `Sample donor workspace (${cityConfig.label})`}</h1>
          <p className="section-subtitle">
            Post surplus food in {cityConfig.label}, see why nearby sample NGOs fit, and follow each pickup to handoff.
          </p>
        </div>
        <button type="button" className="btn btn--primary" onClick={() => onNavigate({ name: 'donate' })}>
          <IconSparkles size={16} /> Donate surplus food
        </button>
      </div>

      {!currentUser && (
        <div className="alert-banner alert-banner--info">
          <span style={{ fontSize: 'var(--text-xs)' }}>Viewing a sample {cityConfig.label} donor preview. Sign in with a sample Donor account to view only that organization’s listings.</span>
          <button type="button" className="btn btn--secondary btn--sm" onClick={() => onNavigate({ name: 'auth' })}>Sign in</button>
        </div>
      )}

      <div className="kpi-grid">
        <div className="kpi-card kpi-card--accent"><span className="kpi-label">Meals rescued (est.)</span><div className="kpi-value">{personalStats.servingsRescued}</div><span className="kpi-sub">Demo estimate from listings</span></div>
        <div className="kpi-card"><span className="kpi-label">Food shared (est.)</span><div className="kpi-value">{personalStats.totalKgRedistributed} kg</div><span className="kpi-sub">CO₂e est. {personalStats.co2PreventedKg} kg</span></div>
        <div className="kpi-card"><span className="kpi-label">Listings posted</span><div className="kpi-value">{mine.length}</div><span className="kpi-sub">{personalStats.totalAvailable} open · {personalStats.totalCompleted} completed</span></div>
        <div className="kpi-card"><span className="kpi-label">Awaiting pickup code</span><div className="kpi-value" style={{ color: 'var(--orange-600)' }}>{personalStats.totalOtpPending}</div><span className="kpi-sub">Demo handoff pending</span></div>
      </div>

      <div className="card-panel" style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: '1.2rem', marginBottom: 14 }}>Your sample listings &amp; pickup status</h2>
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Food item</th>
                <th>Qty</th>
                <th>Status</th>
                <th>Best match / Claimed by</th>
                <th>Deadline</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {mine.map((d) => {
                const topMatch = matchNgosForDonation(d, users)[0];
                const step = LIFECYCLE_STEPS.find((s) => s.key === d.lifecycleStatus);
                return (
                  <tr key={d.id}>
                    <td className="mono">{d.code}</td>
                    <td><strong>{d.title}</strong></td>
                    <td className="mono">{d.servings} / {d.weightKg} kg</td>
                    <td><span className="veg-chip">{step?.label || d.lifecycleStatus}</span></td>
                    <td style={{ fontSize: 'var(--text-xs)' }}>
                      {d.claim
                        ? `Claimed by ${d.claim.organizationName}`
                        : topMatch
                        ? `${topMatch.ngo.orgName} (${topMatch.score}% fit)`
                        : '—'}
                    </td>
                    <td style={{ fontSize: 'var(--text-xs)' }}>{formatTimeRemaining(d.deadline)}</td>
                    <td>
                      <button type="button" className="btn btn--secondary btn--sm" onClick={() => onNavigate({ name: 'detail', id: d.id })}>
                        Manage
                      </button>
                    </td>
                  </tr>
                );
              })}
              {mine.length === 0 && (
                <tr><td colSpan={7} style={{ textAlign: 'center', color: 'var(--ink-muted)' }}>No donations posted in {cityConfig.label} yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {myRatings.length > 0 && (
        <div className="card-panel">
          <h2 style={{ fontSize: '1.15rem', marginBottom: 12 }}>Recent NGO feedback (sample)</h2>
          <div className="matches-list">
            {myRatings.map((r) => (
              <div key={r.id} className="match-row">
                <div>
                  <strong>{r.score} ★ — {r.fromName}</strong>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)', marginTop: 3 }}>“{r.comment}”</div>
                </div>
                <span className="mono" style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-muted)' }}>{r.donationCode}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

/* ==========================================================================
   2. NGO DASHBOARD
   ========================================================================== */
export const NgoDashboardPage: React.FC<{
  selectedCity: CityId;
  currentUser: UserProfile | null;
  donations: Donation[];
  users: UserProfile[];
  onCityChange: (city: CityId) => void;
  onNavigate: (page: AppPage) => void;
  onClaim: (d: Donation) => void;
  onOpenReset: () => void;
  onUpdateNgoProfile: (userId: string, patch: Partial<UserProfile>) => Promise<void>;
}> = ({ selectedCity, currentUser, donations, users, onCityChange, onNavigate, onClaim, onOpenReset, onUpdateNgoProfile }) => {
  const cityConfig = getCityConfig(selectedCity);
  const activeNgo =
    (currentUser?.role === 'ngo' && users.some((u) => u.id === currentUser.id) ? currentUser : null) ||
    users.find((u) => u.role === 'ngo' && u.verificationStatus === 'verified') ||
    users.find((u) => u.role === 'ngo') ||
    null;

  const [capKg, setCapKg] = useState(String(activeNgo?.capacityKg ?? 60));
  const [reqKg, setReqKg] = useState(String(activeNgo?.requiredQuantityKg ?? 30));
  const [maxDist, setMaxDist] = useState(String(activeNgo?.maxDistanceKm ?? 10));
  const [pickupAvail, setPickupAvail] = useState(Boolean(activeNgo?.pickupAvailable ?? true));
  const [prefs, setPrefs] = useState<FoodCategory[]>(activeNgo?.dietaryPrefs ?? ['vegetarian', 'vegan', 'bakery']);
  const [saving, setSaving] = useState(false);

  const openRanked = useMemo(() => {
    if (!activeNgo) return [];
    return donations
      .filter((d) => getEffectiveStatus(d) === 'available')
      .map((d) => {
        const res = matchNgosForDonation(d, [activeNgo])[0];
        return { donation: d, match: res };
      })
      .sort((a, b) => {
        const ua = isUrgentPriority(a.donation) ? 1 : 0;
        const ub = isUrgentPriority(b.donation) ? 1 : 0;
        if (ua !== ub) return ub - ua;
        return (b.match?.score || 0) - (a.match?.score || 0);
      });
  }, [donations, activeNgo]);

  const urgentOpen = openRanked.filter((x) => isUrgentPriority(x.donation) && x.match?.eligible);
  const myClaims = donations.filter(
    (d) =>
      d.status === 'claimed' &&
      activeNgo &&
      (d.claim?.ngoId === activeNgo.id || d.claim?.organizationName === activeNgo.orgName)
  );

  const saveCapacity = async () => {
    if (!activeNgo) return;
    setSaving(true);
    try {
      await onUpdateNgoProfile(activeNgo.id, {
        capacityKg: Number(capKg) || 40,
        requiredQuantityKg: Number(reqKg) || 20,
        maxDistanceKm: Number(maxDist) || 10,
        pickupAvailable: pickupAvail,
        dietaryPrefs: prefs,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-transition container" style={{ paddingBlock: '28px 64px' }}>
      <div className="section-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6, flexWrap: 'wrap' }}>
            <span className="section-kicker" style={{ marginBottom: 0 }}>NGO dashboard · {cityConfig.label} sample</span>
            {activeNgo && <VerificationBadge status={activeNgo.verificationStatus} compact />}
          </div>
          <h1>{activeNgo ? activeNgo.orgName : `NGO workspace (${cityConfig.label})`}</h1>
          <p className="section-subtitle">
            See suitable nearby {cityConfig.label} listings, spot pickups closing soon, update your food preferences, and plan a shorter pickup order.
          </p>
        </div>
        <button type="button" className="btn btn--secondary" onClick={() => onNavigate({ name: 'routes' })}>
          <IconMap size={16} /> Plan shorter pickup order
        </button>
      </div>

      {urgentOpen.length > 0 && (
        <div
          className="alert-banner alert-banner--error"
          style={{
            background: 'var(--bg-tint-orange)',
            borderColor: 'rgba(220, 109, 47, 0.38)',
            color: 'var(--orange-600)',
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 'var(--text-sm)' }}>
            <IconAlert size={18} />
            <strong>{urgentOpen.length} suitable sample listing{urgentOpen.length === 1 ? '' : 's'} closing soon!</strong>
          </span>
          <button type="button" className="btn btn--orange btn--sm" onClick={() => onNavigate({ name: 'detail', id: urgentOpen[0].donation.id })}>
            Review {urgentOpen[0].donation.code}
          </button>
        </div>
      )}

      <div className="detail-grid" style={{ gridTemplateColumns: 'minmax(0, 1.35fr) minmax(0, 0.75fr)' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <section className="card-panel">
            <h2 style={{ fontSize: '1.2rem', marginBottom: 14 }}>Suitable nearby listings ({cityConfig.label})</h2>
            <div className="matches-list">
              {openRanked.map(({ donation: d, match }) => (
                <div key={d.id} className="match-row" style={{ flexWrap: 'wrap' }}>
                  <div style={{ flex: 1, minWidth: 220 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <strong className="mono">{d.code}</strong>
                      <strong>{d.title}</strong>
                      {isUrgentPriority(d) && <span className="badge badge--urgent" style={{ fontSize: '10px', padding: '2px 7px' }}>Pickup soon</span>}
                      <VerificationBadge status={d.donorVerification} compact />
                    </div>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)', marginTop: 4 }}>
                      {match?.distanceKm.toFixed(1)} km (~{match?.estimatedDriveMins} min est.) · {d.servings} meals ({d.weightKg} kg) · {formatTimeRemaining(d.deadline)}
                    </div>
                    <div style={{ fontSize: '11px', fontWeight: 600, color: match?.eligible ? 'var(--emerald-400)' : 'var(--orange-600)', marginTop: 3 }}>
                      {match?.eligible ? match.reasons.slice(0, 2).join(' · ') : match?.warnings[0]}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span className={`match-score-pill ${match?.eligible ? '' : 'is-warn'}`}>{match?.score || 0}% fit</span>
                    <button type="button" className="btn btn--secondary btn--sm" onClick={() => onNavigate({ name: 'detail', id: d.id })}>View</button>
                    {match?.eligible && (
                      <button type="button" className="btn btn--primary btn--sm" onClick={() => onClaim(d)}>Claim</button>
                    )}
                  </div>
                </div>
              ))}
              {openRanked.length === 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-start' }}>
                  <p style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-muted)' }}>
                    No open sample donations in {cityConfig.label} right now. Post one, reset this city’s demo data, or switch cities.
                  </p>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button type="button" className="btn btn--primary btn--sm" onClick={() => onNavigate({ name: 'donate' })}>Donate food</button>
                    <button type="button" className="btn btn--secondary btn--sm" onClick={onOpenReset}><IconRefresh size={13} /> Reset {cityConfig.label}</button>
                    {CITY_LIST.filter((c) => c.id !== selectedCity).map((c) => (
                      <button key={c.id} type="button" className="btn btn--ghost btn--sm" onClick={() => onCityChange(c.id)}>Try {c.label}</button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>

          <section className="card-panel">
            <h2 style={{ fontSize: '1.2rem', marginBottom: 14 }}>Your claimed pickups ({myClaims.length})</h2>
            <div className="matches-list">
              {myClaims.map((d) => (
                <div key={d.id} className="match-row">
                  <div>
                    <strong>{d.code} · {d.title}</strong>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)', marginTop: 3 }}>
                      {d.servings} meals ({d.weightKg} kg) · {LIFECYCLE_STEPS.find((s) => s.key === d.lifecycleStatus)?.label}
                      {d.claim && !d.claim.otpVerified ? ' · awaiting demo code' : ''}
                    </div>
                  </div>
                  <button type="button" className="btn btn--secondary btn--sm" onClick={() => onNavigate({ name: 'detail', id: d.id })}>
                    Track / code
                  </button>
                </div>
              ))}
              {myClaims.length === 0 && (
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-muted)' }}>Claim a listing above to start pickup tracking.</p>
              )}
            </div>
          </section>
        </div>

        {/* Organization Capacity Manager */}
        <aside className="card-panel" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 style={{ fontSize: '1.15rem' }}>Capacity &amp; preferences</h2>
          <div className="field-row">
            <div className="field">
              <label className="field-label" style={{ fontSize: 'var(--text-xs)' }}>Capacity (kg)</label>
              <input type="number" className="field-input" value={capKg} onChange={(e) => setCapKg(e.target.value)} />
            </div>
            <div className="field">
              <label className="field-label" style={{ fontSize: 'var(--text-xs)' }}>Daily need (kg)</label>
              <input type="number" className="field-input" value={reqKg} onChange={(e) => setReqKg(e.target.value)} />
            </div>
          </div>
          <div className="field">
            <label className="field-label" style={{ fontSize: 'var(--text-xs)' }}>Max pickup distance (km)</label>
            <input type="number" className="field-input" value={maxDist} onChange={(e) => setMaxDist(e.target.value)} />
          </div>
          <label className="checkbox-card" style={{ padding: 11 }}>
            <input type="checkbox" checked={pickupAvail} onChange={(e) => setPickupAvail(e.target.checked)} />
            <span style={{ fontSize: 'var(--text-xs)' }}>Pickup helper available right now</span>
          </label>
          <div className="field">
            <span className="field-label" style={{ fontSize: 'var(--text-xs)' }}>Accepted food types</span>
            <div className="chip-bar">
              {CATEGORY_LIST.map((cat) => (
                <button
                  key={cat.value}
                  type="button"
                  className={`filter-chip ${prefs.includes(cat.value) ? 'is-active' : ''}`}
                  onClick={() =>
                    setPrefs((p) => (p.includes(cat.value) ? p.filter((x) => x !== cat.value) : [...p, cat.value]))
                  }
                >
                  {cat.shortLabel}
                </button>
              ))}
            </div>
          </div>
          <button type="button" className="btn btn--primary btn--block" disabled={saving} onClick={saveCapacity}>
            {saving ? 'Saving...' : 'Save & refresh matches'}
          </button>
        </aside>
      </div>
    </div>
  );
};

/* ==========================================================================
   3. ADMIN DASHBOARD
   ========================================================================== */
export const AdminDashboardPage: React.FC<{
  selectedCity: CityId;
  currentUser: UserProfile | null;
  users: UserProfile[];
  donations: Donation[];
  complaints: ComplaintItem[];
  onNavigate: (page: AppPage) => void;
  onVerifyUser: (userId: string, status: VerificationStatus, suspended?: boolean) => Promise<void>;
  onUpdateComplaint: (id: string, status: ComplaintItem['status'], note: string) => Promise<void>;
}> = ({ selectedCity, currentUser, users, donations, complaints, onNavigate, onVerifyUser, onUpdateComplaint }) => {
  const cityConfig = getCityConfig(selectedCity);
  const [tab, setTab] = useState<'verification' | 'complaints' | 'donations'>('verification');
  const stats = computeImpactStats(donations, users);
  const nonAdmins = users.filter((u) => u.role !== 'admin');
  const pendingCount = nonAdmins.filter((u) => u.verificationStatus === 'pending' || u.verificationStatus === 'unverified').length;
  const openComplaints = complaints.filter((c) => c.status === 'open' || c.status === 'investigating').length;

  return (
    <div className="page-transition container" style={{ paddingBlock: '28px 64px' }}>
      <div className="section-header">
        <div>
          <span className="section-kicker">Admin review panel · {cityConfig.label} sample data</span>
          <h1>Verification &amp; issue review</h1>
          <p className="section-subtitle">
            Review {cityConfig.label} sample NGO and donor verification statuses, check reported issues, and see listings blocked after their pickup deadline.
          </p>
        </div>
        {currentUser?.role !== 'admin' && (
          <button type="button" className="btn btn--orange btn--sm" onClick={() => onNavigate({ name: 'auth' })}>
            <IconShield size={15} /> Sign in as Admin for full actions
          </button>
        )}
      </div>

      <div className="kpi-grid">
        <div className="kpi-card kpi-card--accent"><span className="kpi-label">Pending review</span><div className="kpi-value">{pendingCount}</div><span className="kpi-sub">Never marked verified before approval</span></div>
        <div className="kpi-card"><span className="kpi-label">Open reports</span><div className="kpi-value" style={{ color: openComplaints ? 'var(--orange-600)' : 'var(--emerald-400)' }}>{openComplaints}</div><span className="kpi-sub">{complaints.length} sample reports</span></div>
        <div className="kpi-card"><span className="kpi-label">Sample orgs</span><div className="kpi-value">{stats.activeNgos + stats.activeDonors}</div><span className="kpi-sub">{stats.activeDonors} donors · {stats.activeNgos} NGOs</span></div>
        <div className="kpi-card"><span className="kpi-label">Blocked past deadline</span><div className="kpi-value">{stats.totalExpired}</div><span className="kpi-sub">Claims turned off automatically</span></div>
      </div>

      <div className="chip-bar" style={{ marginBottom: 18 }}>
        <button type="button" className={`filter-chip ${tab === 'verification' ? 'is-active' : ''}`} onClick={() => setTab('verification')}>
          Organizations ({nonAdmins.length})
        </button>
        <button type="button" className={`filter-chip ${tab === 'complaints' ? 'is-active' : ''}`} onClick={() => setTab('complaints')}>
          Reports ({complaints.length})
        </button>
        <button type="button" className={`filter-chip ${tab === 'donations' ? 'is-active' : ''}`} onClick={() => setTab('donations')}>
          All listings ({donations.length})
        </button>
      </div>

      {tab === 'verification' && (
        <div className="card-panel">
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Sample organization</th>
                  <th>Role</th>
                  <th>Area</th>
                  <th>Status</th>
                  <th>Rating</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {nonAdmins.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <strong>{u.orgName}</strong>
                      <div style={{ fontSize: '11px', color: 'var(--ink-muted)' }}>{u.name} · {u.orgType}</div>
                    </td>
                    <td className="mono">{u.role.toUpperCase()}</td>
                    <td style={{ fontSize: 'var(--text-xs)' }}>{u.area}</td>
                    <td><VerificationBadge status={u.verificationStatus} compact />{u.suspended && <span className="veg-chip" style={{ color: 'var(--status-danger)', marginLeft: 6 }}>Suspended</span>}</td>
                    <td className="mono">{u.ratingCount ? `${u.ratingAvg}★` : '—'}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        <button type="button" className="btn btn--primary btn--sm" disabled={u.verificationStatus === 'verified'} onClick={() => onVerifyUser(u.id, 'verified', false)}>Verify</button>
                        <button type="button" className="btn btn--secondary btn--sm" onClick={() => onVerifyUser(u.id, 'pending', false)}>Pending</button>
                        <button type="button" className="btn btn--ghost btn--sm" onClick={() => onVerifyUser(u.id, 'rejected', !u.suspended)}>
                          {u.suspended ? 'Reinstate' : 'Suspend'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'complaints' && (
        <div className="card-panel">
          <div className="matches-list">
            {complaints.map((c) => (
              <div key={c.id} className="match-row" style={{ flexWrap: 'wrap', alignItems: 'flex-start' }}>
                <div style={{ flex: 1, minWidth: 240 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <strong>{c.reason}</strong>
                    <span className="badge badge--code">{c.status}</span>
                    {c.donationCode && <span className="mono" style={{ fontSize: '11px', color: 'var(--forest-800)', fontWeight: 700 }}>{c.donationCode}</span>}
                  </div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)', marginTop: 4 }}>
                    Target: <strong>{c.targetOrgName}</strong> · Reported by {c.reporterName} · {formatDateTime(c.createdAt)}
                  </div>
                  <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-muted)', marginTop: 4 }}>{c.details}</p>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <button type="button" className="btn btn--secondary btn--sm" onClick={() => onUpdateComplaint(c.id, 'investigating', 'Under admin review')}>Investigate</button>
                  <button type="button" className="btn btn--primary btn--sm" onClick={() => onUpdateComplaint(c.id, 'resolved', 'Resolved in review')}>Resolve</button>
                  <button type="button" className="btn btn--ghost btn--sm" onClick={() => onUpdateComplaint(c.id, 'dismissed', 'Dismissed after check')}>Dismiss</button>
                </div>
              </div>
            ))}
            {complaints.length === 0 && <p style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-muted)' }}>No reports filed.</p>}
          </div>
        </div>
      )}

      {tab === 'donations' && (
        <div className="card-panel">
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Surplus listing</th>
                  <th>Donor status (demo)</th>
                  <th>Review note</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {donations.map((d) => {
                  const st = getEffectiveStatus(d);
                  const suspicious = d.donorVerification !== 'verified' && d.vegType === 'non-veg' && d.weightKg >= 8;
                  return (
                    <tr key={d.id}>
                      <td className="mono">{d.code}</td>
                      <td><strong>{d.title}</strong></td>
                      <td><VerificationBadge status={d.donorVerification} compact /></td>
                      <td style={{ fontSize: 'var(--text-xs)', fontWeight: suspicious ? 600 : 400, color: suspicious ? 'var(--orange-600)' : 'var(--ink-muted)' }}>
                        {suspicious ? 'Extra check (unverified + non-veg)' : st === 'expired' ? 'Expired — claims blocked' : 'Normal (demo)'}
                      </td>
                      <td><span className="veg-chip">{st.replace('_', ' ')}</span></td>
                      <td>
                        <button type="button" className="btn btn--secondary btn--sm" onClick={() => onNavigate({ name: 'detail', id: d.id })}>
                          Inspect <IconArrowRight size={13} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
