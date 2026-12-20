import React, { useEffect, useRef, useState } from 'react';
import type { ClaimInfo, Donation } from '../types';
import { generatePickupOtp } from '../data/sampleData';
import { formatDateTime } from '../utils/format';
import { IconCheckCircle, IconClose, IconKey } from './Icons';

interface ClaimModalProps {
  donation: Donation | null;
  onClose: () => void;
  onConfirmClaim: (donationId: string, claimInfo: ClaimInfo) => void;
}

export const ClaimModal: React.FC<ClaimModalProps> = ({
  donation,
  onClose,
  onConfirmClaim,
}) => {
  const [orgName, setOrgName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [contactDetails, setContactDetails] = useState('');
  const [pickupNote, setPickupNote] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const firstInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (donation) {
      setOrgName('');
      setContactPerson('');
      setContactDetails('');
      setPickupNote('');
      setErrors({});
      setSubmitting(false);
      setTimeout(() => firstInputRef.current?.focus(), 40);
    }
  }, [donation]);

  useEffect(() => {
    if (!donation) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [donation, onClose]);

  if (!donation) return null;

  const validate = () => {
    const next: Record<string, string> = {};
    if (orgName.trim().length < 2) {
      next.orgName = 'Please enter your NGO, shelter, or organization name.';
    }
    if (contactDetails.trim().length < 5) {
      next.contactDetails =
        'Please enter a phone number or email for pickup coordination.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);

    window.setTimeout(() => {
      onConfirmClaim(donation.id, {
        organizationName: orgName.trim(),
        contactPerson: contactPerson.trim() || 'Pickup Coordinator',
        contactDetails: contactDetails.trim(),
        pickupNote: pickupNote.trim() || undefined,
        claimedAt: new Date().toISOString(),
        pickupOtp: generatePickupOtp(),
        otpVerified: false,
      });
      setSubmitting(false);
    }, 420);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="claim-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-dialog">
        <div className="modal-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              <span className="section-kicker" style={{ marginBottom: 0 }}>
                Claim &amp; issue pickup OTP
              </span>
              <span className="badge badge--code">{donation.code}</span>
            </div>
            <h2 id="claim-modal-title">{donation.title}</h2>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close claim dialog"
          >
            <IconClose size={18} />
          </button>
        </div>

        <div className="modal-summary-strip">
          <span>
            <strong>{donation.servings} servings</strong> · {donation.pickupArea}
          </span>
          <span>Deadline: {formatDateTime(donation.deadline)}</span>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          style={{ display: 'flex', flexDirection: 'column', gap: 15 }}
        >
          <div className="field">
            <label htmlFor="claim-org-name" className="field-label">
              Organization / NGO name *
            </label>
            <input
              ref={firstInputRef}
              id="claim-org-name"
              type="text"
              className="field-input"
              placeholder="e.g., Sunrise Community Kitchen"
              value={orgName}
              onChange={(e) => {
                setOrgName(e.target.value);
                if (errors.orgName) setErrors((prev) => ({ ...prev, orgName: '' }));
              }}
              aria-invalid={Boolean(errors.orgName)}
              aria-describedby={errors.orgName ? 'claim-org-error' : undefined}
            />
            {errors.orgName && (
              <span id="claim-org-error" className="field-error" role="alert">
                {errors.orgName}
              </span>
            )}
          </div>

          <div className="field-row">
            <div className="field">
              <label htmlFor="claim-person" className="field-label">
                Contact person <span className="field-hint">Optional</span>
              </label>
              <input
                id="claim-person"
                type="text"
                className="field-input"
                placeholder="e.g., Meera Joshi"
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="claim-contact" className="field-label">
                Phone or email *
              </label>
              <input
                id="claim-contact"
                type="text"
                className="field-input"
                placeholder="+91 98XXX XXXXX or email"
                value={contactDetails}
                onChange={(e) => {
                  setContactDetails(e.target.value);
                  if (errors.contactDetails)
                    setErrors((prev) => ({ ...prev, contactDetails: '' }));
                }}
                aria-invalid={Boolean(errors.contactDetails)}
                aria-describedby={
                  errors.contactDetails ? 'claim-contact-error' : undefined
                }
              />
              {errors.contactDetails && (
                <span id="claim-contact-error" className="field-error" role="alert">
                  {errors.contactDetails}
                </span>
              )}
            </div>
          </div>

          <div className="field">
            <label htmlFor="claim-note" className="field-label">
              Estimated pickup note <span className="field-hint">Optional</span>
            </label>
            <input
              id="claim-note"
              type="text"
              className="field-input"
              placeholder="e.g., Volunteer van arriving in 25 mins"
              value={pickupNote}
              onChange={(e) => setPickupNote(e.target.value)}
            />
          </div>

          <div className="otp-notice-inline">
            <IconKey size={16} />
            <span>
              <strong>Demo OTP dispatch:</strong> Claiming unlocks donor contact
              details, generates a 6-digit pickup verification code, and logs a
              simulated SMS alert. No real SMS is sent.
            </span>
          </div>

          <div className="modal-footer" style={{ marginTop: 8 }}>
            <button
              type="button"
              className="btn btn--secondary"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              id="confirm-claim-btn"
              className="btn btn--lime"
              disabled={submitting}
            >
              <IconCheckCircle size={17} />
              {submitting ? 'Issuing OTP...' : 'Confirm claim & issue OTP'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
