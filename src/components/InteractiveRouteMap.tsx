import React from 'react';
import type { RoutePlan } from '../types';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface InteractiveRouteMapProps {
  plan: RoutePlan;
  selectedDonationId?: string | null;
  onSelectDonation?: (id: string) => void;
}

/**
 * Interactive offline-safe geospatial route map projecting real lat/lng coordinates
 * onto a clean dark-ops SVG grid. Compares unoptimized order (dashed) vs optimized
 * urgency-weighted 2-opt route (solid lime).
 */
export const InteractiveRouteMap: React.FC<InteractiveRouteMapProps> = ({
  plan,
  selectedDonationId,
  onSelectDonation,
}) => {
  const reducedMotion = useReducedMotion();
  const width = 680;
  const height = 380;
  const pad = 46;

  // Compute bounding box from all points (with gentle default spread around Bengaluru campus cluster)
  const lats = plan.orderedPoints.map((p) => p.lat);
  const lngs = plan.orderedPoints.map((p) => p.lng);
  const minLat = Math.min(...lats, 12.912) - 0.012;
  const maxLat = Math.max(...lats, 13.005) + 0.012;
  const minLng = Math.min(...lngs, 77.56) - 0.014;
  const maxLng = Math.max(...lngs, 77.648) + 0.014;

  const project = (lat: number, lng: number) => {
    const x = pad + ((lng - minLng) / Math.max(maxLng - minLng, 0.01)) * (width - pad * 2);
    const y = height - pad - ((lat - minLat) / Math.max(maxLat - minLat, 0.01)) * (height - pad * 2);
    return { x, y };
  };

  const optCoords = plan.orderedPoints.map((p) => project(p.lat, p.lng));
  const optPath = optCoords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ');

  // Build Google Maps multi-stop external link (only followed on explicit click)
  const gmOrigin = `${plan.ngo.location.lat},${plan.ngo.location.lng}`;
  const gmWaypoints = plan.stops
    .map((s) => `${s.donation.location.lat},${s.donation.location.lng}`)
    .join('|');
  const googleMapsUrl =
    plan.stops.length > 0
      ? `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(gmOrigin)}&destination=${encodeURIComponent(gmOrigin)}&waypoints=${encodeURIComponent(gmWaypoints)}&travelmode=driving`
      : '';

  const hubCoord = project(plan.ngo.location.lat, plan.ngo.location.lng);

  return (
    <div className="route-map-shell">
      <div className="route-map-topbar">
        <div className="route-map-legend">
          <span className="legend-dot-item"><span className="legend-dot" style={{ background: '#f28c4b' }} />NGO Hub</span>
          <span className="legend-dot-item"><span className="legend-dot" style={{ background: '#9be055' }} />Pickup stop</span>
          <span className="legend-dot-item"><span className="legend-dot" style={{ background: '#ff7a70' }} />Urgent priority</span>
        </div>
        <div className="route-map-actions">
          <span className="mono-pill">SIMULATED GEO MODEL</span>
          {googleMapsUrl && (
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--secondary btn--sm"
            >
              Open in Google Maps ↗
            </a>
          )}
        </div>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="route-map-svg"
        role="img"
        aria-label={`Optimized pickup route for ${plan.ngo.orgName} covering ${plan.stops.length} stops totaling ${plan.totalDistanceKm} km`}
      >
        {/* Subtle geospatial coordinate grid */}
        <defs>
          <pattern id="fbMapGrid" width="60" height="60" patternUnits="userSpaceOnUse">
            <path d="M 60 0 L 0 0 0 60" fill="none" stroke="rgba(190,208,197,0.06)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width={width} height={height} fill="#07120e" rx="14" />
        <rect width={width} height={height} fill="url(#fbMapGrid)" rx="14" />

        {/* Decorative city ring contours */}
        <circle cx={width * 0.5} cy={height * 0.5} r="130" fill="none" stroke="rgba(155,224,85,0.05)" strokeDasharray="4 8" />
        <circle cx={width * 0.5} cy={height * 0.5} r="220" fill="none" stroke="rgba(190,208,197,0.04)" />

        {/* Optimized route path */}
        {plan.stops.length > 0 && (
          <>
            <path
              d={optPath}
              fill="none"
              stroke="rgba(155,224,85,0.22)"
              strokeWidth="8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d={optPath}
              fill="none"
              stroke="#9be055"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {!reducedMotion && (
              <circle r="6" fill="#f2f7f3" stroke="#9be055" strokeWidth="2.5">
                <animateMotion dur={`${Math.max(4, plan.stops.length * 1.9)}s`} repeatCount="indefinite" path={optPath} />
              </circle>
            )}
          </>
        )}

        {/* Pickup stops */}
        {plan.stops.map((stop) => {
          const pt = project(stop.donation.location.lat, stop.donation.location.lng);
          const isSelected = selectedDonationId === stop.donation.id;
          const color = !stop.meetsDeadline ? '#ff7a70' : stop.urgencyScore >= 62 ? '#f28c4b' : '#9be055';

          return (
            <g
              key={stop.donation.id}
              transform={`translate(${pt.x}, ${pt.y})`}
              style={{ cursor: onSelectDonation ? 'pointer' : 'default' }}
              onClick={() => onSelectDonation?.(stop.donation.id)}
            >
              {stop.urgencyScore >= 62 && (
                <circle r="22" fill={color} fillOpacity="0.14" stroke={color} strokeOpacity="0.45" strokeDasharray="3 3" />
              )}
              <circle
                r={isSelected ? 16 : 13}
                fill="#0b1a14"
                stroke={color}
                strokeWidth={isSelected ? 3 : 2.2}
              />
              <text
                y="4"
                textAnchor="middle"
                fill="#f2f7f3"
                fontFamily="JetBrains Mono, monospace"
                fontSize="11"
                fontWeight="700"
              >
                {stop.order}
              </text>
              <g transform="translate(18, -14)">
                <rect width="128" height="28" rx="7" fill="rgba(14,28,23,0.92)" stroke="rgba(190,208,197,0.18)" />
                <text x="8" y="13" fill="#f2f7f3" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700">
                  {stop.donation.code} · {stop.etaMinutes}m
                </text>
                <text x="8" y="23" fill="#9fb2a7" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="8.5">
                  {stop.donation.pickupArea.slice(0, 22)}
                </text>
              </g>
            </g>
          );
        })}

        {/* NGO Hub Marker */}
        <g transform={`translate(${hubCoord.x}, ${hubCoord.y})`}>
          <circle r="20" fill="rgba(242,140,75,0.16)" />
          <circle r="13" fill="#f28c4b" stroke="#08120f" strokeWidth="2.5" />
          <text y="4" textAnchor="middle" fill="#160902" fontFamily="JetBrains Mono, monospace" fontSize="10" fontWeight="800">
            H
          </text>
          <g transform="translate(-54, 18)">
            <rect width="122" height="22" rx="6" fill="rgba(242,140,75,0.95)" />
            <text x="61" y="14" textAnchor="middle" fill="#160902" fontFamily="JetBrains Mono, monospace" fontSize="9.5" fontWeight="700">
              {plan.ngo.orgName.slice(0, 18)}
            </text>
          </g>
        </g>
      </svg>

      <div className="route-map-footer">{plan.disclaimer}</div>
    </div>
  );
};
