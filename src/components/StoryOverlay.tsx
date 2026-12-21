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

type StoryStage = 1 | 2 | 3 | 4;

interface StoryOverlayProps {
  open: boolean;
  selectedCity: CityId;
  onClose: () => void;
  onNavigate: (page: AppPage) => void;
  restoreFocusRef?: React.RefObject<HTMLButtonElement | null>;
}

const STAGE_LABELS: Record<StoryStage, string> = {
  1: 'Donor kitchen',
  2: 'Route lift',
  3: 'NGO arrival',
  4: 'Another table',
};

const CitySkyline: React.FC<{ style: 'bengaluru' | 'delhi' | 'mumbai' }> = ({ style }) => {
  if (style === 'delhi') {
    return (
      <svg className="story-skyline-svg" viewBox="0 0 900 170" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
        {/* India Gate-inspired memorial arch & soft avenue canopy */}
        <path
          d="M0 170 L0 128 Q50 100 102 128 L120 128 L120 106 L160 106 L160 128 L355 128 L355 96 L388 96 L388 68 L412 68 L412 52 L488 52 L488 68 L512 68 L512 96 L545 96 L545 128 L720 128 L720 98 L770 98 L770 128 Q830 92 900 128 L900 170 Z"
          fill="rgba(178, 232, 115, 0.24)"
        />
        <path d="M428 170 L428 118 Q450 86 472 118 L472 170 Z" fill="rgba(11, 36, 26, 0.85)" />
        <rect x="388" y="64" width="124" height="5" fill="rgba(255, 224, 150, 0.32)" />
        <circle cx="215" cy="126" r="24" fill="rgba(144, 214, 70, 0.2)" />
        <circle cx="670" cy="122" r="28" fill="rgba(144, 214, 70, 0.18)" />
      </svg>
    );
  }
  if (style === 'mumbai') {
    return (
      <svg className="story-skyline-svg" viewBox="0 0 900 170" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
        {/* Gateway-inspired arch + skyline towers + coastal wave lines */}
        <path
          d="M0 170 L0 125 L60 125 L60 88 L112 88 L112 116 L154 116 L154 74 L212 74 L212 126 L360 126 L360 92 L378 70 L398 92 L398 62 L416 62 L416 48 L484 48 L484 62 L502 62 L502 92 L522 70 L540 92 L540 126 L680 126 L680 82 L732 82 L732 108 L788 108 L788 68 L840 68 L840 126 L900 126 L900 170 Z"
          fill="rgba(178, 232, 115, 0.22)"
        />
        <path d="M424 170 L424 112 Q450 82 476 112 L476 170 Z" fill="rgba(11, 36, 26, 0.85)" />
        <path d="M0 156 Q90 144 180 156 T360 156 T540 156 T720 156 T900 156" fill="none" stroke="rgba(178, 232, 115, 0.26)" strokeWidth="2.5" />
        <path d="M0 165 Q90 156 180 165 T360 165 T540 165 T720 165 T900 165" fill="none" stroke="rgba(255, 224, 150, 0.2)" strokeWidth="2" />
      </svg>
    );
  }
  return (
    <svg className="story-skyline-svg" viewBox="0 0 900 170" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      {/* Bengaluru Vidhana-inspired dome + garden city trees */}
      <path
        d="M0 170 L0 132 Q65 90 130 130 L175 130 L175 112 L225 112 L225 130 L320 130 L320 96 L390 96 L390 80 L412 80 Q450 18 488 80 L510 80 L510 96 L580 96 L580 130 L670 130 L670 100 L725 100 L725 130 Q812 86 900 132 L900 170 Z"
        fill="rgba(178, 232, 115, 0.24)"
      />
      <rect x="447" y="28" width="6" height="22" rx="2" fill="rgba(255, 224, 150, 0.36)" />
      <circle cx="152" cy="126" r="24" fill="rgba(144, 214, 70, 0.22)" />
      <circle cx="748" cy="124" r="28" fill="rgba(144, 214, 70, 0.2)" />
      <circle cx="348" cy="126" r="18" fill="rgba(144, 214, 70, 0.16)" />
      <circle cx="556" cy="126" r="18" fill="rgba(144, 214, 70, 0.16)" />
    </svg>
  );
};

