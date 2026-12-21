import React from 'react';
import type { CampaignCategory } from '../types';

/**
 * Respectful, lightweight vector illustrations representing each support type.
 * Uses clean object-based scenes (no identifiable photos of children or people in need).
 */
export const CampaignArtwork: React.FC<{ category: CampaignCategory; size?: number }> = ({
  category,
  size = 64,
}) => {
  switch (category) {
    case 'surplus_food':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true">
          <ellipse cx="40" cy="61" rx="28" ry="6" fill="rgba(19,58,43,0.12)" />
          <rect x="13" y="39" width="54" height="19" rx="5" fill="#d3dee2" stroke="#133a2b" strokeWidth="2.5" />
          <rect x="9" y="36" width="62" height="6" rx="3" fill="#7c9199" stroke="#133a2b" strokeWidth="2" />
          <path d="M16 36 C20 22, 60 22, 64 36 Z" fill="#eef7f1" stroke="#133a2b" strokeWidth="2.2" />
          <rect x="33" y="21" width="14" height="5" rx="2.5" fill="#133a2b" />
          <rect x="6" y="45" width="7" height="6" rx="2" fill="#133a2b" />
          <rect x="67" y="45" width="7" height="6" rx="2" fill="#133a2b" />
          <rect x="29" y="46" width="22" height="5" rx="2.5" fill="#8ad442" />
        </svg>
      );
    case 'sponsor_meal':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true">
          <ellipse cx="40" cy="62" rx="26" ry="6" fill="rgba(156,62,16,0.14)" />
          <path d="M30 22 C30 16, 33 14, 33 10" stroke="#dc6d2f" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M40 20 C40 14, 43 12, 43 8" stroke="#dc6d2f" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M50 22 C50 16, 53 14, 53 10" stroke="#dc6d2f" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M16 34 H64 V46 C64 56, 54 61, 40 61 C26 61, 16 56, 16 46 V34 Z" fill="#e98142" stroke="#7c3009" strokeWidth="2.5" />
          <rect x="13" y="29" width="54" height="7" rx="3.5" fill="#fffdf8" stroke="#7c3009" strokeWidth="2.2" />
          <rect x="8" y="39" width="8" height="5" rx="2.5" fill="#7c3009" />
          <rect x="64" y="39" width="8" height="5" rx="2.5" fill="#7c3009" />
          <path d="M33 47 C33 43, 40 42, 40 47 C40 42, 47 43, 47 47 C47 51, 40 55, 40 55 C40 55, 33 51, 33 47 Z" fill="#fff7ec" />
        </svg>
      );
    case 'money_support':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true">
          <ellipse cx="40" cy="63" rx="24" ry="5" fill="rgba(122,75,11,0.14)" />
          <circle cx="40" cy="39" r="22" fill="#f7ca59" stroke="#85560c" strokeWidth="2.5" />
          <circle cx="40" cy="39" r="16" fill="#fde392" stroke="#b07514" strokeWidth="2" />
          <path d="M33 30 H48 M33 36 H48 M35 30 C41 30, 44 33, 44 36 C44 40, 40 42, 34 42 L45 52" stroke="#7a4b0b" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="58" cy="21" r="6" fill="#8ad442" stroke="#133a2b" strokeWidth="2" />
          <path d="M58 18 V24 M55 21 H61" stroke="#133a2b" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'clothing_toys':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true">
          <ellipse cx="40" cy="63" rx="27" ry="5.5" fill="rgba(19,58,43,0.12)" />
          <rect x="14" y="43" width="44" height="16" rx="5" fill="#2c6b53" stroke="#133a2b" strokeWidth="2.3" />
          <rect x="18" y="29" width="40" height="15" rx="5" fill="#e98449" stroke="#7c3009" strokeWidth="2.3" />
          <rect x="22" y="18" width="32" height="12" rx="4" fill="#d9f2bb" stroke="#133a2b" strokeWidth="2.2" />
          <rect x="35" y="18" width="6" height="41" rx="1.5" fill="#faf6ee" stroke="#133a2b" strokeWidth="1.8" />
          <rect x="52" y="43" width="16" height="16" rx="4" fill="#f7cf6a" stroke="#7a4b0b" strokeWidth="2.2" />
          <circle cx="60" cy="51" r="3" fill="#fffdf8" />
        </svg>
      );
    case 'groceries':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true">
          <ellipse cx="40" cy="63" rx="24" ry="5.5" fill="rgba(45,83,16,0.13)" />
          <path d="M26 28 C26 17, 54 17, 54 28" stroke="#133a2b" strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M18 28 H62 L58 60 C57.5 61.5, 56 62, 54 62 H26 C24 62, 22.5 61.5, 22 60 L18 28 Z" fill="#d7ecd0" stroke="#133a2b" strokeWidth="2.4" />
          <rect x="27" y="19" width="12" height="11" rx="2" fill="#e8b878" stroke="#7a4b0b" strokeWidth="2" />
          <rect x="43" y="21" width="9" height="9" rx="2" fill="#f2924c" stroke="#7c3009" strokeWidth="2" />
          <rect x="29" y="40" width="22" height="12" rx="4" fill="#fffdf8" stroke="#133a2b" strokeWidth="1.8" />
          <path d="M35 46 H45" stroke="#72b82e" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'school_supplies':
      return (
        <svg width={size} height={size} viewBox="0 0 80 80" fill="none" aria-hidden="true">
          <ellipse cx="40" cy="63" rx="25" ry="5.5" fill="rgba(20,75,82,0.14)" />
          <rect x="19" y="18" width="34" height="43" rx="4" fill="#1e6269" stroke="#0f3438" strokeWidth="2.4" />
          <rect x="25" y="18" width="4" height="43" fill="#90d646" />
          <rect x="33" y="28" width="14" height="11" rx="2" fill="#fffdf8" />
          <path d="M36 32 H44 M36 35 H42" stroke="#1e6269" strokeWidth="1.6" strokeLinecap="round" />
          <g transform="rotate(24 58 40)">
            <rect x="54" y="18" width="9" height="36" rx="2" fill="#f08949" stroke="#7c3009" strokeWidth="2" />
            <polygon points="54,54 63,54 58.5,63" fill="#f7e2be" stroke="#7c3009" strokeWidth="1.8" />
            <polygon points="57,60 60,60 58.5,63" fill="#133a2b" />
          </g>
        </svg>
      );
  }
};
