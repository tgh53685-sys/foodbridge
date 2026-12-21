import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { AppPage, CityId } from '../types';
import { getCityConfig } from '../data/cities';
import { useReducedMotion } from '../hooks/useReducedMotion';
import {
  IconArrowLeft,
  IconArrowRight,
  IconClose,
  IconMapPin,
  IconPause,
  IconPlay,
  IconRefresh,
} from './Icons';

type StoryStage = 1 | 2 | 3 | 4 | 5;

interface StoryOverlayProps {
  open: boolean;
  selectedCity: CityId;
  onClose: () => void;
  onNavigate: (page: AppPage) => void;
  restoreFocusRef?: React.RefObject<HTMLButtonElement | null>;
}

const STAGE_LABELS: Record<StoryStage, string> = {
  1: 'Closing time',
  2: 'Recorded',
  3: 'Matched',
  4: 'Collected',
  5: 'Rescued',
};

const CitySkyline: React.FC<{ style: 'bengaluru' | 'delhi' | 'mumbai' }> = ({ style }) => {
  if (style === 'delhi') {
    return (
      <svg className="story-skyline-svg" viewBox="0 0 900 170" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
        <path
          d="M0 170 L0 128 Q50 100 102 128 L120 128 L120 106 L160 106 L160 128 L355 128 L355 96 L388 96 L388 68 L412 68 L412 52 L488 52 L488 68 L512 68 L512 96 L545 96 L545 128 L720 128 L720 98 L770 98 L770 128 Q830 92 900 128 L900 170 Z"
          fill="rgba(178, 232, 115, 0.24)"
        />
        <path d="M428 170 L428 118 Q450 86 472 118 L472 170 Z" fill="rgba(11, 36, 26, 0.85)" />
        <rect x="388" y="64" width="124" height="5" fill="rgba(255, 224, 150, 0.32)" />
      </svg>
    );
  }
  if (style === 'mumbai') {
    return (
      <svg className="story-skyline-svg" viewBox="0 0 900 170" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
        <path
          d="M0 170 L0 125 L60 125 L60 88 L112 88 L112 116 L154 116 L154 74 L212 74 L212 126 L360 126 L360 92 L378 70 L398 92 L398 62 L416 62 L416 48 L484 48 L484 62 L502 62 L502 92 L522 70 L540 92 L540 126 L680 126 L680 82 L732 82 L732 108 L788 108 L788 68 L840 68 L840 126 L900 126 L900 170 Z"
          fill="rgba(178, 232, 115, 0.22)"
        />
        <path d="M424 170 L424 112 Q450 82 476 112 L476 170 Z" fill="rgba(11, 36, 26, 0.85)" />
        <path d="M0 156 Q90 144 180 156 T360 156 T540 156 T720 156 T900 156" fill="none" stroke="rgba(178, 232, 115, 0.26)" strokeWidth="2.5" />
      </svg>
    );
  }
  return (
    <svg className="story-skyline-svg" viewBox="0 0 900 170" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <path
        d="M0 170 L0 132 Q65 90 130 130 L175 130 L175 112 L225 112 L225 130 L320 130 L320 96 L390 96 L390 80 L412 80 Q450 18 488 80 L510 80 L510 96 L580 96 L580 130 L670 130 L670 100 L725 100 L725 130 Q812 86 900 132 L900 170 Z"
        fill="rgba(178, 232, 115, 0.24)"
      />
      <rect x="447" y="28" width="6" height="22" rx="2" fill="rgba(255, 224, 150, 0.36)" />
    </svg>
  );
};

const PARTICLES = [
  { left: '16%', bottom: '24%', delay: '0s', drift: '14px', warm: false },
  { left: '28%', bottom: '22%', delay: '0.7s', drift: '-12px', warm: true },
  { left: '42%', bottom: '28%', delay: '1.3s', drift: '18px', warm: false },
  { left: '58%', bottom: '22%', delay: '0.5s', drift: '-16px', warm: true },
  { left: '72%', bottom: '24%', delay: '1.6s', drift: '14px', warm: false },
  { left: '84%', bottom: '20%', delay: '2.1s', drift: '-12px', warm: true },
];

