import React from 'react';
import type { Donation } from '../types';
import {
  CATEGORY_META,
  formatTimeRemaining,
  getEffectiveStatus,
  isUrgentDeadline,
} from '../utils/format';
import { LIFECYCLE_STEPS, STORAGE_META } from '../utils/intelligence';
import { IconClock, IconMapPin, IconUsers } from './Icons';
import { DonationImage } from './DonationImage';
import { VerificationBadge } from './VerificationBadge';

interface DonationCardProps {
  donation: Donation;
  onViewDetails: (id: string) => void;
  onClaim: (donation: Donation) => void;
}

export const DonationCard: React.FC<DonationCardProps> = ({
  donation,
  onViewDetails,
  onClaim,
}) => {
  const status = getEffectiveStatus(donation);
  const urgent = isUrgentDeadline(donation);
  const category = CATEGORY_META[donation.category];
  const isVerified = status === 'claimed' && Boolean(donation.claim?.otpVerified);
  const isOtpPending = status === 'claimed' && !donation.claim?.otpVerified;
  const stageMeta =
    LIFECYCLE_STEPS.find((s) => s.key === donation.lifecycleStatus) ||
    LIFECYCLE_STEPS[0];

  return (
    <article
      className={`donation-card donation-card--${status} ${urgent ? 'donation-card--urgent' : ''}`}
      aria-labelledby={`card-title-${donation.id}`}
    >
      <div className="donation-media">
        <DonationImage
          src={donation.photoDataUrl || donation.image}
          category={donation.category}
          alt={`${category.label} food: ${donation.title}`}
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
          {status === 'completed' && (
            <span className="badge badge--verified">Completed</span>
          )}
          {isOtpPending && (
            <span className="badge badge--otp-pending">Claimed · awaiting pickup</span>
          )}
          {isVerified && (
            <span className="badge badge--verified">Picked up (demo)</span>
          )}
          {status === 'expired' && (
            <span className="badge badge--expired">Past deadline</span>
          )}

          <span className="badge badge--code">
            {donation.isDemo ? `Sample · ${donation.code}` : donation.code}
          </span>
        </div>
      </div>

      <div className="donation-body">
        <div className="donation-meta-top">
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <span className="category-chip" style={{ background: category.bg, color: category.text }}>
              {category.shortLabel}
            </span>
            {!(
              (donation.category === 'vegetarian' && donation.vegType === 'veg') ||
              (donation.category === 'vegan' && donation.vegType === 'vegan') ||
              (donation.category === 'meat' && donation.vegType === 'non-veg')
            ) && (
              <span className="veg-chip">
                {donation.vegType === 'non-veg' ? 'Non-veg' : donation.vegType === 'veg' ? 'Vegetarian' : donation.vegType}
              </span>
            )}
          </div>
          <span className="servings-pill">{donation.servings} servings</span>
        </div>

        <h3 id={`card-title-${donation.id}`} className="donation-title">
          {donation.title}
        </h3>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-muted)' }}>
            {donation.donorName}
          </span>
          <VerificationBadge status={donation.donorVerification} compact />
        </div>

        <div className="donation-details-list">
          <div className="donation-detail-row">
            <IconMapPin size={15} />
            <span>{donation.pickupArea}</span>
          </div>
          <div className="donation-detail-row">
            <IconClock size={15} />
            <span>
              {formatTimeRemaining(donation.deadline)} · {STORAGE_META[donation.storageReq]?.short || donation.storageReq}
            </span>
          </div>
          <div className="donation-detail-row">
            <IconUsers size={15} />
            <span>
              {donation.claim
                ? `${stageMeta.label} · ${donation.claim.organizationName}`
                : `${donation.weightKg} kg · ${donation.quantityLabel}`}
            </span>
          </div>
        </div>

        <div className="donation-actions">
          <button
            type="button"
            id={`view-btn-${donation.id}`}
            className="btn btn--secondary btn--sm"
            onClick={() => onViewDetails(donation.id)}
          >
            {isOtpPending ? 'Update handoff' : 'View details'}
          </button>
          {status === 'available' ? (
            <button
              type="button"
              id={`claim-btn-${donation.id}`}
              className="btn btn--primary btn--sm"
              onClick={() => onClaim(donation)}
            >
              Claim donation
            </button>
          ) : (
            <button type="button" className="btn btn--ghost btn--sm" disabled aria-disabled="true">
              {status === 'completed'
                ? 'Done'
                : isOtpPending
                ? 'Claimed'
                : status === 'expired'
                ? 'Closed'
                : 'Picked up'}
            </button>
          )}
        </div>
      </div>
    </article>
  );
};
