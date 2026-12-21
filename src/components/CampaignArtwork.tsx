import React from 'react';
import type { CampaignCategory } from '../types';

interface CampaignArtworkProps {
  category: CampaignCategory;
  size?: number;
}

/**
 * Original, respectful object-based SVG illustrations for SAATH's 6 campaign categories.
 * Deep navy, coral, amber & soft-green tones — zero photos of people in need, zero tiffin imagery.
 */
export const CampaignArtwork: React.FC<CampaignArtworkProps> = ({ category, size = 64 }) => {
  switch (category) {
    case 'food_relief':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <ellipse cx="32" cy="50" rx="22" ry="5" fill="rgba(22,43,69,0.09)" />
          {/* Covered stainless bulk serving tray */}
          <rect x="11" y="29" width="42" height="15" rx="4" fill="#d5e1e6" stroke="#162b45" strokeWidth="2.2" />
          <rect x="8" y="25.5" width="48" height="5" rx="2.5" fill="#708596" />
          <path d="M13 25.5Q32 11 51 25.5Z" fill="#e7f2ec" stroke="#162b45" strokeWidth="2.2" strokeLinejoin="round" />
          <rect x="25.5" y="13.5" width="13" height="4.2" rx="2.1" fill="#162b45" />
          <rect x="5" y="34" width="6" height="4.5" rx="2" fill="#162b45" />
          <rect x="53" y="34" width="6" height="4.5" rx="2" fill="#162b45" />
          <rect x="21" y="34.5" width="22" height="4.5" rx="2.2" fill="#4ca375" />
        </svg>
      );

    case 'money_donations':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <ellipse cx="32" cy="52" rx="19" ry="4.5" fill="rgba(22,43,69,0.09)" />
          {/* Warm coral contribution coin + hands arc */}
          <circle cx="32" cy="27" r="15" fill="#f3b64a" stroke="#162b45" strokeWidth="2.2" />
          <circle cx="32" cy="27" r="10.2" fill="#fde3a8" stroke="#bf7614" strokeWidth="1.6" />
          <path d="M27.5 22h9M27.5 26h9M28.5 22c3.2 0 4.8 1.5 4.8 3.6 0 2.3-1.8 3.6-4.8 3.6L35 35" stroke="#162b45" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          {/* Gentle cradling arcs */}
          <path d="M13 38c3.8 7 10.6 11 19 11s15.2-4 19-11" stroke="#e05a37" strokeWidth="3" strokeLinecap="round" />
          <circle cx="13" cy="36" r="2.6" fill="#e05a37" />
          <circle cx="51" cy="36" r="2.6" fill="#e05a37" />
        </svg>
      );

    case 'clothing_toys':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <ellipse cx="32" cy="51" rx="22" ry="4.5" fill="rgba(22,43,69,0.09)" />
          {/* Neatly folded garment layers + wooden toy block */}
          <rect x="11" y="34" width="35" height="12" rx="4" fill="#6f94ba" stroke="#162b45" strokeWidth="2.2" />
          <rect x="14" y="24" width="31" height="11" rx="4" fill="#e58669" stroke="#162b45" strokeWidth="2.2" />
          <rect x="17" y="15" width="26" height="10" rx="3.5" fill="#4ca375" stroke="#162b45" strokeWidth="2.2" />
          <rect x="27" y="14" width="6" height="33" rx="1.5" fill="#fbf7f0" stroke="#162b45" strokeWidth="1.6" />
          <path d="M30 14c-4-5-8-4-7 0h7zm0 0c4-5 8-4 7 0h-7z" fill="#fbf7f0" stroke="#162b45" strokeWidth="1.6" strokeLinejoin="round" />
          {/* Wooden toy block */}
          <rect x="43" y="31" width="13" height="13" rx="2.5" fill="#f3c469" stroke="#162b45" strokeWidth="2" />
          <circle cx="49.5" cy="37.5" r="3" fill="#e05a37" />
        </svg>
      );

    case 'groceries':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <ellipse cx="32" cy="51" rx="21" ry="4.5" fill="rgba(22,43,69,0.09)" />
          {/* Dry essentials woven cloth tote */}
          <path d="M23 23v-4a9 9 0 0 1 18 0v4" stroke="#162b45" strokeWidth="2.4" strokeLinecap="round" />
          {/* Grain sack & oil bottle peeking out */}
          <rect x="19" y="17" width="13" height="15" rx="3" fill="#f2deb1" stroke="#162b45" strokeWidth="2" />
          <rect x="34" y="14" width="10" height="18" rx="3" fill="#f0b649" stroke="#162b45" strokeWidth="2" />
          <path d="M13 24h38l-3 24a4 4 0 0 1-4 3.5H20a4 4 0 0 1-4-3.5L13 24Z" fill="#59a87a" stroke="#162b45" strokeWidth="2.2" strokeLinejoin="round" />
          <rect x="20" y="31" width="24" height="11" rx="3.5" fill="#fbf7f0" stroke="#162b45" strokeWidth="1.6" />
          <path d="M25 36.5h14" stroke="#2d6e4e" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'education':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <ellipse cx="32" cy="52" rx="21" ry="4.5" fill="rgba(22,43,69,0.09)" />
          {/* Hardcover notebook + angled pencil */}
          <rect x="14" y="13" width="28" height="36" rx="4" fill="#2d527d" stroke="#162b45" strokeWidth="2.2" />
          <rect x="14" y="13" width="8" height="36" rx="2.5" fill="#59b382" stroke="#162b45" strokeWidth="2" />
          <rect x="26" y="21" width="11" height="5" rx="1.5" fill="#fbf7f0" />
          <rect x="26" y="30" width="11" height="2.6" rx="1.3" fill="rgba(251,247,240,0.8)" />
          <rect x="26" y="36" width="8" height="2.6" rx="1.3" fill="rgba(251,247,240,0.8)" />
          <g transform="rotate(24 46 28)">
            <rect x="43" y="11" width="7.5" height="30" rx="2" fill="#f3b64a" stroke="#162b45" strokeWidth="2" />
            <path d="M43 41l3.75 8 3.75-8H43Z" fill="#f2deb1" stroke="#162b45" strokeWidth="1.8" strokeLinejoin="round" />
            <rect x="43" y="11" width="7.5" height="5.5" rx="1.5" fill="#e05a37" stroke="#162b45" strokeWidth="1.8" />
          </g>
        </svg>
      );

    case 'health_community':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <ellipse cx="32" cy="51" rx="21" ry="4.5" fill="rgba(22,43,69,0.09)" />
          {/* Wellness & hygiene kit bag */}
          <path d="M24 21v-3.5a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4V21" stroke="#162b45" strokeWidth="2.4" strokeLinecap="round" />
          <rect x="11" y="21" width="42" height="27" rx="6" fill="#2c7a84" stroke="#162b45" strokeWidth="2.2" />
          <rect x="11" y="21" width="42" height="7" rx="3.5" fill="#4aa0aa" />
          {/* Clean soft-white cross emblem */}
          <rect x="28.5" y="27.5" width="7" height="16" rx="2" fill="#fbf7f0" />
          <rect x="24" y="32" width="16" height="7" rx="2" fill="#fbf7f0" />
          <circle cx="46" cy="24.5" r="2.2" fill="#e05a37" />
        </svg>
      );
  }
};
