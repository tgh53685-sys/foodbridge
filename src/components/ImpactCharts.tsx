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
    { label: 'Verified handoff', value: stats.totalVerified, color: '#2FB074' },
    { label: 'OTP pending', value: stats.totalOtpPending, color: '#F28C4B' },
    { label: 'Available', value: stats.totalAvailable, color: '#9BE055' },
    { label: 'Expired', value: stats.totalExpired, color: '#4B5E54' },
  ];

  let offset = 0;

  return (
    <div className="donut-layout">
      <svg
        width="176"
        height="176"
        viewBox="0 0 176 176"
        role="img"
        aria-label={`Donations breakdown: ${stats.totalVerified} verified, ${stats.totalOtpPending} OTP pending, ${stats.totalAvailable} available, ${stats.totalExpired} expired`}
      >
        <circle
          cx="88"
          cy="88"
          r={radius}
          fill="none"
          stroke="rgba(190, 208, 197, 0.1)"
          strokeWidth="22"
        />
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
              style={{
                transition: 'stroke-dasharray 760ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            />
          );
        })}
        <text
          x="88"
          y="84"
          textAnchor="middle"
          fontFamily="Space Grotesk, sans-serif"
          fontSize="30"
          fontWeight="700"
          fill="#F2F7F3"
        >
          {stats.claimRate}%
        </text>
        <text
          x="88"
          y="104"
          textAnchor="middle"
          fontFamily="JetBrains Mono, monospace"
          fontSize="10"
          fontWeight="600"
          fill="#8EA396"
        >
          CLAIMED
        </text>
      </svg>

      <div className="donut-legend">
        {segments.map((seg) => (
          <div key={seg.label} className="legend-item">
            <span className="legend-swatch-label">
              <span
                className="legend-swatch"
                style={{ background: seg.color }}
              />
              {seg.label}
            </span>
            <strong style={{ fontFamily: 'var(--font-mono)' }}>{seg.value}</strong>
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
              <span style={{ fontWeight: 700, color: 'var(--ink-primary)' }}>
                {cat.label}
              </span>
              <span
                style={{
                  fontSize: 'var(--text-xs)',
                  color: 'var(--ink-secondary)',
                  fontFamily: 'var(--font-mono)',
                }}
              >
                <strong style={{ color: 'var(--lime-300)' }}>{cat.rescued}</strong> rescued ·{' '}
                {cat.available} open
              </span>
            </div>
            <div className="bar-track" aria-hidden="true">
              <div
                className="bar-fill"
                style={{ width: `${rescuedPct}%`, background: '#2FB074' }}
              />
              <div
                className="bar-fill"
                style={{
                  width: `${availPct}%`,
                  background: cat.color,
                  opacity: 0.45,
                }}
              />
            </div>
          </div>
        );
      })}
      <div
        style={{
          display: 'flex',
          gap: 18,
          fontSize: 'var(--text-xs)',
          color: 'var(--ink-muted)',
          marginTop: 4,
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <span className="legend-swatch" style={{ background: '#2FB074' }} />
          Servings claimed (est.)
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <span
            className="legend-swatch"
            style={{ background: '#9BE055', opacity: 0.55 }}
          />
          Currently available
        </span>
      </div>
    </div>
  );
};
