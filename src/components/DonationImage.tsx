import React, { useState } from 'react';
import type { FoodCategory } from '../types';
import vegetarianImg from '../assets/images/vegetarian.jpg';
import veganImg from '../assets/images/vegan.jpg';
import meatImg from '../assets/images/meat.jpg';
import bakeryImg from '../assets/images/bakery.jpg';
import fruitBoxImg from '../assets/images/fruit_box.jpg';
import soupRollsImg from '../assets/images/soup_rolls.jpg';
import { IconBox } from './Icons';

const BUNDLED_MAP: Record<string, string> = {
  '/images/vegetarian.jpg': vegetarianImg,
  '/images/vegan.jpg': veganImg,
  '/images/meat.jpg': meatImg,
  '/images/bakery.jpg': bakeryImg,
  '/images/fruit_box.jpg': fruitBoxImg,
  '/images/soup_rolls.jpg': soupRollsImg,
};

const CATEGORY_FALLBACK: Record<FoodCategory, string> = {
  vegetarian: vegetarianImg,
  vegan: veganImg,
  meat: meatImg,
  bakery: bakeryImg,
};

interface DonationImageProps {
  src: string;
  category: FoodCategory;
  alt: string;
  loading?: 'lazy' | 'eager';
}

export const DonationImage: React.FC<DonationImageProps> = ({
  src,
  category,
  alt,
  loading = 'lazy',
}) => {
  const [failed, setFailed] = useState(false);
  const resolved = src.startsWith('data:image/')
    ? src
    : BUNDLED_MAP[src] ?? CATEGORY_FALLBACK[category] ?? src;

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          background:
            'radial-gradient(circle at 50% 42%, #edf5e4, #f2ebdc 80%)',
          color: 'var(--forest-800)',
        }}
      >
        <IconBox size={34} />
        <span
          style={{
            fontSize: '0.7rem',
            fontWeight: 700,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            color: 'var(--ink-secondary)',
          }}
        >
          {category}
        </span>
      </div>
    );
  }

  return (
    <img
      src={resolved}
      alt={alt}
      loading={loading}
      onError={() => setFailed(true)}
    />
  );
};