export const StoryOverlay: React.FC<StoryOverlayProps> = ({
  open,
  selectedCity,
  onClose,
  onNavigate,
  restoreFocusRef,
}) => {
  const cityConfig = getCityConfig(selectedCity);
  const route = cityConfig.storyRoute;
  const reducedMotion = useReducedMotion();

  const [stage, setStage] = useState<StoryStage>(1);
  const [autoPlay, setAutoPlay] = useState(false);
  const [flightKey, setFlightKey] = useState(0);
  const [burstCount, setBurstCount] = useState(0);
  const [burstActive, setBurstActive] = useState(false);
  const [trayNote, setTrayNote] = useState<string | null>(null);

  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const burstTimerRef = useRef<number | null>(null);
  const noteTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    const restoreEl = restoreFocusRef?.current ?? null;
    document.body.style.overflow = 'hidden';
    const focusTimeout = window.setTimeout(() => closeBtnRef.current?.focus(), 40);
    return () => {
      window.clearTimeout(focusTimeout);
      document.body.style.overflow = prevOverflow;
      restoreEl?.focus();
    };
  }, [open, restoreFocusRef]);

  useEffect(() => {
    return () => {
      if (burstTimerRef.current) window.clearTimeout(burstTimerRef.current);
      if (noteTimerRef.current) window.clearTimeout(noteTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setAutoPlay(false);
        setStage((s) => (s < 5 ? ((s + 1) as StoryStage) : 5));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setAutoPlay(false);
        setStage((s) => (s > 1 ? ((s - 1) as StoryStage) : 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open || !autoPlay) return;
    const delay = reducedMotion ? 2200 : stage === 4 ? 3200 : 2800;
    const timer = window.setTimeout(() => {
      setStage((s) => {
        if (s < 5) return (s + 1) as StoryStage;
        setAutoPlay(false);
        return 5;
      });
    }, delay);
    return () => window.clearTimeout(timer);
  }, [open, autoPlay, stage, reducedMotion]);

  const stageCopy = useMemo(() => {
    switch (stage) {
      case 1:
        return {
          kicker: `Stage 1 of 5 · ${cityConfig.label}`,
          title: 'Safe surplus food remains near closing time.',
          desc: `${route.fromLabel} (${route.fromArea}) has ${route.containerLabel} left over from a ${route.sourceType.toLowerCase()}. Donors remain responsible for food safety before sharing.`,
        };
      case 2:
        return {
          kicker: `Stage 2 of 5 · Recorded on FoodBridge`,
          title: 'Surplus details are logged clearly for pickup.',
          desc: `FoodBridge records ${route.sampleServings} portions (~${route.sampleWeightKg} kg), food type (${route.foodTypeLabel}), allergens, pickup deadline, and neighbourhood.`,
        };
      case 3:
        return {
          kicker: `Stage 3 of 5 · Suitable Match`,
          title: 'A nearby NGO or community kitchen sees a fit.',
          desc: `${route.toLabel} (${route.toArea}) matches by distance (${route.distanceNote}), dietary acceptance, capacity, and pickup window. Donor contacts stay hidden until claimed.`,
        };
      case 4:
        return {
          kicker: `Stage 4 of 5 · Pickup Window Collection`,
          title: 'Reusable containers are collected during the window.',
          desc: `Food moves respectfully from the donor counter to the community kitchen table — not via a food-ordering or delivery service. A demo pickup code records the handoff.`,
        };
      case 5:
        return {
          kicker: `Stage 5 of 5 · Demo Rescue Estimate`,
          title: 'Impact counter shows food rescued from waste.',
          desc: `${route.corridorNote}. All figures, organisations, alerts, and routes in this prototype are sample/demo data.`,
        };
    }
  }, [stage, cityConfig.label, route]);

  if (!open) return null;

  const goToStage = (next: StoryStage) => {
    setAutoPlay(false);
    setStage(next);
    if (next === 4) setFlightKey((k) => k + 1);
  };

  const handleReplay = () => {
    setAutoPlay(false);
    setTrayNote(null);
    setStage(1);
    setFlightKey((k) => k + 1);
  };

  const handleTrayTap = () => {
    const nextCount = burstCount + 1;
    setBurstCount(nextCount);
    setBurstActive(false);
    window.requestAnimationFrame(() => setBurstActive(true));
    if (burstTimerRef.current) window.clearTimeout(burstTimerRef.current);
    burstTimerRef.current = window.setTimeout(() => setBurstActive(false), 740);

    const messages = [
      `${route.sampleCode}: ${route.containerLabel} (demo)`,
      `${route.sampleServings} portions (~${route.sampleWeightKg} kg) · ${route.foodTypeLabel}`,
      `${route.pickupWindowLabel} · safety checked by donor`,
    ];
    setTrayNote(messages[(nextCount - 1) % messages.length]);
    if (noteTimerRef.current) window.clearTimeout(noteTimerRef.current);
    noteTimerRef.current = window.setTimeout(() => setTrayNote(null), 2900);

    if (stage < 4) {
      setAutoPlay(false);
      setFlightKey((k) => k + 1);
      setStage((s) => (s < 4 ? ((s + 1) as StoryStage) : s));
    }
  };

  return createPortal(
    <div
      className="story-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="story-overlay-title"
    >
      <div className="story-grid-bg" aria-hidden="true" />
      <div className="story-orb story-orb--1" aria-hidden="true" />
      <div className="story-orb story-orb--2" aria-hidden="true" />
      <div className="story-orb story-orb--3" aria-hidden="true" />

      {/* Top Bar */}
      <header className="story-topbar">
        <div className="story-brand-cluster">
          <span className="story-city-badge">
            <IconMapPin size={14} />
            {cityConfig.label} · {cityConfig.shortLabel}
          </span>
          <span className="story-demo-badge">Sample data · Food rescue</span>
        </div>

        <nav className="story-progress" aria-label="Food rescue story stages">
          {([1, 2, 3, 4, 5] as StoryStage[]).map((num) => (
            <button
              key={num}
              type="button"
              className={`story-step-dot ${stage === num ? 'is-active' : ''} ${stage > num ? 'is-done' : ''}`}
              onClick={() => goToStage(num)}
              aria-current={stage === num ? 'step' : undefined}
              aria-label={`Stage ${num}: ${STAGE_LABELS[num]}`}
            >
              <span>{num}</span>
              <span className="story-step-label-text">{STAGE_LABELS[num]}</span>
            </button>
          ))}
        </nav>

        <button
          ref={closeBtnRef}
          type="button"
          id="story-close-btn"
          className="story-close-btn"
          onClick={onClose}
          aria-label="Close story overlay"
        >
          <IconClose size={16} />
          Close
        </button>
      </header>

      {/* Main 3D Stage */}
      <main className={`story-theater ${stage === 5 ? 'story-theater--s4' : ''}`}>
        {stage === 5 && (
          <div className="story-finale-card" role="region" aria-label="Food rescue impact summary">
            <span className="story-finale-kicker">
              Demo rescue estimate · {cityConfig.label} · {route.sampleCode}
            </span>
            <h2>+{route.sampleServings} surplus portions (~{route.sampleWeightKg} kg) rescued from waste.</h2>
            <p>
              Redirected from <strong>{route.fromLabel}</strong> to <strong>{route.toLabel}</strong> during
              the pickup window. Illustrative sample data only — no real pickup or food-safety certification occurs.
            </p>
            <div className="story-finale-actions">
              <button
                type="button"
                className="btn btn--lime btn--sm"
                onClick={() => {
                  onClose();
                  onNavigate({ name: 'donate' });
                }}
              >
                Try donor form <IconArrowRight size={14} />
              </button>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => {
                  onClose();
                  onNavigate({ name: 'find' });
                }}
              >
                Browse {cityConfig.label} surplus
              </button>
              <button type="button" className="story-dock-btn" onClick={handleReplay}>
                <IconRefresh size={14} /> Replay
              </button>
            </div>
          </div>
        )}

        {stage === 2 && (
          <div className="story-float-card story-float-card--record" role="status">
            <strong>Recorded · {route.sampleCode} (sample)</strong>
            <span>{route.sampleServings} portions (~{route.sampleWeightKg} kg) · {route.foodTypeLabel} · {route.pickupWindowLabel}</span>
          </div>
        )}
        {stage === 3 && (
          <div className="story-float-card story-float-card--match" role="status">
            <strong>Suitable match (demo) · {route.toLabel}</strong>
            <span>{route.distanceNote} · Accepts vegetarian · Capacity fits</span>
          </div>
        )}

        <div className="story-viewport">
          <div className={`story-camera story-camera--s${stage === 5 ? 4 : stage === 4 ? 2 : stage === 3 ? 2 : stage === 2 ? 1 : 1}`}>
            {/* City-Specific Skyline */}
            <div className="story-skyline-wrap">
              <CitySkyline style={route.landmarkStyle} />
            </div>

            {/* Subtle Ambient Particles */}
            <div className="story-particles" aria-hidden="true">
              {PARTICLES.map((p, i) => (
                <span
                  key={i}
                  className={`story-mote ${p.warm ? 'story-mote--warm' : ''}`}
                  style={{
                    left: p.left,
                    bottom: p.bottom,
                    animationDelay: p.delay,
                    animationDuration: stage === 5 ? '3.4s' : '5.6s',
                    ['--drift-x' as string]: p.drift,
                  }}
                />
              ))}
            </div>

            {/* Glowing Rescue Route Bridge */}
            <svg
              className={`story-route-svg ${stage >= 3 ? 'is-drawn' : ''}`}
              viewBox="0 0 640 240"
              fill="none"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="storyArcGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#89d643" />
                  <stop offset="52%" stopColor="#d9f5b5" />
                  <stop offset="100%" stopColor="#f2924c" />
                </linearGradient>
              </defs>
              <path
                className="story-route-bloom"
                d="M 72 200 Q 320 -35 568 200"
                stroke="#9be550"
                strokeWidth="16"
                strokeLinecap="round"
                style={{ filter: 'blur(9px)' }}
              />
              <path
                className="story-route-core"
                d="M 72 200 Q 320 -35 568 200"
                stroke="url(#storyArcGrad)"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <path
                className="story-route-chase"
                d="M 72 200 Q 320 -35 568 200"
                stroke="#fffdf8"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>

            {/* Symmetrical Oval Island Base */}
            <div className="story-island" aria-hidden="true">
              <div className="story-island-path" />
            </div>

            {/* Subtle Diverted Waste Bin + Redirect Arrow (left side) */}
            <div className="story-bin-divert" aria-hidden="true">
              <svg width="56" height="58" viewBox="0 0 56 58" fill="none">
                {/* Green arrow curving away from closed bin toward rescue route */}
                <path d="M 28 24 C 36 8, 48 6, 52 10" stroke="#a6ea63" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M 47 5 L 53 10 L 46 13" fill="none" stroke="#a6ea63" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                {/* Clean closed slate bin */}
                <rect x="8" y="29" width="22" height="25" rx="3" fill="#4f5f65" stroke="#2c373b" strokeWidth="1.5" />
                <rect x="6" y="25" width="26" height="5" rx="2" fill="#323e42" />
                <path d="M 14 35 v12 M 19 35 v12 M 24 35 v12" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              <span>Redirected</span>
            </div>

            {/* Ground Shadow tracking catering tray */}
            <div
              key={`sh-${flightKey}`}
              className={`story-crate-shadow story-crate-shadow--s${stage === 5 ? 4 : stage === 4 ? 2 : stage >= 3 ? 1 : 1}`}
              aria-hidden="true"
            />

            {/* Left Hub: Donor Kitchen */}
            <div className="story-hub story-hub--donor">
              <div className="story-hub-label">
                <strong>{route.fromLabel}</strong>
                <span>{route.fromArea}</span>
              </div>
              <div className="story-building story-building--donor">
                <div className="donor-steam" aria-hidden="true" />
                <div className="donor-steam donor-steam--2" aria-hidden="true" />
                <div className="donor-roof" />
                <div className="donor-awning" />
                <div className="donor-window" />
                <div className="donor-door" />
              </div>
              <div className="story-hub-pad" aria-hidden="true" />
            </div>

            {/* Right Hub: Community Kitchen / Shelter */}
            <div className="story-hub story-hub--ngo">
              <div className="story-hub-label">
                <strong>{route.toLabel}</strong>
                <span>{route.toArea}</span>
              </div>
              <div className="story-building story-building--ngo">
                <div className="ngo-pin" aria-hidden="true" />
                <svg className="ngo-roof" viewBox="0 0 152 46" preserveAspectRatio="none" aria-hidden="true">
                  <defs>
                    <linearGradient id="ngoRoofGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#f59a5d" />
                      <stop offset="100%" stopColor="#c2571c" />
                    </linearGradient>
                  </defs>
                  <polygon points="76,2 150,44 2,44" fill="url(#ngoRoofGrad)" stroke="rgba(255,224,185,0.45)" strokeWidth="1.5" />
                </svg>
                <div className="ngo-window ngo-window--l" />
                <div className="ngo-window ngo-window--r" />
                <div className="ngo-door" />
                <div className="story-arrival-ring" aria-hidden="true" />
                <div className="story-arrival-ring story-arrival-ring--2" aria-hidden="true" />
              </div>
              <div className="story-hub-pad" aria-hidden="true" />
            </div>

            {/* Interactive Covered Stainless Bulk Catering Tray */}
            <div
              key={`tr-${stage === 4 ? flightKey : 'static'}`}
              className={`story-crate-anchor story-crate-anchor--s${stage === 5 ? 4 : stage === 4 ? 2 : 1}`}
            >
              <button
                type="button"
                id="story-tray-btn"
                className="story-crate-btn"
                onClick={handleTrayTap}
                aria-label={`Tap covered catering tray (${route.sampleCode}, ${route.sampleServings} sample portions)`}
              >
                {trayNote && (
                  <span key={burstCount} className="crate-feedback-pill" role="status">
                    {trayNote}
                  </span>
                )}
                {burstActive && (
                  <>
                    <span className="crate-ripple" aria-hidden="true" />
                    <span className="crate-ripple crate-ripple--2" aria-hidden="true" />
                  </>
                )}

                <div className={`steel-tray-3d ${stage >= 5 ? 'is-open' : ''} ${burstActive ? 'is-burst' : ''}`} aria-hidden="true">
                  <div className="steel-tray-glow" />
                  <div className="steel-tray-lid">
                    <span className="steel-tray-lid-handle" />
                  </div>
                  <div className="steel-tray-pan">
                    <span className="steel-tray-handle steel-tray-handle--l" />
                    <span className="steel-tray-handle steel-tray-handle--r" />
                    <span className="steel-tray-label">{route.sampleCode}</span>
                  </div>
                </div>

                <span className="crate-tap-cue">
                  {stage < 4 ? 'Tap tray →' : 'Tap tray details'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Bottom Narrative Card & Controls */}
      <footer className="story-bottom">
        {stage < 5 ? (
          <div className="story-caption-card" aria-live="polite">
            <div>
              <div className="story-caption-stage">{stageCopy.kicker}</div>
              <h3 id="story-overlay-title" className="story-caption-title">
                {stageCopy.title}
              </h3>
              <p className="story-caption-desc">{stageCopy.desc}</p>
            </div>
            <span className="story-sample-chip">
              {route.sampleCode} · {route.sampleServings} portions (~{route.sampleWeightKg} kg)
            </span>
          </div>
        ) : (
          <span id="story-overlay-title" className="sr-only" aria-live="polite">
            {stageCopy.title}
          </span>
        )}

        <div className="story-dock">
          <div className="story-dock-group">
            <button
              type="button"
              id="story-back-btn"
              className="story-dock-btn"
              onClick={() => goToStage((stage - 1) as StoryStage)}
              disabled={stage === 1}
            >
              <IconArrowLeft size={15} /> Back
            </button>
            <button
              type="button"
              id="story-replay-btn"
              className="story-dock-btn"
              onClick={handleReplay}
            >
              <IconRefresh size={14} /> Replay
            </button>
            <button
              type="button"
              id="story-autoplay-btn"
              className={`story-dock-btn ${autoPlay ? 'story-dock-btn--active' : ''}`}
              onClick={() => {
                if (stage === 5 && !autoPlay) {
                  setStage(1);
                  setFlightKey((k) => k + 1);
                }
                setAutoPlay((prev) => !prev);
              }}
              aria-pressed={autoPlay}
            >
              {autoPlay ? <IconPause size={14} /> : <IconPlay size={14} />}
              {autoPlay ? 'Pause' : 'Auto-play'}
            </button>
          </div>

          <button
            type="button"
            id="story-next-btn"
            className="story-dock-btn story-dock-btn--lime"
            onClick={() => {
              if (stage < 5) goToStage((stage + 1) as StoryStage);
              else onClose();
            }}
          >
            {stage < 5 ? (
              <>
                Next <IconArrowRight size={15} />
              </>
            ) : (
              <>Done</>
            )}
          </button>
        </div>

        <p className="story-disclaimer">
          Illustrative food rescue story only — sample data, no real pickups, live GPS, or food-safety certification.
          Press Escape to close.
        </p>
      </footer>
    </div>,
    document.body
  );
};
