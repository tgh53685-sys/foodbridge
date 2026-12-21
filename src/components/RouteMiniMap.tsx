import React from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface RouteMiniMapProps {
  donorLabel: string;
  recipientLabel: string;
}

export const RouteMiniMap: React.FC<RouteMiniMapProps> = ({
  donorLabel,
  recipientLabel,
}) => {
  const reducedMotion = useReducedMotion();

  return (
    <div
      className="route-minimap"
      aria-label={`Illustrative pickup path from ${donorLabel} to ${recipientLabel}`}
    >
      <svg viewBox="0 0 320 64" width="100%" height="60" role="img" aria-hidden="true">
        <path d="M 28 48 Q 160 -10 292 48" fill="none" stroke="rgba(19, 58, 43, 0.14)" strokeWidth="4" strokeDasharray="6 6" />
        <path d="M 28 48 Q 160 -10 292 48" fill="none" stroke="#72B82E" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="28" cy="48" r="8" fill="#162B45" />
        <circle cx="28" cy="48" r="3" fill="#FAF6EE" />
        <circle cx="292" cy="48" r="8" fill="#DC6D2F" />
        <circle cx="292" cy="48" r="3" fill="#FAF6EE" />
        {reducedMotion ? (
          <circle cx="160" cy="19" r="5.5" fill="#162B45" stroke="#90D646" strokeWidth="2.5" />
        ) : (
          <circle r="5.5" fill="#162B45" stroke="#90D646" strokeWidth="2.5">
            <animateMotion dur="2.8s" repeatCount="indefinite" path="M 28 48 Q 160 -10 292 48" />
          </circle>
        )}
      </svg>
      <div className="route-minimap-labels">
        <span style={{ maxWidth: '46%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{donorLabel}</span>
        <span style={{ maxWidth: '46%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', textAlign: 'right' }}>{recipientLabel}</span>
      </div>
    </div>
  );
};
