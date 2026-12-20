import React, { useState } from 'react';
import type { AppPage, Donation } from '../types';
import {
  CATEGORY_META,
  formatDateTime,
  formatOtpDisplay,
  formatTimeRemaining,
  getEffectiveStatus,
  isUrgentDeadline,
} from '../utils/format';
import { RouteMiniMap } from '../components/RouteMiniMap';
import { DonationImage } from '../components/DonationImage';
import {
  IconArrowLeft,
  IconCheck,
  IconCheckCircle,
  IconCopy,
  IconEye,
  IconEyeOff,
  IconKey,
  IconLock,
  IconMapPin,
  IconPhone,
  IconShield,
  IconUnlock,
  IconUsers,
} from '../components/Icons';

interface DonationDetailPageProps {
  donation: Donation | undefined;
  onNavigate: (page: AppPage) => void;
  onClaim: (donation: Donation) => void;
  onVerifyOtp: (donationId: string, enteredOtp: string) => boolean;
  onToast: (message: string, tone: 'success' | 'info' | 'error') => void;
}

export const DonationDetailPage: React.FC<DonationDetailPageProps> = ({
  donation,
  onNavigate,
  onClaim,
  onVerifyOtp,
  onToast,
}) => {
  const [copied, setCopied] = useState(false);
  const [otpCopied, setOtpCopied] = useState(false);
  const [showOtp, setShowOtp] = useState(true);
  const [otpInput, setOtpInput] = useState('');
  const [otpError, setOtpError] = useState('');

  if (!donation) {
    return (
      <div className="page-transition container" style={{ paddingBlock: 56 }}>
        <div className="state-panel">
          <h1>Listing not found</h1>
          <p>
            This donation may have been removed when demo data was reset. Head
            back to browse available listings.
          </p>
          <button
            type="button"
            className="btn btn--lime"
            onClick={() => onNavigate({ name: 'find' })}
          >
            Back to Find food
          </button>
        </div>
      </div>
    );
  }

  const status = getEffectiveStatus(donation);
  const urgent = isUrgentDeadline(donation);
  const category = CATEGORY_META[donation.category];
  const isVerified = status === 'claimed' && Boolean(donation.claim?.otpVerified);
  const isOtpPending = status === 'claimed' && !donation.claim?.otpVerified;

  const handleCopySummary = async () => {
    const otpLine = donation.claim
      ? `\nPickup OTP (DEMO): ${donation.claim.pickupOtp} (${
          donation.claim.otpVerified ? 'VERIFIED' : 'PENDING'
        })`
      : '';
    const summary = `FoodBridge Pickup [${donation.code}] (DEMO)\nItem: ${donation.title}\nServings: ${donation.servings} (${donation.quantityLabel})\nPickup: ${donation.pickupAddress}\nDonor Contact: ${donation.donorName} — ${donation.donorContact}\nClaimed By: ${donation.claim?.organizationName ?? ''}${otpLine}`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      onToast('Pickup summary copied to clipboard.', 'success');
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      onToast('Clipboard unavailable in this browser context.', 'info');
    }
  };

  const handleCopyOtp = async () => {
    if (!donation.claim) return;
    try {
      await navigator.clipboard.writeText(donation.claim.pickupOtp);
      setOtpCopied(true);
      setOtpInput(donation.claim.pickupOtp);
      setOtpError('');
      onToast('Demo OTP copied & filled into verification box.', 'info');
      window.setTimeout(() => setOtpCopied(false), 2000);
    } catch {
      setOtpInput(donation.claim.pickupOtp);
      setOtpError('');
    }
  };

  const handleVerifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = otpInput.replace(/\D/g, '');
    if (cleaned.length !== 6) {
      setOtpError('Enter the 6-digit pickup OTP code.');
      return;
    }
    const ok = onVerifyOtp(donation.id, cleaned);
    if (!ok) {
      setOtpError(
        'Code does not match the issued OTP. Double-check the 6-digit demo code above.'
      );
      return;
    }
    setOtpError('');
    setOtpInput('');
  };

  return (
    <div className="page-transition container" style={{ paddingBlock: '28px 64px' }}>
      <button
        type="button"
        className="breadcrumb-btn"
        onClick={() => onNavigate({ name: 'find' })}
      >
        <IconArrowLeft size={16} />
        Back to Find food
      </button>

      <div className="detail-grid">
        {/* Main Detail Card */}
        <article className="detail-hero-card">
          <div className="detail-image-wrap">
            <DonationImage
              src={donation.image}
              category={donation.category}
              alt={`${category.label} food: ${donation.title}`}
              loading="eager"
            />
            <div className="donation-media-scrim" aria-hidden="true" />
            <div className="donation-media-badges">
              {status === 'available' && urgent && (
                <span className="badge badge--urgent">
                  <span className="badge-dot" />
                  Pickup soon
                </span>
              )}
              {status === 'available' && !urgent && (
                <span className="badge badge--available">
                  <span className="badge-dot" />
                  Available
                </span>
              )}
              {isOtpPending && (
                <span className="badge badge--otp-pending">
                  <span className="badge-dot" />
                  OTP pending
                </span>
              )}
              {isVerified && (
                <span className="badge badge--verified">
                  <span className="badge-dot" />
                  Handoff verified
                </span>
              )}
              {status === 'expired' && (
                <span className="badge badge--expired">Expired</span>
              )}
              <span className="badge badge--code">{donation.code}</span>
            </div>
          </div>

          <div className="detail-content">
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <span
                className="category-chip"
                style={{ background: category.bg, color: category.text }}
              >
                {category.label}
              </span>
              <span
                style={{
                  fontSize: 'var(--text-xs)',
                  color: 'var(--ink-muted)',
                  fontWeight: 600,
                }}
              >
                {donation.donorType} · Posted {formatDateTime(donation.createdAt)}
              </span>
            </div>

            <h1 style={{ fontSize: 'var(--text-2xl)' }}>{donation.title}</h1>
            <p style={{ color: 'var(--ink-secondary)', lineHeight: 1.65 }}>
              {donation.description}
            </p>

            {/* Handoff progress stepper */}
            <div className="handoff-stepper" aria-label="Pickup workflow progress">
              <div className="stepper-node is-done">
                <span className="stepper-dot">1</span>
                <span>Posted</span>
              </div>
              <div className={`stepper-line ${status === 'claimed' ? 'is-done' : ''}`} />
              <div className={`stepper-node ${status === 'claimed' ? 'is-done' : ''}`}>
                <span className="stepper-dot">2</span>
                <span>Claimed</span>
              </div>
              <div className={`stepper-line ${isVerified ? 'is-done' : ''}`} />
              <div className={`stepper-node ${isVerified ? 'is-done' : isOtpPending ? 'is-active' : ''}`}>
                <span className="stepper-dot">3</span>
                <span>OTP verified</span>
              </div>
            </div>

            <div className="detail-facts">
              <div className="fact-item">
                <span className="fact-label">Estimated servings</span>
                <span className="fact-value">{donation.servings} servings</span>
              </div>
              <div className="fact-item">
                <span className="fact-label">Quantity / packaging</span>
                <span className="fact-value">{donation.quantityLabel}</span>
              </div>
              <div className="fact-item">
                <span className="fact-label">Prepared / posted</span>
                <span className="fact-value">
                  {formatDateTime(donation.preparedAt)}
                </span>
              </div>
              <div className="fact-item">
                <span className="fact-label">Collection deadline</span>
                <span className="fact-value">
                  {formatDateTime(donation.deadline)} (
                  {formatTimeRemaining(donation.deadline)})
                </span>
              </div>
              <div className="fact-item" style={{ gridColumn: '1 / -1' }}>
                <span className="fact-label">General pickup area</span>
                <span className="fact-value">{donation.pickupArea}</span>
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontSize: 'var(--text-xs)',
                color: 'var(--emerald-400)',
                fontWeight: 600,
              }}
            >
              <IconCheckCircle size={16} />
              Donor confirmed they believe this food was handled safely
            </div>
          </div>
        </article>

        {/* Privacy-Aware Contact + OTP Verification Panel */}
        <aside className="contact-panel" aria-label="Pickup coordination and OTP verification">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {status === 'claimed' ? (
              <IconUnlock size={20} />
            ) : (
              <IconLock size={20} />
            )}
            <h2 style={{ fontSize: '1.3rem' }}>
              {status === 'claimed'
                ? 'Pickup & OTP verification'
                : 'Donor contact details'}
            </h2>
          </div>

          {status === 'available' && (
            <>
              <div className="contact-locked-box">
                <IconLock size={20} />
                <div>
                  <strong
                    style={{
                      display: 'block',
                      fontSize: 'var(--text-sm)',
                      marginBottom: 4,
                    }}
                  >
                    Hidden until claimed
                  </strong>
                  <p
                    style={{
                      fontSize: 'var(--text-xs)',
                      color: 'var(--ink-secondary)',
                      lineHeight: 1.55,
                    }}
                  >
                    To protect donor privacy, phone/email, exact pickup gate
                    details, and the 6-digit pickup OTP are issued only after an
                    NGO claims this donation.
                  </p>
                </div>
              </div>

              <button
                type="button"
                id="detail-claim-btn"
                className="btn btn--lime btn--lg btn--block"
                onClick={() => onClaim(donation)}
              >
                Claim &amp; issue pickup OTP
              </button>

              <p
                style={{
                  fontSize: 'var(--text-xs)',
                  color: 'var(--ink-muted)',
                  textAlign: 'center',
                }}
              >
                Posted by <strong>{donation.donorName}</strong> ({donation.donorType})
              </p>
            </>
          )}

          {status === 'expired' && (
            <div className="contact-locked-box">
              <IconLock size={20} />
              <div>
                <strong
                  style={{
                    display: 'block',
                    fontSize: 'var(--text-sm)',
                    marginBottom: 4,
                  }}
                >
                  Collection window ended
                </strong>
                <p
                  style={{
                    fontSize: 'var(--text-xs)',
                    color: 'var(--ink-secondary)',
                    lineHeight: 1.55,
                  }}
                >
                  This demo listing passed its pickup deadline, so claiming is
                  disabled and contact details remain private.
                </p>
              </div>
            </div>
          )}

          {status === 'claimed' && donation.claim && (
            <>
              {/* Pickup OTP Card (Demo) */}
              <div
                className={`otp-card ${
                  isVerified ? 'otp-card--verified' : 'otp-card--pending'
                }`}
              >
                <div className="otp-card-head">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontWeight: 700, fontSize: 'var(--text-xs)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                    <IconKey size={15} />
                    {isVerified ? 'Handoff verified (demo)' : 'Pickup OTP code (demo)'}
                  </span>
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    style={{ padding: '4px 8px' }}
                    onClick={() => setShowOtp((v) => !v)}
                    aria-label={showOtp ? 'Hide OTP code' : 'Show OTP code'}
                  >
                    {showOtp ? <IconEyeOff size={14} /> : <IconEye size={14} />}
                    {showOtp ? 'Hide' : 'Show'}
                  </button>
                </div>

                <div className="otp-code-row">
                  <span className="otp-digits" id="issued-otp-code">
                    {showOtp ? formatOtpDisplay(donation.claim.pickupOtp) : '••• •••'}
                  </span>
                  {!isVerified && (
                    <button
                      type="button"
                      id="copy-fill-otp-btn"
                      className="btn btn--secondary btn--sm"
                      onClick={handleCopyOtp}
                    >
                      {otpCopied ? <IconCheck size={14} /> : <IconCopy size={14} />}
                      {otpCopied ? 'Filled' : 'Copy & fill'}
                    </button>
                  )}
                </div>

                {isVerified ? (
                  <p className="otp-verified-note">
                    <IconCheckCircle size={15} />
                    Pickup confirmed{' '}
                    {donation.claim.verifiedAt
                      ? formatDateTime(donation.claim.verifiedAt)
                      : ''}
                    . Recorded in the live notification log.
                  </p>
                ) : (
                  <form onSubmit={handleVerifySubmit} className="otp-verify-form" noValidate>
                    <label htmlFor="otp-verify-input" className="field-label" style={{ fontSize: 'var(--text-xs)' }}>
                      Donor check: enter 6-digit OTP to confirm pickup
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
                        onChange={(e) => {
                          setOtpInput(e.target.value);
                          if (otpError) setOtpError('');
                        }}
                        aria-invalid={Boolean(otpError)}
                        aria-describedby={otpError ? 'otp-verify-error' : undefined}
                      />
                      <button
                        type="submit"
                        id="verify-otp-btn"
                        className="btn btn--lime btn--sm"
                      >
                        Verify
                      </button>
                    </div>
                    {otpError && (
                      <span id="otp-verify-error" className="field-error" role="alert">
                        {otpError}
                      </span>
                    )}
                    <span style={{ fontSize: '11px', color: 'var(--ink-muted)' }}>
                      Demo simulation: no real SMS is sent. Use Copy &amp; fill or type the code shown above.
                    </span>
                  </form>
                )}
              </div>

              <RouteMiniMap
                donorLabel={donation.donorName}
                recipientLabel={donation.claim.organizationName}
              />

              <div className="contact-unlocked-box">
                <div
                  style={{
                    fontSize: 'var(--text-xs)',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    letterSpacing: '0.07em',
                    color: 'var(--lime-300)',
                  }}
                >
                  Donor pickup details
                </div>
                <div className="contact-line">
                  <IconUsers size={16} />
                  <span>
                    <strong>{donation.donorName}</strong> ({donation.donorType})
                  </span>
                </div>
                <div className="contact-line">
                  <IconPhone size={16} />
                  <span>{donation.donorContact}</span>
                </div>
                <div className="contact-line">
                  <IconMapPin size={16} />
                  <span>{donation.pickupAddress}</span>
                </div>
              </div>

              <div className="claimed-meta-box">
                <strong style={{ color: 'var(--ink-primary)', fontSize: 'var(--text-sm)' }}>
                  Claimed by {donation.claim.organizationName}
                </strong>
                <span>Coordinator: {donation.claim.contactPerson}</span>
                <span>Contact: {donation.claim.contactDetails}</span>
                {donation.claim.pickupNote && (
                  <span>Note: “{donation.claim.pickupNote}”</span>
                )}
                <span style={{ color: 'var(--ink-muted)' }}>
                  Claimed {formatDateTime(donation.claim.claimedAt)}
                </span>
              </div>

              <button
                type="button"
                className="btn btn--secondary btn--block"
                onClick={handleCopySummary}
              >
                {copied ? <IconCheck size={16} /> : <IconCopy size={16} />}
                {copied ? 'Summary copied!' : 'Copy pickup summary (demo)'}
              </button>
            </>
          )}

          <div
            style={{
              display: 'flex',
              gap: 10,
              alignItems: 'flex-start',
              fontSize: 'var(--text-xs)',
              color: 'var(--ink-muted)',
              paddingTop: 10,
              borderTop: '1px solid var(--border-subtle)',
              lineHeight: 1.5,
            }}
          >
            <IconShield size={16} />
            <span>
              FoodBridge does not inspect, certify, or guarantee food. Please
              check quality and handling upon pickup.
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
};
