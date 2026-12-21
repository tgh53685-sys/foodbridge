import React, { useEffect, useState } from 'react';
import type { computeImpactStats } from '../utils/format';

type Stats = ReturnType<typeof computeImpactStats>;

export const StatusDonutChart: React.FC<{ stats: Stats }> = ({ stats }) => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const id = window.requestAnimationFrame(() => setMounted(true));
    return () => window.cancelAnimationFrame(id);
  }, []);

  const total = Math.max(stats.totalPosted, 1);
  const radius = 64;
  const circumference = 2 * Math.PI * radius;

  const segments = [
    { label: 'Collected (demo)', value: stats.totalCollected, color: '#133A2B' },
    { label: 'Pickup scheduled', value: stats.totalPickupScheduled, color: '#24614D' },
    { label: 'Claimed', value: stats.totalClaimedOnly, color: '#DC6D2F' },
    { label: 'Available', value: stats.totalAvailable, color: '#83CC3C' },
    { label: 'Expired', value: stats.totalExpired, color: '#B5ADA0' },
  ];

  let offset = 0;

  return (
    <div className="donut-layout">
      <svg
        width="176"
        height="176"
        viewBox="0 0 176 176"
        role="img"
        aria-label={`Sample listing breakdown: ${stats.totalCollected} collected, ${stats.totalPickupScheduled} pickup scheduled, ${stats.totalClaimedOnly} claimed, ${stats.totalAvailable} available, ${stats.totalExpired} expired`}
      >
        <circle cx="88" cy="88" r={radius} fill="none" stroke="#EFE8DA" strokeWidth="22" />
        {segments.map((seg) => {
          const frac = seg.value / total;
          const dash = mounted ? frac * circumference : 0;
          const currentOffset = offset;
          offset += frac * circumference;
          if (seg.value === 0) return null;
          return (
            <circle
              key={seg.label}
              cx="88"
              cy="88"
              r={radius}
              fill="none"
              stroke={seg.color}
              strokeWidth="22"
              strokeDasharray={`${dash} ${circumference}`}
              strokeDashoffset={-currentOffset}
              transform="rotate(-90 88 88)"
              style={{ transition: 'stroke-dasharray 720ms cubic-bezier(0.22, 1, 0.36, 1)' }}
            />
          );
        })}
        <text x="88" y="84" textAnchor="middle" fontFamily="Fraunces, Georgia, serif" fontSize="30" fontWeight="600" fill="#133A2B">
          {stats.claimRate}%
        </text>
        <text x="88" y="103" textAnchor="middle" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="11" fontWeight="700" fill="#5B6D62">
          claimed
        </text>
      </svg>

      <div className="donut-legend">
        {segments.map((seg) => (
          <div key={seg.label} className="legend-item">
            <span className="legend-swatch-label">
              <span className="legend-swatch" style={{ background: seg.color }} />
              {seg.label}
            </span>
            <strong className="mono">{seg.value}</strong>
          </div>
        ))}
      </div>
    </div>
  );
};

export const CategoryBarChart: React.FC<{ stats: Stats }> = ({ stats }) => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const id = window.requestAnimationFrame(() => setMounted(true));
    return () => window.cancelAnimationFrame(id);
  }, []);

  const maxTotal = Math.max(...stats.byCategory.map((c) => c.total), 20);

  return (
    <div className="bar-chart-list" role="region" aria-label="Servings by category">
      {stats.byCategory.map((cat) => {
        const rescuedPct = mounted ? (cat.rescued / maxTotal) * 100 : 0;
        const availPct = mounted ? (cat.available / maxTotal) * 100 : 0;

        return (
          <div key={cat.value}>
            <div className="bar-row-head">
              <span style={{ fontWeight: 700, color: 'var(--forest-900)' }}>{cat.label}</span>
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)' }}>
                <strong style={{ color: 'var(--forest-900)' }}>{cat.rescued}</strong> claimed · {cat.available} open
              </span>
            </div>
            <div className="bar-track" aria-hidden="true">
              <div className="bar-fill" style={{ width: `${rescuedPct}%`, background: '#133A2B' }} />
              <div className="bar-fill" style={{ width: `${availPct}%`, background: '#72B82E', opacity: 0.78 }} />
            </div>
          </div>
        );
      })}
      <div style={{ display: 'flex', gap: 18, fontSize: 'var(--text-xs)', color: 'var(--ink-muted)', marginTop: 4 }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <span className="legend-swatch" style={{ background: '#133A2B' }} />
          Servings claimed (demo)
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <span className="legend-swatch" style={{ background: '#72B82E', opacity: 0.78 }} />
          Open right now
        </span>
      </div>
    </div>
  );
};
