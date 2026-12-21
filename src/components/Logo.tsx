import React from 'react';

interface LogoProps {
  size?: number;
}

/**
 * Original SAATH — Community Support Network emblem:
 * Deep navy rounded tile with coral & soft-green unity arcs
 * framing a welcoming community figure symbol.
 */
export const LogoMark: React.FC<LogoProps> = ({ size = 38 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <rect width="40" height="40" rx="11" fill="#162B45" />
    {/* Coral arc (warmth, giving, solidarity) */}
    <path
      d="M11.2 26.8A11.5 11.5 0 0 1 28.8 12.6"
      stroke="#E05A37"
      strokeWidth="3.1"
      strokeLinecap="round"
    />
    {/* Soft green arc (growth, dignity, renewal) */}
    <path
      d="M29.4 16.5A11.5 11.5 0 0 1 14.5 29.8"
      stroke="#59B382"
      strokeWidth="3.1"
      strokeLinecap="round"
    />
    {/* Community beacon dot */}
    <circle cx="20" cy="14.8" r="3.4" fill="#FBF7F0" />
    {/* Open embracing hands / arch */}
    <path
      d="M13.5 25.2C15.2 22.1 17.5 20.6 20 20.6C22.5 20.6 24.8 22.1 26.5 25.2"
      stroke="#FBF7F0"
      strokeWidth="2.6"
      strokeLinecap="round"
    />
    <circle cx="30.2" cy="14" r="2.2" fill="#F29D6B" />
  </svg>
);
