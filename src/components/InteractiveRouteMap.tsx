import React from 'react';
import type { CityId, RoutePlan } from '../types';
import { getCityConfig } from '../data/cities';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface InteractiveRouteMapProps {
  city: CityId;
  plan: RoutePlan;
  selectedDonationId?: string | null;
  onSelectDonation?: (id: string) => void;
}

/**
 * Interactive offline-safe map showing sample pickup areas and the suggested
 * shorter pickup order. Clearly marked as a simulated estimate (no live GPS).
 */
export const InteractiveRouteMap: React.FC<InteractiveRouteMapProps> = ({
  city,
  plan,
  selectedDonationId,
  onSelectDonation,
}) => {
  const cityConfig = getCityConfig(city);
  const reducedMotion = useReducedMotion();
  const width = 680;
  const height = 390;
  const pad = 62;

  const lats = plan.orderedPoints.map((p) => p.lat);
  const lngs = plan.orderedPoints.map((p) => p.lng);
  const minLat = Math.min(...lats, cityConfig.mapBounds.minLat) - 0.012;
  const maxLat = Math.max(...lats, cityConfig.mapBounds.maxLat) + 0.012;
  const minLng = Math.min(...lngs, cityConfig.mapBounds.minLng) - 0.014;
  const maxLng = Math.max(...lngs, cityConfig.mapBounds.maxLng) + 0.014;

  const project = (lat: number, lng: number) => {
    const x = pad + ((lng - minLng) / Math.max(maxLng - minLng, 0.01)) * (width - pad * 2);
    const y = height - pad - ((lat - minLat) / Math.max(maxLat - minLat, 0.01)) * (height - pad * 2);
    return { x, y };
  };

  const optCoords = plan.orderedPoints.map((p) => project(p.lat, p.lng));
  const optPath = optCoords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ');

  const gmOrigin = `${plan.ngo.location.lat},${plan.ngo.location.lng}`;
  const gmWaypoints = plan.stops.map((s) => `${s.donation.location.lat},${s.donation.location.lng}`).join('|');
  const googleMapsUrl =
    plan.stops.length > 0
      ? `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(gmOrigin)}&destination=${encodeURIComponent(gmOrigin)}&waypoints=${encodeURIComponent(gmWaypoints)}&travelmode=driving`
      : '';

  const hubCoord = project(plan.ngo.location.lat, plan.ngo.location.lng);
  const hasStopBelowHub = plan.stops.some((s) => {
    const p = project(s.donation.location.lat, s.donation.location.lng);
    return Math.abs(p.x - hubCoord.x) < 90 && p.y > hubCoord.y && p.y - hubCoord.y < 68;
  });
  const hubLabelY = hasStopBelowHub ? -40 : 19;
  const hubLabel = plan.ngo.orgName.length > 22 ? `${plan.ngo.orgName.slice(0, 20)}…` : plan.ngo.orgName;
  const hubLabelW = Math.max(126, hubLabel.length * 6.4 + 20);

  return (
    <div className="route-map-shell">
      <div className="route-map-topbar">
        <div className="route-map-legend">
          <span className="legend-dot-item"><span className="legend-dot" style={{ background: '#dc6d2f' }} />NGO hub</span>
          <span className="legend-dot-item"><span className="legend-dot" style={{ background: '#133a2b' }} />Pickup stop</span>
          <span className="legend-dot-item"><span className="legend-dot" style={{ background: '#b84f18' }} />Needs pickup soon</span>
        </div>
        <div className="route-map-actions">
          <span className="mono-pill">Simulated {cityConfig.label} map — not live GPS</span>
          {googleMapsUrl && (
            <a href={googleMapsUrl} target="_blank" rel="noopener noreferrer" className="btn btn--secondary btn--sm">
              Open in Google Maps ↗
            </a>
          )}
        </div>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="route-map-svg"
        role="img"
        aria-label={`Suggested pickup order for ${plan.ngo.orgName} covering ${plan.stops.length} stops`}
      >
        <defs>
          <pattern id="fbCreamGrid" width="56" height="56" patternUnits="userSpaceOnUse">
            <path d="M 56 0 L 0 0 0 56" fill="none" stroke="rgba(19,58,43,0.06)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width={width} height={height} fill="#f2f6ec" rx="14" />
        <rect width={width} height={height} fill="url(#fbCreamGrid)" rx="14" />

        <circle cx={width * 0.5} cy={height * 0.5} r="130" fill="none" stroke="rgba(19,58,43,0.07)" strokeDasharray="4 8" />
        <circle cx={width * 0.5} cy={height * 0.5} r="215" fill="none" stroke="rgba(19,58,43,0.05)" />

        {plan.stops.length > 0 && (
          <>
            <path d={optPath} fill="none" stroke="rgba(114,184,46,0.28)" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
            <path d={optPath} fill="none" stroke="#133a2b" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            {!reducedMotion && (
              <circle r="6" fill="#90d646" stroke="#133a2b" strokeWidth="2.5">
                <animateMotion dur={`${Math.max(4, plan.stops.length * 1.9)}s`} repeatCount="indefinite" path={optPath} />
              </circle>
            )}
          </>
        )}

        {plan.stops.map((stop) => {
          const pt = project(stop.donation.location.lat, stop.donation.location.lng);
          const isSelected = selectedDonationId === stop.donation.id;
          const color = !stop.meetsDeadline ? '#a82d22' : stop.urgencyScore >= 62 ? '#dc6d2f' : '#133a2b';
          const shortArea = stop.donation.pickupArea.split('—')[0].trim();
          const areaLabel = shortArea.length > 20 ? `${shortArea.slice(0, 18)}…` : shortArea;
          const placeLeft = pt.x > width - 210;
          const labelX = placeLeft ? -160 : 18;
          const labelY = pt.y < 76 ? 12 : pt.y > height - 72 ? -36 : stop.order % 2 === 0 ? -34 : 6;

          return (
            <g
              key={stop.donation.id}
              transform={`translate(${pt.x}, ${pt.y})`}
              style={{ cursor: onSelectDonation ? 'pointer' : 'default' }}
              onClick={() => onSelectDonation?.(stop.donation.id)}
            >
              {stop.urgencyScore >= 62 && (
                <circle r="21" fill={color} fillOpacity="0.12" stroke={color} strokeOpacity="0.45" strokeDasharray="3 3" />
              )}
              <circle r={isSelected ? 16 : 13} fill="#fffdf8" stroke={color} strokeWidth={isSelected ? 3.2 : 2.5} />
              <text y="4" textAnchor="middle" fill="#133a2b" fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700">
                {stop.order}
              </text>
              <g transform={`translate(${labelX}, ${labelY})`}>
                <rect width="142" height="30" rx="7" fill="rgba(255,253,248,0.97)" stroke="rgba(19,58,43,0.2)" />
                <text x="8" y="13" fill="#133a2b" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700">
                  {stop.donation.code} · ~{stop.etaMinutes} min
                </text>
                <text x="8" y="24" fill="#4f6358" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="8.8">
                  {areaLabel}
                </text>
              </g>
            </g>
          );
        })}

        <g transform={`translate(${hubCoord.x}, ${hubCoord.y})`}>
          <circle r="20" fill="rgba(220,109,47,0.18)" />
          <circle r="13" fill="#dc6d2f" stroke="#fffdf8" strokeWidth="2.5" />
          <text y="4" textAnchor="middle" fill="#fff" fontFamily="JetBrains Mono, monospace" fontSize="10" fontWeight="700">H</text>
          <g transform={`translate(${-hubLabelW / 2}, ${hubLabelY})`}>
            <rect width={hubLabelW} height="22" rx="6" fill="#dc6d2f" />
            <text x={hubLabelW / 2} y="14.5" textAnchor="middle" fill="#fff" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="9.5" fontWeight="700">
              {hubLabel}
            </text>
          </g>
        </g>
      </svg>

      <div className="route-map-footer">
        <strong>Note:</strong> Distances and times are rough straight-line demo estimates (assuming ~24 km/h city speed and 6 minutes loading per stop). Use Google Maps for real driving directions.
      </div>
    </div>
  );
};
