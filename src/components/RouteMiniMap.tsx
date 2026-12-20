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
      aria-label={`Pickup route from ${donorLabel} to ${recipientLabel}`}
    >
      <svg
        viewBox="0 0 320 68"
        width="100%"
        height="64"
        role="img"
        aria-hidden="true"
      >
        <path
          d="M 28 50 Q 160 -12 292 50"
          fill="none"
          stroke="rgba(190, 208, 197, 0.22)"
          strokeWidth="4"
          strokeDasharray="6 6"
        />
        <path
          d="M 28 50 Q 160 -12 292 50"
          fill="none"
          stroke="#9BE055"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <circle cx="28" cy="50" r="8" fill="#2FB074" />
        <circle cx="28" cy="50" r="3" fill="#08120F" />
        <circle cx="292" cy="50" r="8" fill="#F28C4B" />
        <circle cx="292" cy="50" r="3" fill="#08120F" />
        {reducedMotion ? (
          <circle
            cx="160"
            cy="19"
            r="5.5"
            fill="#F2F7F3"
            stroke="#9BE055"
            strokeWidth="2.5"
          />
        ) : (
          <circle r="5.5" fill="#F2F7F3" stroke="#9BE055" strokeWidth="2.5">
            <animateMotion
              dur="2.8s"
              repeatCount="indefinite"
              path="M 28 50 Q 160 -12 292 50"
            />
          </circle>
        )}
      </svg>
      <div className="route-minimap-labels">
        <span
          style={{
            maxWidth: '46%',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {donorLabel}
        </span>
        <span
          style={{
            maxWidth: '46%',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            textAlign: 'right',
          }}
        >
          {recipientLabel}
        </span>
      </div>
    </div>
  );
};
