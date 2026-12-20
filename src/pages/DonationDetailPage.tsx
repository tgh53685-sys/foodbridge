import React, { useMemo, useState } from 'react';
import type {
  AppPage,
  Donation,
  LifecycleStatus,
  UserProfile,
} from '../types';
import {
  CATEGORY_META,
  formatDateTime,
  formatOtpDisplay,
  formatTimeRemaining,
  getEffectiveStatus,
  isUrgentDeadline,
} from '../utils/format';
import {
  LIFECYCLE_STEPS,
  STORAGE_META,
  matchNgosForDonation,
} from '../utils/intelligence';
import { DonationImage } from '../components/DonationImage';
import { RouteMiniMap } from '../components/RouteMiniMap';
import { VerificationBadge } from '../components/VerificationBadge';
import {
  IconArrowLeft,
  IconCheck,
  IconCheckCircle,
  IconCopy,
  IconEye,
  IconEyeOff,
  IconFlag,
  IconKey,
  IconLock,
  IconMapPin,
  IconPhone,
  IconShield,
  IconSparkles,
  IconStar,
  IconTruck,
  IconUnlock,
  IconUsers,
} from '../components/Icons';

interface DonationDetailPageProps {
  donation: Donation | undefined;
  users: UserProfile[];
  currentUser: UserProfile | null;
  onNavigate: (page: AppPage) => void;
  onClaim: (donation: Donation) => void;
  onVerifyOtp: (donationId: string, enteredOtp: string) => Promise<boolean>;
  onAdvanceLifecycle: (donationId: string, step: LifecycleStatus, note?: string, partner?: string) => Promise<void>;
  onSubmitRating: (payload: { donationId: string; donationCode: string; toOrgId?: string; toOrgName: string; score: number; comment: string }) => Promise<void>;
  onSubmitComplaint: (payload: { donationId: string; donationCode: string; targetOrgName: string; reason: string; details: string }) => Promise<void>;
  onToast: (message: string, tone: 'success' | 'info' | 'error') => void;
}