const PARTICLES = [
  { left: '14%', bottom: '20%', delay: '0s', drift: '18px', warm: false },
  { left: '24%', bottom: '18%', delay: '0.7s', drift: '-14px', warm: true },
  { left: '36%', bottom: '24%', delay: '1.3s', drift: '22px', warm: false },
  { left: '46%', bottom: '16%', delay: '0.4s', drift: '-20px', warm: true },
  { left: '58%', bottom: '20%', delay: '1.8s', drift: '16px', warm: false },
  { left: '68%', bottom: '26%', delay: '0.9s', drift: '-18px', warm: true },
  { left: '78%', bottom: '22%', delay: '1.5s', drift: '24px', warm: false },
  { left: '86%', bottom: '18%', delay: '2.2s', drift: '-16px', warm: true },
  { left: '30%', bottom: '32%', delay: '2.5s', drift: '12px', warm: false },
  { left: '62%', bottom: '34%', delay: '2.8s', drift: '-12px', warm: true },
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
  const [crateNote, setCrateNote] = useState<string | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const burstTimerRef = useRef<number | null>(null);
  const noteTimerRef = useRef<number | null>(null);

  // Lock background scroll and focus Close button while open (fresh Stage 1 via conditional mount)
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

  // Clear timers on unmount
  useEffect(() => {
    return () => {
      if (burstTimerRef.current) window.clearTimeout(burstTimerRef.current);
      if (noteTimerRef.current) window.clearTimeout(noteTimerRef.current);
    };
  }, []);

  // Keyboard shortcuts: Escape closes, Left/Right step stages
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setAutoPlay(false);
        setStage((s) => (s < 4 ? ((s + 1) as StoryStage) : 4));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setAutoPlay(false);
        setStage((s) => (s > 1 ? ((s - 1) as StoryStage) : 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  // Optional user-triggered auto-play timer (off by default)
  useEffect(() => {
    if (!open || !autoPlay) return;
    const delay = reducedMotion ? 2200 : stage === 2 ? 3200 : 2800;
    const timer = window.setTimeout(() => {
      setStage((s) => {
        if (s < 4) return (s + 1) as StoryStage;
        setAutoPlay(false);
        return 4;
      });
    }, delay);
    return () => window.clearTimeout(timer);
  }, [open, autoPlay, stage, reducedMotion]);

  const stageCopy = useMemo(() => {
    switch (stage) {
      case 1:
        return {
          kicker: `Stage 1 of 4 · ${cityConfig.label}`,
          title: 'A donor kitchen has extra food.',
          desc: `After service, ${route.fromLabel} (${route.fromArea}) posts a sample batch like ${route.sampleMeal} with pickup time and servings. Donors handle food-safety checks.`,
        };
      case 2:
        return {
          kicker: `Stage 2 of 4 · Illustrative Route`,
          title: 'A meal crate lifts along a glowing route.',
          desc: `Nearby NGOs match by distance, meal type, and capacity. Here we illustrate a ${route.distanceNote.toLowerCase()} path — not live GPS tracking.`,
        };
      case 3:
        return {
          kicker: `Stage 3 of 4 · Community Arrival`,
          title: 'It arrives at a nearby community organisation.',
          desc: `${route.toLabel} (${route.toArea}) confirms the handoff with a demo code (no real SMS sent). Contact details unlock only after claiming.`,
        };
      case 4:
        return {
          kicker: `Stage 4 of 4 · ${cityConfig.label} Story Complete`,
          title: 'Sharing surplus food helps it reach another table.',
          desc: `${route.corridorNote}. Try the real demo flows to post a donation, claim a sample meal, or switch between Bengaluru, Delhi, and Mumbai.`,
        };
    }
  }, [stage, cityConfig.label, route]);

  if (!open) return null;

  const goToStage = (next: StoryStage) => {
    setAutoPlay(false);
    setStage(next);
    if (next === 2) setFlightKey((k) => k + 1);
  };

  const handleReplay = () => {
    setAutoPlay(false);
    setCrateNote(null);
    setStage(1);
    setFlightKey((k) => k + 1);
  };

  const handleCrateTap = () => {
    const nextCount = burstCount + 1;
    setBurstCount(nextCount);
    setBurstActive(false);
    window.requestAnimationFrame(() => setBurstActive(true));
    if (burstTimerRef.current) window.clearTimeout(burstTimerRef.current);
    burstTimerRef.current = window.setTimeout(() => setBurstActive(false), 740);

    const messages = [
      `Sample ${route.sampleCode}: ${route.sampleServings} servings (demo only)`,
      `${route.sampleMeal} · safety checked by donor`,
      `Illustrative ${cityConfig.label} route — no live GPS`,
    ];
    setCrateNote(messages[(nextCount - 1) % messages.length]);
    if (noteTimerRef.current) window.clearTimeout(noteTimerRef.current);
    noteTimerRef.current = window.setTimeout(() => setCrateNote(null), 2800);

    if (stage === 1) {
      setAutoPlay(false);
      setFlightKey((k) => k + 1);
      setStage(2);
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

      {/* Top Controls & City Header */}
      <header className="story-topbar">
        <div className="story-brand-cluster">
          <span className="story-city-badge">
            <IconMapPin size={14} />
            {cityConfig.label} · {cityConfig.shortLabel}
          </span>
          <span className="story-demo-badge">Illustrative demo</span>
        </div>

        <nav className="story-progress" aria-label="Story stages">
          {([1, 2, 3, 4] as StoryStage[]).map((num) => (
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
      <main className={`story-theater ${stage === 4 ? 'story-theater--s4' : ''}`}>
        {stage === 4 && (
          <div className="story-finale-card" role="region" aria-label="Story conclusion">
            <span className="story-finale-kicker">
              Illustrative {cityConfig.label} story complete · {route.sampleCode} ({route.sampleServings} servings)
            </span>
            <h2>Sharing surplus food helps it reach another table.</h2>
            <p>
              From <strong>{route.fromLabel}</strong> to <strong>{route.toLabel}</strong> —
              a sample {route.sampleServings}-serving handoff in {cityConfig.label}. No real
              pickups or live GPS occur in this demo.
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
                Try donor flow <IconArrowRight size={14} />
              </button>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => {
                  onClose();
                  onNavigate({ name: 'find' });
                }}
              >
                Browse {cityConfig.label} samples
              </button>
              <button
                type="button"
                className="story-dock-btn"
                onClick={handleReplay}
              >
                <IconRefresh size={14} /> Replay
              </button>
            </div>
          </div>
        )}

        <div className="story-viewport">
          <div className={`story-camera story-camera--s${stage}`}>
            {/* City-Specific Parallax Skyline */}
            <div className="story-skyline-wrap">
              <CitySkyline style={route.landmarkStyle} />
            </div>

            {/* Ambient / Celebratory Rising Particles */}
            <div className="story-particles" aria-hidden="true">
              {PARTICLES.map((p, i) => (
                <span
                  key={i}
                  className={`story-mote ${p.warm ? 'story-mote--warm' : ''}`}
                  style={{
                    left: p.left,
                    bottom: p.bottom,
                    animationDelay: p.delay,
                    animationDuration: stage === 4 ? '3.4s' : '5.4s',
                    ['--drift-x' as string]: p.drift,
                  }}
                />
              ))}
            </div>

            {/* Glowing Route Bridge SVG */}
            <svg
              className="story-route-svg"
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

            {/* Floating Diorama Island */}
            <div className="story-island" aria-hidden="true">
              <div className="story-island-path" />
            </div>

            {/* Altitude-Responsive Ground Shadow */}
            <div
              key={`sh-${flightKey}`}
              className={`story-crate-shadow story-crate-shadow--s${stage}`}
              aria-hidden="true"
            />

            {/* Left Hub: Donor Kitchen */}
            <div className="story-hub story-hub--donor">
              <div className="story-hub-label">
                <strong>{route.fromLabel}</strong>
                <span>{route.fromArea}</span>
              </div>
              <div className="story-building story-building--donor">
                <span className="story-chip story-chip--donor">Extra food ready</span>
                <div className="donor-steam" aria-hidden="true" />
                <div className="donor-steam donor-steam--2" aria-hidden="true" />
                <div className="donor-steam donor-steam--3" aria-hidden="true" />
                <div className="donor-roof" />
                <div className="donor-awning" />
                <div className="donor-window" />
                <div className="donor-door" />
              </div>
              <div className="story-hub-pad" aria-hidden="true" />
            </div>

            {/* Right Hub: Community Shelter / NGO */}
            <div className="story-hub story-hub--ngo">
              <div className="story-hub-label">
                <strong>{route.toLabel}</strong>
                <span>{route.toArea}</span>
              </div>
              <div className="story-building story-building--ngo">
                <span className="story-chip story-chip--ngo">Demo handoff</span>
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

            {/* Interactive 3D Meal Crate */}
            <div
              key={`cr-${stage === 2 ? flightKey : 'static'}`}
              className={`story-crate-anchor story-crate-anchor--s${stage}`}
            >
              <button
                type="button"
                id="story-crate-btn"
                className="story-crate-btn"
                onClick={handleCrateTap}
                aria-label={
                  stage === 1
                    ? 'Tap meal crate to lift it along the route'
                    : `Tap meal crate (${route.sampleCode}, ${route.sampleServings} sample servings)`
                }
              >
                {crateNote && (
                  <span key={burstCount} className="crate-feedback-pill" role="status">
                    {crateNote}
                  </span>
                )}
                {burstActive && (
                  <>
                    <span className="crate-ripple" aria-hidden="true" />
                    <span className="crate-ripple crate-ripple--2" aria-hidden="true" />
                  </>
                )}
                <div className={`crate-3d ${burstActive ? 'is-burst' : ''}`} aria-hidden="true">
                  <div className="crate-glow-core" />
                  <div className="crate-contents">
                    <span className="crate-item-bowl" />
                    <span className="crate-item-tomato" />
                  </div>
                  <div className="crate-face crate-front">
                    <span className="crate-ribbon-v" />
                    <span className="crate-front-tag">{route.sampleCode}</span>
                  </div>
                  <div className="crate-face crate-back" />
                  <div className="crate-face crate-left" />
                  <div className="crate-face crate-right" />
                  <div className="crate-face crate-bottom" />
                  <div className="crate-lid" />
                </div>
                <span className="crate-tap-cue">
                  {stage === 1 ? 'Tap crate to lift →' : 'Tap crate'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Bottom Narrative Card & Navigation Controls */}
      <footer className="story-bottom">
        {stage < 4 ? (
          <div className="story-caption-card" aria-live="polite">
            <div>
              <div className="story-caption-stage">{stageCopy.kicker}</div>
              <h3 id="story-overlay-title" className="story-caption-title">
                {stageCopy.title}
              </h3>
              <p className="story-caption-desc">{stageCopy.desc}</p>
            </div>
            <span className="story-sample-chip">
              {route.sampleCode} · {route.sampleServings} servings (sample)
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
                if (stage === 4 && !autoPlay) {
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
              if (stage < 4) goToStage((stage + 1) as StoryStage);
              else onClose();
            }}
          >
            {stage < 4 ? (
              <>
                Next <IconArrowRight size={15} />
              </>
            ) : (
              <>Done</>
            )}
          </button>
        </div>

        <p className="story-disclaimer">
          Illustrative animation only — does not show real pickups, live GPS tracking, or verified food safety.
          Press Escape to close.
        </p>
      </footer>
    </div>,
    document.body
  );
};
