import React, { useMemo, useState } from 'react';
import type { AppPage, Donation, UserProfile } from '../types';
import { getEffectiveStatus, formatTimeRemaining } from '../utils/format';
import { isUrgentPriority, optimizePickupRoute } from '../utils/intelligence';
import { InteractiveRouteMap } from '../components/InteractiveRouteMap';
import { VerificationBadge } from '../components/VerificationBadge';
import { IconClock, IconMap, IconTruck } from '../components/Icons';

interface RouteOptimizerPageProps {
  donations: Donation[];
  users: UserProfile[];
  currentUser: UserProfile | null;
  onNavigate: (page: AppPage) => void;
}

export const RouteOptimizerPage: React.FC<RouteOptimizerPageProps> = ({
  donations,
  users,
  currentUser,
  onNavigate,
}) => {
  const ngos = useMemo(
    () =>
      users
        .filter((u) => u.role === 'ngo')
        .sort((a, b) => {
          const va = a.verificationStatus === 'verified' ? 0 : 1;
          const vb = b.verificationStatus === 'verified' ? 0 : 1;
          if (va !== vb) return va - vb;
          return b.ratingAvg - a.ratingAvg;
        }),
    [users]
  );

  const [selectedNgoId, setSelectedNgoId] = useState(
    (currentUser?.role === 'ngo' ? currentUser.id : ngos[0]?.id) || ''
  );

  const eligibleDonations = useMemo(
    () =>
      donations.filter((d) => {
        const st = getEffectiveStatus(d);
        return st === 'available' || (st === 'claimed' && !d.claim?.otpVerified);
      }),
    [donations]
  );

  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    eligibleDonations.slice(0, 4).map((d) => d.id)
  );
  const [focusedId, setFocusedId] = useState<string | null>(null);

  const activeNgo = ngos.find((n) => n.id === selectedNgoId) || ngos[0];

  const plan = useMemo(() => {
    if (!activeNgo) return null;
    const picked = eligibleDonations.filter((d) => selectedIds.includes(d.id));
    return optimizePickupRoute(activeNgo, picked);
  }, [activeNgo, eligibleDonations, selectedIds]);

  const toggleDonation = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  if (!activeNgo || !plan) {
    return (
      <div className="container" style={{ paddingBlock: 56 }}>
        <div className="state-panel">
          <h1>No sample NGO available</h1>
          <p>Reset demo data to load sample pickup hubs.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-transition">
      <section className="page-header">
        <div className="container">
          <span className="section-kicker">Demo planner · Not live GPS</span>
          <h1>Finds a shorter pickup order</h1>
          <p>
            When an NGO picks up multiple donations in one trip, choose the
            stops below to see a suggested order that reduces driving distance
            and puts urgent deadlines earlier.
          </p>
        </div>
      </section>

      <section className="container" style={{ paddingBottom: 60 }}>
        <div className="kpi-grid" style={{ marginBottom: 20 }}>
          <div className="kpi-card kpi-card--accent">
            <span className="kpi-label">Shorter trip (est.)</span>
            <div className="kpi-value">{plan.totalDistanceKm.toFixed(1)} km</div>
            <span className="kpi-sub">Compared to {plan.unoptimizedDistanceKm.toFixed(1)} km listed order</span>
          </div>
          <div className="kpi-card">
            <span className="kpi-label">Distance saved (est.)</span>
            <div className="kpi-value">{plan.savedDistanceKm.toFixed(1)} km</div>
            <span className="kpi-sub">Estimated straight-line savings</span>
          </div>
          <div className="kpi-card">
            <span className="kpi-label">Trip time (est.)</span>
            <div className="kpi-value">{plan.totalEtaMinutes} min</div>
            <span className="kpi-sub">~{plan.savedMinutes} min saved vs. listed order</span>
          </div>
          <div className="kpi-card">
            <span className="kpi-label">Stops selected</span>
            <div className="kpi-value">{plan.stops.length}</div>
            <span className="kpi-sub">Start &amp; return: {activeNgo.orgName.slice(0, 20)}</span>
          </div>
        </div>

        <div className="route-layout">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <InteractiveRouteMap
              plan={plan}
              selectedDonationId={focusedId}
              onSelectDonation={(id) => {
                setFocusedId(id);
                onNavigate({ name: 'detail', id });
              }}
            />

            <div className="card-panel">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                <IconTruck size={18} />
                <h2 style={{ fontSize: '1.15rem' }}>Suggested pickup order</h2>
              </div>

              {plan.stops.length === 0 ? (
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-muted)' }}>
                  Check one or more donations on the right to calculate a pickup order.
                </p>
              ) : (
                <div className="matches-list">
                  {plan.stops.map((stop) => (
                    <button
                      key={stop.donation.id}
                      type="button"
                      className="match-row"
                      style={{ cursor: 'pointer', width: '100%', textAlign: 'left', border: focusedId === stop.donation.id ? '1.5px solid var(--forest-900)' : undefined }}
                      onClick={() => onNavigate({ name: 'detail', id: stop.donation.id })}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                        <span className="stop-order-badge">{stop.order}</span>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                            <strong>{stop.donation.title}</strong>
                            {isUrgentPriority(stop.donation) && (
                              <span className="badge badge--urgent" style={{ fontSize: '10px', padding: '2px 7px' }}>Pickup soon</span>
                            )}
                          </div>
                          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)', marginTop: 3 }}>
                            +{stop.distanceFromPrevKm.toFixed(1)} km from previous stop · {stop.donation.pickupArea}
                          </div>
                        </div>
                      </div>
                      <div style={{ textAlign: 'right', flexShrink: 0 }}>
                        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', fontWeight: 700, color: stop.meetsDeadline ? 'var(--forest-800)' : 'var(--status-danger)' }}>
                          ~{stop.etaMinutes} min
                        </div>
                        <div style={{ fontSize: '11px', color: 'var(--ink-muted)' }}>
                          {stop.meetsDeadline ? 'Before deadline' : 'Tight deadline'}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <details className="tech-details">
              <summary>How it works (technical note for judges)</summary>
              <div className="tech-details-body" style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-secondary)', lineHeight: 1.6 }}>
                Uses straight-line Haversine distance between sample campus/city
                coordinates, pulls items closing within 2.5 hours forward, and
                runs a 2-opt swap pass to reduce crossing legs. Times assume ~24
                km/h city speed plus 6 minutes per pickup. It is a local
                simulation and does not use live GPS or traffic data.
              </div>
            </details>
          </div>

          <aside className="card-panel" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="field">
              <label htmlFor="route-ngo-select" className="field-label">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <IconMap size={15} /> Sample NGO hub
                </span>
              </label>
              <select id="route-ngo-select" className="field-select" value={selectedNgoId} onChange={(e) => setSelectedNgoId(e.target.value)}>
                {ngos.map((ngo) => (
                  <option key={ngo.id} value={ngo.id}>{ngo.orgName} ({ngo.area})</option>
                ))}
              </select>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                <VerificationBadge status={activeNgo.verificationStatus} compact />
                <span style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-muted)' }}>
                  Capacity {activeNgo.capacityKg} kg
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ fontSize: 'var(--text-sm)' }}>Pickups to include ({selectedIds.length})</strong>
              <div style={{ display: 'flex', gap: 6 }}>
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => setSelectedIds(eligibleDonations.map((d) => d.id))}>All</button>
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => setSelectedIds([])}>Clear</button>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 420, overflowY: 'auto' }}>
              {eligibleDonations.map((d) => {
                const checked = selectedIds.includes(d.id);
                const urgent = isUrgentPriority(d);
                return (
                  <label key={d.id} className={`route-stop-check ${checked ? 'is-checked' : ''}`}>
                    <input type="checkbox" checked={checked} onChange={() => toggleDonation(d.id)} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <strong style={{ fontSize: 'var(--text-xs)' }}>{d.code} · {d.title}</strong>
                      <div style={{ fontSize: '11px', color: urgent ? 'var(--orange-600)' : 'var(--ink-muted)', marginTop: 2, display: 'flex', alignItems: 'center', gap: 5 }}>
                        <IconClock size={11} />
                        {formatTimeRemaining(d.deadline)} · {d.weightKg} kg · {d.pickupArea}
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
};