export const DonationDetailPage: React.FC<DonationDetailPageProps> = ({
  donation,
  users,
  currentUser,
  onNavigate,
  onClaim,
  onVerifyOtp,
  onAdvanceLifecycle,
  onSubmitRating,
  onSubmitComplaint,
  onToast,
}) => {
  const [copied, setCopied] = useState(false);
  const [otpCopied, setOtpCopied] = useState(false);
  const [showOtp, setShowOtp] = useState(true);
  const [otpInput, setOtpInput] = useState('');
  const [otpError, setOtpError] = useState('');
  const [partnerName, setPartnerName] = useState('');
  const [advancing, setAdvancing] = useState(false);

  // Rating & Complaint inline forms
  const [showRating, setShowRating] = useState(false);
  const [score, setScore] = useState(5);
  const [comment, setComment] = useState('');
  const [showReport, setShowReport] = useState(false);
  const [reportReason, setReportReason] = useState('Pickup delay / communication');
  const [reportDetails, setReportDetails] = useState('');

  const matches = useMemo(
    () => (donation ? matchNgosForDonation(donation, users) : []),
    [donation, users]
  );

  if (!donation) {
    return (
      <div className="page-transition container" style={{ paddingBlock: 56 }}>
        <div className="state-panel">
          <h1>Listing not found</h1>
          <p>This donation may have been cleared when demo data was reset.</p>
          <button type="button" className="btn btn--lime" onClick={() => onNavigate({ name: 'find' })}>
            Back to Find food
          </button>
        </div>
      </div>
    );
  }

  const status = getEffectiveStatus(donation);
  const urgent = isUrgentDeadline(donation);
  const category = CATEGORY_META[donation.category];
  const currentStepIdx = LIFECYCLE_STEPS.findIndex((s) => s.key === donation.lifecycleStatus);
  const nextStep =
    currentStepIdx >= 0 && currentStepIdx < LIFECYCLE_STEPS.length - 1
      ? LIFECYCLE_STEPS[currentStepIdx + 1]
      : null;

  const isOtpVerified = Boolean(donation.claim?.otpVerified);
  const canSeePrivate =
    currentUser?.role === 'admin' ||
    (currentUser && currentUser.id === donation.donorId) ||
    status === 'claimed' ||
    status === 'completed';

  const handleCopySummary = async () => {
    const otpLine = donation.claim
      ? `\nPickup OTP (DEMO): ${donation.claim.pickupOtp} (${donation.claim.otpVerified ? 'VERIFIED' : 'PENDING'})`
      : '';
    const text = `FoodBridge [${donation.code}] (DEMO)\n${donation.title}\n${donation.servings} meals (~${donation.weightKg} kg)\nPickup: ${donation.pickupAddress}\nDonor: ${donation.donorName} — ${donation.donorContact}${otpLine}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      onToast('Pickup summary copied.', 'success');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      onToast('Clipboard unavailable.', 'info');
    }
  };

  const handleCopyOtp = async () => {
    if (!donation.claim) return;
    setOtpInput(donation.claim.pickupOtp);
    setOtpError('');
    try {
      await navigator.clipboard.writeText(donation.claim.pickupOtp);
      setOtpCopied(true);
      onToast('Demo OTP copied & filled.', 'info');
      window.setTimeout(() => setOtpCopied(false), 2000);
    } catch {
      onToast('Demo OTP filled.', 'info');
    }
  };

  const handleVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = otpInput.replace(/\D/g, '');
    if (cleaned.length !== 6) {
      setOtpError('Enter the 6-digit pickup OTP code.');
      return;
    }
    const ok = await onVerifyOtp(donation.id, cleaned);
    if (!ok) {
      setOtpError('Code does not match the issued 6-digit demo OTP.');
      return;
    }
    setOtpError('');
    setOtpInput('');
  };

  const handleAdvance = async (step: LifecycleStatus) => {
    setAdvancing(true);
    try {
      await onAdvanceLifecycle(
        donation.id,
        step,
        step === 'pickup_assigned' && partnerName.trim()
          ? `Assigned pickup partner: ${partnerName.trim()} (simulated demo dispatch).`
          : `Status updated in simulated demo tracking mode.`,
        partnerName.trim() || undefined
      );
      setPartnerName('');
    } finally {
      setAdvancing(false);
    }
  };

  const handleRatingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmitRating({
      donationId: donation.id,
      donationCode: donation.code,
      toOrgId: donation.donorId,
      toOrgName: donation.donorName,
      score,
      comment: comment.trim() || 'Smooth food rescue coordination.',
    });
    setShowRating(false);
    setComment('');
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmitComplaint({
      donationId: donation.id,
      donationCode: donation.code,
      targetOrgName:
        currentUser?.role === 'donor' && donation.claim
          ? donation.claim.organizationName
          : donation.donorName,
      reason: reportReason,
      details: reportDetails.trim() || 'Submitted via donation details screen.',
    });
    setShowReport(false);
    setReportDetails('');
  };

  return (
    <div className="page-transition container" style={{ paddingBlock: '26px 64px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
        <button type="button" className="breadcrumb-btn" style={{ marginBottom: 0 }} onClick={() => onNavigate({ name: 'find' })}>
          <IconArrowLeft size={16} />
          Back to Find food
        </button>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => setShowRating((v) => !v)}>
            <IconStar size={14} /> Rate
          </button>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => setShowReport((v) => !v)}>
            <IconFlag size={14} /> Report issue
          </button>
        </div>
      </div>

      {showRating && (
        <form onSubmit={handleRatingSubmit} className="inline-drawer-card" style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <strong>Rate handoff experience with {donation.donorName}</strong>
            <div style={{ display: 'flex', gap: 4 }}>
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  className={`star-btn ${score >= n ? 'is-active' : ''}`}
                  onClick={() => setScore(n)}
                  aria-label={`Rate ${n} stars`}
                >
                  ★
                </button>
              ))}
            </div>
          </div>
          <div className="field-row" style={{ alignItems: 'center' }}>
            <input
              type="text"
              className="field-input"
              placeholder="Optional feedback on food condition, labeling, or pickup speed..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="submit" className="btn btn--lime btn--sm">Submit feedback</button>
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => setShowRating(false)}>Cancel</button>
            </div>
          </div>
        </form>
      )}

      {showReport && (
        <form onSubmit={handleReportSubmit} className="inline-drawer-card inline-drawer-card--warn" style={{ marginBottom: 20 }}>
          <strong>Report a safety, quality, or coordination issue</strong>
          <div className="field-row">
            <select className="field-select" value={reportReason} onChange={(e) => setReportReason(e.target.value)}>
              <option>Pickup delay / communication</option>
              <option>Food packaging damaged</option>
              <option>Suspected spoilage / temperature issue</option>
              <option>Quantity mismatch</option>
              <option>Suspicious account activity</option>
            </select>
            <input
              type="text"
              className="field-input"
              placeholder="Brief details for Admin review..."
              value={reportDetails}
              onChange={(e) => setReportDetails(e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="submit" className="btn btn--orange btn--sm">Send report to Admin</button>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setShowReport(false)}>Cancel</button>
          </div>
        </form>
      )}

      <div className="detail-grid">
        {/* Main Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <article className="detail-hero-card">
            <div className="detail-image-wrap">
              <DonationImage
                src={donation.photoDataUrl || donation.image}
                category={donation.category}
                alt={`${category.label} food: ${donation.title}`}
                loading="eager"
              />
              <div className="donation-media-scrim" aria-hidden="true" />
              <div className="donation-media-badges">
                {status === 'available' && urgent && (
                  <span className="badge badge--urgent"><span className="badge-dot" />Urgent priority</span>
                )}
                {status === 'available' && !urgent && (
                  <span className="badge badge--available"><span className="badge-dot" />Available</span>
                )}
                {status === 'completed' && (
                  <span className="badge badge--verified"><span className="badge-dot" />Completed</span>
                )}
                {status === 'claimed' && !isOtpVerified && (
                  <span className="badge badge--otp-pending"><span className="badge-dot" />OTP pending</span>
                )}
                {status === 'claimed' && isOtpVerified && (
                  <span className="badge badge--verified"><span className="badge-dot" />Picked up</span>
                )}
                {status === 'expired' && (
                  <span className="badge badge--expired">Expired — blocked</span>
                )}
                <span className="badge badge--code">{donation.code}</span>
              </div>
            </div>

            <div className="detail-content">
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                <span className="category-chip" style={{ background: category.bg, color: category.text }}>
                  {category.label}
                </span>
                <span className="veg-chip">{donation.vegType.toUpperCase()}</span>
                <VerificationBadge status={donation.donorVerification} compact />
                <span style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-muted)' }}>
                  Posted {formatDateTime(donation.createdAt)}
                </span>
              </div>

              <h1 style={{ fontSize: 'var(--text-2xl)' }}>{donation.title}</h1>
              <p style={{ color: 'var(--ink-secondary)', lineHeight: 1.65 }}>{donation.description}</p>

              <div className="detail-facts">
                <div className="fact-item"><span className="fact-label">Quantity</span><span className="fact-value">{donation.servings} meals · {donation.weightKg} kg</span></div>
                <div className="fact-item"><span className="fact-label">Storage requirement</span><span className="fact-value">{STORAGE_META[donation.storageReq]?.label}</span></div>
                <div className="fact-item"><span className="fact-label">Preparation time</span><span className="fact-value">{formatDateTime(donation.preparedAt)}</span></div>
                <div className="fact-item"><span className="fact-label">Safe distribution deadline</span><span className="fact-value">{formatDateTime(donation.deadline)} ({formatTimeRemaining(donation.deadline)})</span></div>
                <div className="fact-item"><span className="fact-label">Allergens</span><span className="fact-value">{donation.allergens.length ? donation.allergens.join(', ') : 'None declared'}</span></div>
                <div className="fact-item"><span className="fact-label">Public pickup area</span><span className="fact-value">{donation.pickupArea}</span></div>
              </div>

              {donation.aiAnalysis && (
                <div className="ai-result-card" style={{ marginTop: 4 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 'var(--text-xs)', color: 'var(--lime-300)', fontWeight: 700 }}>
                    <IconSparkles size={15} />
                    {donation.aiAnalysis.engineLabel}
                  </div>
                  <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)' }}>
                    {donation.aiAnalysis.spoilageSignals[0]}
                  </p>
                  <p style={{ fontSize: '11px', color: 'var(--orange-400)' }}>
                    {donation.aiAnalysis.safetyDisclaimer}
                  </p>
                </div>
              )}

              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 'var(--text-xs)', color: 'var(--emerald-400)', fontWeight: 600 }}>
                <IconCheckCircle size={16} />
                Donor confirmed manual inspection &amp; safe handling responsibility
              </div>
            </div>
          </article>

          {/* 7-Stage Donation Tracking Lifecycle */}
          <section className="card-panel" aria-label="7-stage donation tracking">
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 14 }}>
              <div>
                <h2 style={{ fontSize: '1.2rem' }}>Live donation lifecycle tracking</h2>
                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-muted)' }}>
                  7-stage chain of custody with timestamps. Live GPS is simulated in demonstration mode.
                </p>
              </div>
              <span className="mono-pill">SIMULATED DEMO TRACKING</span>
            </div>

            <div className="lifecycle-grid">
              {LIFECYCLE_STEPS.map((step, idx) => {
                const entry = [...donation.lifecycleHistory].reverse().find((h) => h.step === step.key);
                const isDone = idx <= currentStepIdx;
                const isCurrent = idx === currentStepIdx;
                return (
                  <div key={step.key} className={`lifecycle-node ${isDone ? 'is-done' : ''} ${isCurrent ? 'is-current' : ''}`}>
                    <div className="lifecycle-dot">{isDone ? '✓' : idx + 1}</div>
                    <div style={{ minWidth: 0 }}>
                      <div className="lifecycle-title">{step.label}</div>
                      <div className="lifecycle-meta">
                        {entry
                          ? `${formatDateTime(entry.timestamp)} · ${entry.actor}`
                          : 'Pending'}
                      </div>
                      {entry?.note && (
                        <div style={{ fontSize: '11px', color: 'var(--ink-muted)', marginTop: 2 }}>{entry.note}</div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {status === 'claimed' && nextStep && (
              <div className="lifecycle-action-bar">
                {nextStep.key === 'pickup_assigned' && (
                  <input
                    type="text"
                    className="field-input"
                    style={{ maxWidth: 260 }}
                    placeholder="Pickup volunteer / runner name"
                    value={partnerName}
                    onChange={(e) => setPartnerName(e.target.value)}
                  />
                )}
                <button
                  type="button"
                  id="advance-lifecycle-btn"
                  className="btn btn--secondary btn--sm"
                  disabled={advancing}
                  onClick={() => handleAdvance(nextStep.key)}
                >
                  <IconTruck size={15} />
                  {advancing ? 'Updating...' : `Advance to: ${nextStep.label}`}
                </button>
              </div>
            )}
          </section>

          {/* Smart NGO Matching Recommendations */}
          <section className="card-panel" aria-label="Intelligent NGO matching recommendations">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
              <div>
                <h2 style={{ fontSize: '1.2rem' }}>Intelligent NGO match recommendations</h2>
                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-muted)' }}>
                  Ranked by distance, capacity, dietary fit, pickup availability, and urgent window.
                </p>
              </div>
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => onNavigate({ name: 'routes' })}>
                Open route optimizer →
              </button>
            </div>

            <div className="matches-list">
              {matches.map((m) => (
                <div key={m.ngo.id} className="match-row">
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <strong>{m.ngo.orgName}</strong>
                      <VerificationBadge status={m.ngo.verificationStatus} compact />
                      {!m.eligible && <span className="veg-chip" style={{ color: 'var(--status-danger)' }}>Incompatible</span>}
                    </div>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)', marginTop: 4 }}>
                      {m.distanceKm.toFixed(1)} km (~{m.estimatedDriveMins} min) · Capacity {m.ngo.capacityKg} kg · {m.ngo.pickupAvailable ? 'Pickup ready' : 'Pickup busy'}
                    </div>
                    <div style={{ fontSize: '11px', color: 'var(--emerald-400)', marginTop: 4 }}>
                      {m.reasons.slice(0, 3).join(' · ')}
                    </div>
                    {m.warnings.length > 0 && (
                      <div style={{ fontSize: '11px', color: 'var(--orange-400)', marginTop: 2 }}>
                        Note: {m.warnings[0]}
                      </div>
                    )}
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <span className={`match-score-pill ${m.eligible ? '' : 'is-warn'}`}>
                      {m.score}% match
                    </span>
                    <div style={{ fontSize: '10px', fontFamily: 'var(--font-mono)', color: 'var(--ink-muted)', marginTop: 4 }}>
                      D:{m.breakdown.distance} C:{m.breakdown.capacity} F:{m.breakdown.dietary}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Sticky Panel: Contact + OTP */}
        <aside className="contact-panel" aria-label="Pickup coordination and OTP">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {canSeePrivate ? <IconUnlock size={20} /> : <IconLock size={20} />}
            <h2 style={{ fontSize: '1.25rem' }}>
              {canSeePrivate ? 'Pickup & OTP verification' : 'Donor contact details'}
            </h2>
          </div>

          {status === 'available' && (
            <>
              <div className="contact-locked-box">
                <IconLock size={20} />
                <div>
                  <strong style={{ display: 'block', fontSize: 'var(--text-sm)', marginBottom: 4 }}>
                    Hidden until accepted
                  </strong>
                  <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)', lineHeight: 1.55 }}>
                    Phone numbers, exact pickup directions, and the 6-digit pickup OTP are revealed only after an NGO accepts this donation.
                  </p>
                </div>
              </div>
              <button
                type="button"
                id="detail-claim-btn"
                className="btn btn--lime btn--lg btn--block"
                onClick={() => onClaim(donation)}
              >
                Accept &amp; issue pickup OTP
              </button>
            </>
          )}

          {status === 'expired' && (
            <div className="contact-locked-box">
              <IconLock size={20} />
              <div>
                <strong style={{ display: 'block', fontSize: 'var(--text-sm)', marginBottom: 4 }}>
                  Blocked — past safe distribution deadline
                </strong>
                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)' }}>
                  FoodBridge blocks claims past the stated distribution deadline to prevent unsafe food redistribution.
                </p>
              </div>
            </div>
          )}

          {donation.claim && (
            <>
              <div className={`otp-card ${isOtpVerified ? 'otp-card--verified' : 'otp-card--pending'}`}>
                <div className="otp-card-head">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontWeight: 700, fontSize: 'var(--text-xs)', textTransform: 'uppercase' }}>
                    <IconKey size={15} />
                    {isOtpVerified ? 'Handoff OTP verified' : 'Pickup OTP code (demo)'}
                  </span>
                  <button type="button" className="btn btn--ghost btn--sm" style={{ padding: '4px 8px' }} onClick={() => setShowOtp((v) => !v)}>
                    {showOtp ? <IconEyeOff size={14} /> : <IconEye size={14} />}
                    {showOtp ? 'Hide' : 'Show'}
                  </button>
                </div>

                <div className="otp-code-row">
                  <span className="otp-digits" id="issued-otp-code">
                    {showOtp ? formatOtpDisplay(donation.claim.pickupOtp) : '••• •••'}
                  </span>
                  {!isOtpVerified && (
                    <button type="button" id="copy-fill-otp-btn" className="btn btn--secondary btn--sm" onClick={handleCopyOtp}>
                      {otpCopied ? <IconCheck size={14} /> : <IconCopy size={14} />}
                      {otpCopied ? 'Filled' : 'Copy & fill'}
                    </button>
                  )}
                </div>

                {isOtpVerified ? (
                  <p className="otp-verified-note">
                    <IconCheckCircle size={15} />
                    Confirmed {donation.claim.verifiedAt ? formatDateTime(donation.claim.verifiedAt) : ''}.
                  </p>
                ) : (
                  <form onSubmit={handleVerifySubmit} className="otp-verify-form" noValidate>
                    <label htmlFor="otp-verify-input" className="field-label" style={{ fontSize: 'var(--text-xs)' }}>
                      Enter 6-digit OTP at physical handoff
                    </label>
                    <div className="otp-verify-row">
                      <input
                        id="otp-verify-input"
                        type="text"
                        inputMode="numeric"
                        maxLength={7}
                        className="field-input otp-input"
                        placeholder="000 000"
                        value={otpInput}
                        onChange={(e) => { setOtpInput(e.target.value); if (otpError) setOtpError(''); }}
                      />
                      <button type="submit" id="verify-otp-btn" className="btn btn--lime btn--sm">Verify</button>
                    </div>
                    {otpError && <span className="field-error" role="alert">{otpError}</span>}
                  </form>
                )}
              </div>

              <RouteMiniMap
                donorLabel={donation.donorName}
                recipientLabel={donation.claim.organizationName}
              />

              <div className="contact-unlocked-box">
                <div style={{ fontSize: 'var(--text-xs)', fontWeight: 800, textTransform: 'uppercase', color: 'var(--lime-300)' }}>
                  Donor pickup details
                </div>
                <div className="contact-line"><IconUsers size={16} /><span><strong>{donation.donorName}</strong></span></div>
                {donation.donorContact === 'Hidden until claimed' ? (
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--orange-400)', display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <span>Private phone &amp; exact gate address are protected on the live SQLite API. Sign in as the claiming NGO, Donor, or Admin to view.</span>
                    <button type="button" className="btn btn--secondary btn--sm" style={{ alignSelf: 'flex-start' }} onClick={() => onNavigate({ name: 'auth' })}>
                      Sign in to unlock
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="contact-line"><IconPhone size={16} /><span>{donation.donorContact}</span></div>
                    <div className="contact-line"><IconMapPin size={16} /><span>{donation.pickupAddress}</span></div>
                  </>
                )}
              </div>

              <div className="claimed-meta-box">
                <strong style={{ color: 'var(--ink-primary)' }}>Claimed by {donation.claim.organizationName}</strong>
                <span>Coordinator: {donation.claim.contactPerson}</span>
                <span>Contact: {donation.claim.contactDetails}</span>
                {donation.claim.pickupPartnerName && <span>Runner: {donation.claim.pickupPartnerName}</span>}
                {donation.claim.pickupNote && <span>Note: “{donation.claim.pickupNote}”</span>}
              </div>

              <button type="button" className="btn btn--secondary btn--block" onClick={handleCopySummary}>
                {copied ? <IconCheck size={16} /> : <IconCopy size={16} />}
                {copied ? 'Summary copied!' : 'Copy pickup summary'}
              </button>
            </>
          )}

          <div style={{ display: 'flex', gap: 10, fontSize: 'var(--text-xs)', color: 'var(--ink-muted)', paddingTop: 10, borderTop: '1px solid var(--border-subtle)', lineHeight: 1.5 }}>
            <IconShield size={16} />
            <span>FoodBridge does not inspect or certify food. Inspect quality physically at pickup.</span>
          </div>
        </aside>
      </div>
    </div>
  );
};
