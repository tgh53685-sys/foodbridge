import React from 'react';
import type { PlaceholderPortraitId } from '../types';

interface PlaceholderPortraitProps {
  portraitId?: PlaceholderPortraitId;
  customPhotoDataUrl?: string;
  size?: number;
  label?: string;
}

/**
 * Fictional, respectful illustrated placeholder portraits for demo spotlights.
 * Never pulls real photos from the internet.
 * When a user chooses a local preview file in their browser, it stays strictly in-browser
 * and is labelled as a local demo preview.
 */
export const PlaceholderPortrait: React.FC<PlaceholderPortraitProps> = ({
  portraitId = 'portrait_warm',
  customPhotoDataUrl,
  size = 64,
  label = 'Demo placeholder illustration — not a real person',
}) => {
  if (customPhotoDataUrl) {
    return (
      <div className="placeholder-portrait-wrap" style={{ width: size, height: size }}>
        <img
          src={customPhotoDataUrl}
          alt="User-selected local preview photo (stored in this browser only)"
          className="placeholder-portrait-img"
        />
        <span className="placeholder-portrait-chip">Local preview</span>
      </div>
    );
  }

  const palette =
    portraitId === 'portrait_sage'
      ? { bg: '#dfeee6', ring: '#2d6e4e', figure: '#1f5c3f', accent: '#e05a37', glow: '#f3d79e' }
      : portraitId === 'portrait_navy'
      ? { bg: '#dde6f1', ring: '#162b45', figure: '#1f3b5e', accent: '#59b382', glow: '#f3c4a8' }
      : { bg: '#fbe6dc', ring: '#bf4424', figure: '#162b45', accent: '#e05a37', glow: '#f6d29c' };

  return (
    <div
      className="placeholder-portrait-wrap"
      style={{ width: size, height: size }}
      role="img"
      aria-label={label}
    >
      <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true">
        <rect width="80" height="80" rx="18" fill={palette.bg} />
        <circle cx="62" cy="18" r="9" fill={palette.glow} opacity="0.85" />
        {/* Abstract dignified geometric portrait silhouette */}
        <circle cx="40" cy="31" r="12.5" fill={palette.figure} />
        <path
          d="M17 69C19.5 53.5 28.5 46.5 40 46.5C51.5 46.5 60.5 53.5 63 69"
          fill={palette.figure}
        />
        {/* Subtle decorative scarf / collar arc */}
        <path
          d="M27.5 53.5Q40 61.5 52.5 53.5"
          stroke={palette.accent}
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        <rect x="4" y="4" width="72" height="72" rx="15" stroke={palette.ring} strokeOpacity="0.22" strokeWidth="2" />
      </svg>
      <span className="placeholder-portrait-chip">Demo art</span>
    </div>
  );
};
