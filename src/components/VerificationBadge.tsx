import React from 'react';
import type { VerificationStatus } from '../types';
import { VERIFICATION_META } from '../utils/format';
import { IconCheckCircle, IconClock, IconAlert } from './Icons';

interface VerificationBadgeProps {
  status: VerificationStatus;
  compact?: boolean;
}

export const VerificationBadge: React.FC<VerificationBadgeProps> = ({ status, compact }) => {
  const meta = VERIFICATION_META[status] || VERIFICATION_META.unverified;
  return (
    <span className={`vbadge ${meta.className}`} title={`Organization verification status: ${meta.label}`}>
      {status === 'verified' ? (
        <IconCheckCircle size={compact ? 11 : 13} />
      ) : status === 'pending' ? (
        <IconClock size={compact ? 11 : 13} />
      ) : (
        <IconAlert size={compact ? 11 : 13} />
      )}
      {meta.label}
    </span>
  );
};
