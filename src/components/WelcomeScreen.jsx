'use client';

import { useEffect, useRef, useState } from 'react';

const TIMELINE_REVEAL_MS = 3950;
const TIMELINE_OPEN_MS = 4500;

export default function WelcomeScreen({
  enabled = true,
  coupleTitle = 'Rimsha & Qaiser',
  brideFirstName = 'Rimsha',
  groomFirstName = 'Qaiser',
  ctaLabel = 'Tap to Open',
  paperTextureUrl,
  greeneryGarlandUrl,
}) {
  // Explicit 3-state flow: 'closed' -> 'opening' -> 'open'
  const [stage, setStage] = useState(enabled ? 'closed' : 'open');
  const [headingTop, setHeadingTop] = useState(null);
  const timersRef = useRef([]);
  const scrollRestoredRef = useRef(false);

  const syncHeadingPosition = () => {
    const heading = document.getElementById('invitation-heading');
    if (!heading) return;
    const rect = heading.getBoundingClientRect();
    setHeadingTop(rect.top);
  };

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const restoreScrollOnce = () => {
    if (scrollRestoredRef.current) return;
    scrollRestoredRef.current = true;
    document.documentElement.classList.remove('envelope-locked');
    document.body.style.overflow = '';
  };

  const focusMainHeading = () => {
    const heading = document.getElementById('invitation-heading');
    if (heading) {
      heading.focus({ preventScroll: true });
    }
  };

  const finishOpening = () => {
    setStage('open');
    restoreScrollOnce();
    window.dispatchEvent(new CustomEvent('welcome:opened'));
    focusMainHeading();
  };

  const triggerOpen = () => {
    // Strictly ignore repeat taps while opening or once open
    if (stage !== 'closed') return;

    const prefersReduced =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    if (prefersReduced) {
      window.dispatchEvent(new CustomEvent('welcome:reveal'));
      finishOpening();
      return;
    }

    syncHeadingPosition();
    setStage('opening');

    // Synchronized with CSS animation keyframes (~4.5s total):
    // 0–1050ms:    bow tap swell & untie fade; tap hint fades (180–740ms)
    // 720–2420ms:  envelope lowers gently & top flap folds open in 3D (0 -> -172deg)
    // 1850–4100ms: invitation card emerges out of pocket and settles to hero size
    // 3250–4350ms: pocket panels fall away; back panel & opened flap fade
    // 3950ms:      Phase 5 hero text reveal starts (Rimsha & Qaiser first in ~0.5s, then remaining items)
    // 4500ms:      overlay hidden/non-interactive, scroll unlocked, focus moved
    const tReveal = window.setTimeout(() => {
      window.dispatchEvent(new CustomEvent('welcome:reveal'));
    }, TIMELINE_REVEAL_MS);

    const tOpen = window.setTimeout(() => {
      finishOpening();
    }, TIMELINE_OPEN_MS);

    timersRef.current.push(tReveal, tOpen);
  };

  const skipImmediately = (event) => {
    event.stopPropagation();
    if (stage !== 'closed') return;
    clearTimers();
    window.dispatchEvent(new CustomEvent('welcome:reveal'));
    finishOpening();
  };

  useEffect(() => {
    if (!enabled) {
      restoreScrollOnce();
      window.dispatchEvent(new CustomEvent('welcome:reveal'));
      window.dispatchEvent(new CustomEvent('welcome:opened'));
      return undefined;
    }

    const onKeyDown = (event) => {
      if (event.key === 'Escape' && stage !== 'open') {
        clearTimers();
        window.dispatchEvent(new CustomEvent('welcome:reveal'));
        finishOpening();
      }
    };

    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [enabled, stage]);

  useEffect(() => {
    syncHeadingPosition();
    let active = true;
    document.fonts?.ready?.then(() => {
      if (active) syncHeadingPosition();
    });
    window.addEventListener('resize', syncHeadingPosition);
    return () => {
      active = false;
      window.removeEventListener('resize', syncHeadingPosition);
      clearTimers();
      restoreScrollOnce();
    };
  }, []);

  if (!enabled) return null;

  const isOpening = stage === 'opening';
  const isOpen = stage === 'open';
  const animWillChange = isOpening ? { willChange: 'transform, opacity' } : undefined;
  const animTransformWillChange = isOpening ? { willChange: 'transform' } : undefined;

  const paperBgStyle = paperTextureUrl
    ? {
        backgroundColor: '#EAE1D6',
        backgroundImage: `url("${paperTextureUrl}")`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }
    : { backgroundColor: '#EAE1D6' };

  return (
    <div
      id="welcome-screen"
      data-state={stage}
      role="dialog"
      aria-modal={!isOpen}
      aria-hidden={isOpen}
      aria-label={`${coupleTitle} Wedding Envelope`}
      style={{
        visibility: isOpen ? 'hidden' : 'visible',
        opacity: isOpen ? 0 : 1,
        pointerEvents: stage === 'closed' ? 'auto' : 'none',
      }}
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden ${
        isOpening ? 'env-stage-crossfade' : ''
      }`}
    >
      {/* 0. Opaque Cream Paper Backdrop (prevents hero bleed while envelope lowers & opens) */}
      <div
        aria-hidden="true"
        style={paperBgStyle}
        className={`absolute inset-0 z-[1] bg-paper-grain ${
          isOpening ? 'env-backdrop-opening' : ''
        }`}
      >
        <div className="absolute inset-0 bg-[#D8CCC0]/25" />
      </div>

      {/* Interactive Full-Height Tactile Cream Paper Envelope Stage */}
      <div
        onClick={triggerOpen}
        role="button"
        tabIndex={isOpen ? -1 : 0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            triggerOpen();
          }
        }}
        aria-label={`${ctaLabel} — tap the blush ribbon bow to open ${coupleTitle}'s wedding invitation`}
        className="env-perspective relative z-10 w-full h-[100svh] md:max-w-[540px] select-none cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-6px] focus-visible:outline-olive"
      >
        {/* LAYER 1: ENVELOPE BACK PANEL (deepest layer inside stage) */}
        <div
          aria-hidden="true"
          className={`absolute inset-0 z-[5] ${isOpening ? 'env-carrier-opening' : ''}`}
          style={animTransformWillChange}
        >
          <div
            className={`absolute inset-0 bg-[#DFD4C6] md:shadow-[0_0_50px_rgba(78,60,46,0.16)] ${
              isOpening ? 'env-back-opening' : ''
            }`}
            style={{
              ...paperBgStyle,
              ...animWillChange,
            }}
          >
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(162,140,118,0.22) 0%, rgba(223,212,198,0.85) 38%, rgba(234,225,214,0.92) 100%)',
              }}
            />
            {/* Soft moving shadow under the top flap as it lifts (opacity-only) */}
            <div
              className={`absolute inset-x-0 top-0 h-[44%] bg-gradient-to-b from-[#4E3C2E]/35 via-[#4E3C2E]/12 to-transparent ${
                isOpening ? 'env-flap-shadow-opening' : ''
              }`}
            />
          </div>
        </div>

        {/* LAYER 2: INVITATION CARD (tucked inside pocket, rises out in Phase 3) */}
        <div
          aria-hidden="true"
          className={`env-card-layer absolute inset-0 z-[15] overflow-hidden ${
            isOpening ? 'env-card-opening' : 'env-card-resting'
          }`}
          style={{
            background: 'radial-gradient(circle at 50% 44%, #FCF6F4 0%, #F5E6E4 58%, #EEDBD8 100%)',
            ...animWillChange,
          }}
        >
          {/* Soft deepening elevation shadow as card lifts out of pocket (opacity-only) */}
          <div
            className={`pointer-events-none absolute inset-0 shadow-[0_18px_36px_rgba(72,54,40,0.14)] ${
              isOpening ? 'env-card-shadow-opening' : 'opacity-0'
            }`}
          />

          {/* Matching sheer ivory side curtains */}
          <div
            className="pointer-events-none absolute inset-y-0 left-0 w-[26%] sm:w-[24%] max-w-[320px] opacity-90"
            style={{
              background:
                'linear-gradient(90deg, rgba(255,253,251,0.92) 0%, rgba(252,247,245,0.68) 38%, rgba(235,220,217,0.22) 68%, transparent 100%)',
            }}
          />
          <div
            className="pointer-events-none absolute inset-y-0 right-0 w-[26%] sm:w-[24%] max-w-[320px] opacity-90 scale-x-[-1]"
            style={{
              background:
                'linear-gradient(90deg, rgba(255,253,251,0.92) 0%, rgba(252,247,245,0.68) 38%, rgba(235,220,217,0.22) 68%, transparent 100%)',
            }}
          />

          {/* Matching cascading top eucalyptus garland */}
          {greeneryGarlandUrl && (
            <img
              src={greeneryGarlandUrl}
              alt=""
              width="1344"
              height="756"
              loading="eager"
              decoding="async"
              className="pointer-events-none garland-blend select-none absolute top-0 left-1/2 -translate-x-1/2 w-[118%] min-w-[680px] max-w-[1440px] h-auto object-contain opacity-95"
              style={{
                maskImage: 'linear-gradient(180deg, black 55%, transparent 100%)',
                WebkitMaskImage: 'linear-gradient(180deg, black 55%, transparent 100%)',
              }}
            />
          )}

          {/* Matching bottom greenery garland */}
          {greeneryGarlandUrl && (
            <img
              src={greeneryGarlandUrl}
              alt=""
              width="1344"
              height="756"
              loading="eager"
              decoding="async"
              className="pointer-events-none garland-blend select-none absolute bottom-0 left-1/2 -translate-x-1/2 scale-y-[-1] w-[118%] min-w-[680px] max-w-[1440px] h-[155px] sm:h-[205px] object-cover object-top opacity-70"
              style={{
                maskImage: 'linear-gradient(180deg, rgba(0,0,0,0.3) 0%, black 22%, black 42%, transparent 100%)',
                WebkitMaskImage: 'linear-gradient(180deg, rgba(0,0,0,0.3) 0%, black 22%, black 42%, transparent 100%)',
              }}
            />
          )}

          {/* Matching seamless bottom mist veil */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-[8] h-32 sm:h-40"
            style={{
              background:
                'linear-gradient(180deg, rgba(250,242,240,0) 0%, rgba(250,242,240,0.52) 45%, rgba(250,242,240,0.9) 78%, #FAF2F0 100%)',
            }}
          />

          {/* Card centerpiece aligned pixel-for-pixel with #invitation-heading so it merges without blinking */}
          <div
            style={
              headingTop !== null
                ? { top: `${headingTop}px` }
                : { top: '50%', transform: 'translateY(-50%)' }
            }
            className="absolute inset-x-0 z-10 px-6 text-center"
          >
            <div className="font-script text-olive-ink leading-[0.88]">
              <span className="block text-[4.5rem] sm:text-[6.2rem] md:text-[7rem] font-normal tracking-normal">
                {brideFirstName}
              </span>
              <span className="block text-[2.4rem] sm:text-[3.1rem] text-sage my-1 sm:my-1.5 font-normal">
                &amp;
              </span>
              <span className="block text-[4.5rem] sm:text-[6.2rem] md:text-[7rem] font-normal tracking-normal">
                {groomFirstName}
              </span>
            </div>
          </div>
        </div>

        {/* LAYER 3: ENVELOPE POCKET PANELS (in front of emerging card's lower edge) */}
        <div
          className={`absolute inset-0 z-[20] pointer-events-none ${
            isOpening ? 'env-carrier-opening' : ''
          }`}
          style={animTransformWillChange}
        >
          {/* Left Fold Triangle */}
          <div
            className={`absolute inset-0 z-10 env-shadow-left ${
              isOpening ? 'env-flap-left-opening' : ''
            }`}
            style={animWillChange}
          >
            <div
              className="absolute inset-0 bg-paper-grain"
              style={{
                ...paperBgStyle,
                clipPath: 'polygon(0 0, 50.6% 45.5%, 0 100%)',
              }}
            >
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(108deg, rgba(255,255,255,0.22) 0%, rgba(160,136,114,0.06) 52%, rgba(92,72,56,0.12) 100%)',
                }}
              />
            </div>
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none"
              aria-hidden="true"
            >
              <polyline
                points="0,0 50.5,45.5 0,100"
                fill="none"
                stroke="rgba(120,98,78,0.2)"
                strokeWidth="0.22"
              />
            </svg>
          </div>

          {/* Right Fold Triangle */}
          <div
            className={`absolute inset-0 z-10 env-shadow-right ${
              isOpening ? 'env-flap-right-opening' : ''
            }`}
            style={animWillChange}
          >
            <div
              className="absolute inset-0 bg-paper-grain"
              style={{
                ...paperBgStyle,
                clipPath: 'polygon(100% 0, 49.4% 45.5%, 100% 100%)',
              }}
            >
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(252deg, rgba(255,255,255,0.18) 0%, rgba(160,136,114,0.07) 52%, rgba(92,72,56,0.13) 100%)',
                }}
              />
            </div>
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none"
              aria-hidden="true"
            >
              <polyline
                points="100,0 49.5,45.5 100,100"
                fill="none"
                stroke="rgba(120,98,78,0.2)"
                strokeWidth="0.22"
              />
            </svg>
          </div>

          {/* Bottom Fold Triangle */}
          <div
            className={`absolute inset-0 z-20 env-shadow-bottom ${
              isOpening ? 'env-flap-bottom-opening' : ''
            }`}
            style={animWillChange}
          >
            <div
              className="absolute inset-0 bg-paper-grain"
              style={{
                ...paperBgStyle,
                clipPath: 'polygon(0 100%, 50% 42%, 100% 100%)',
              }}
            >
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(255,255,255,0.24) 40%, rgba(155,134,114,0.04) 70%, rgba(92,74,56,0.08) 100%)',
                }}
              />
            </div>
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none"
              aria-hidden="true"
            >
              <polyline
                points="0,100 50,42 100,100"
                fill="none"
                stroke="rgba(255,252,248,0.62)"
                strokeWidth="0.32"
              />
            </svg>
          </div>
        </div>

        {/* LAYER 4: TOP POINTED 3D FLAP (hinged at top edge, flips z-30 -> z-8 mid-fold) */}
        <div
          className={`absolute inset-0 z-30 pointer-events-none ${
            isOpening ? 'env-flap-carrier-opening' : ''
          }`}
          style={animTransformWillChange}
        >
          <div
            className={`env-flap-carrier-perspective relative w-full h-full ${
              isOpening ? 'env-back-opening' : ''
            }`}
            style={animWillChange}
          >
            <div
              className={`env-flap-top-3d absolute inset-x-0 top-0 h-[50%] ${
                isOpening ? 'env-flap-top-opening' : ''
              }`}
              style={animTransformWillChange}
            >
              {/* Front paper face (visible 0deg -> -90deg) */}
              <div
                className="absolute inset-0 env-shadow-top"
                style={{
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  transform: 'translateZ(0.5px)',
                }}
              >
                <svg
                  viewBox="0 0 400 320"
                  preserveAspectRatio="none"
                  className="w-full h-full block"
                  aria-hidden="true"
                >
                  <defs>
                    <clipPath id="envTopFlapClip">
                      <path d="M0,0 L400,0 L400,26 L236,272 Q200,318 164,272 L0,26 Z" />
                    </clipPath>
                    <linearGradient id="envTopShade" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="rgba(255,255,255,0.26)" />
                      <stop offset="65%" stopColor="rgba(235,224,212,0.06)" />
                      <stop offset="100%" stopColor="rgba(120,98,78,0.12)" />
                    </linearGradient>
                  </defs>
                  <g clipPath="url(#envTopFlapClip)">
                    {paperTextureUrl ? (
                      <image
                        href={paperTextureUrl}
                        x="0"
                        y="0"
                        width="400"
                        height="640"
                        preserveAspectRatio="xMidYMin slice"
                      />
                    ) : (
                      <rect x="0" y="0" width="400" height="320" fill="#EAE1D6" />
                    )}
                    <rect x="0" y="0" width="400" height="320" fill="url(#envTopShade)" />
                  </g>
                  <path
                    d="M0,26 L164,272 Q200,318 236,272 L400,26"
                    fill="none"
                    stroke="rgba(122,98,78,0.18)"
                    strokeWidth="1.2"
                  />
                </svg>
              </div>

              {/* Inner lining face in deeper ivory/blush (visible -90deg -> -172deg) */}
              <div
                className="absolute inset-0"
                style={{
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  transform: 'rotateY(180deg) translateZ(0.5px)',
                }}
              >
                <svg
                  viewBox="0 0 400 320"
                  preserveAspectRatio="none"
                  className="w-full h-full block"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="envTopLining" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#DDD0C3" />
                      <stop offset="65%" stopColor="#EAE0D6" />
                      <stop offset="100%" stopColor="#F4EBE4" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M0,0 L400,0 L400,26 L236,272 Q200,318 164,272 L0,26 Z"
                    fill="url(#envTopLining)"
                    stroke="rgba(122,98,78,0.18)"
                    strokeWidth="1.2"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* LAYER 5: CENTERPIECE SOFT BLUSH-PINK SATIN RIBBON BOW */}
        <div
          className={`absolute left-1/2 top-[44.5%] z-40 w-[148px] sm:w-[164px] ${
            isOpening ? 'env-bow-opening pointer-events-none' : 'env-bow-idle'
          }`}
          style={animWillChange}
        >
          <div className="transition-transform duration-300 hover:scale-[1.035] active:scale-[0.96]">
            <svg
              viewBox="0 0 260 220"
              className="w-full h-auto block overflow-visible"
              aria-hidden="true"
            >
              <defs>
                <filter id="bowSoftShadow" x="-25%" y="-25%" width="150%" height="160%">
                  <feDropShadow
                    dx="0"
                    dy="7"
                    stdDeviation="6"
                    floodColor="#5B4436"
                    floodOpacity="0.22"
                  />
                </filter>
                <linearGradient id="satinLeftLoop" x1="0%" y1="15%" x2="100%" y2="85%">
                  <stop offset="0%" stopColor="#F5CFD5" />
                  <stop offset="32%" stopColor="#FDEFF1" />
                  <stop offset="58%" stopColor="#F3C7CE" />
                  <stop offset="86%" stopColor="#E4B0B8" />
                  <stop offset="100%" stopColor="#D79CA5" />
                </linearGradient>
                <linearGradient id="satinRightLoop" x1="100%" y1="15%" x2="0%" y2="85%">
                  <stop offset="0%" stopColor="#F5CFD5" />
                  <stop offset="32%" stopColor="#FDEFF1" />
                  <stop offset="58%" stopColor="#F3C7CE" />
                  <stop offset="86%" stopColor="#E4B0B8" />
                  <stop offset="100%" stopColor="#D79CA5" />
                </linearGradient>
                <linearGradient id="satinInnerFold" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#D699A2" />
                  <stop offset="55%" stopColor="#C98892" />
                  <stop offset="100%" stopColor="#E7B7BF" />
                </linearGradient>
                <linearGradient id="satinLeftTail" x1="100%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#DFABB3" />
                  <stop offset="28%" stopColor="#F9DFE3" />
                  <stop offset="68%" stopColor="#F1C6CD" />
                  <stop offset="100%" stopColor="#FBECEF" />
                </linearGradient>
                <linearGradient id="satinRightTail" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#DFABB3" />
                  <stop offset="28%" stopColor="#F9DFE3" />
                  <stop offset="68%" stopColor="#F0C4CB" />
                  <stop offset="100%" stopColor="#FBECEF" />
                </linearGradient>
                <linearGradient id="satinKnot" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#FBE9EC" />
                  <stop offset="38%" stopColor="#F3C8CF" />
                  <stop offset="78%" stopColor="#E4AFB7" />
                  <stop offset="100%" stopColor="#CF929C" />
                </linearGradient>
              </defs>

              <g filter="url(#bowSoftShadow)">
                <path
                  d="M119,86 C96,112 68,142 36,178 L58,194 C86,158 112,124 128,96 Z"
                  fill="url(#satinLeftTail)"
                />
                <path
                  d="M119,86 C96,112 68,142 36,178"
                  fill="none"
                  stroke="rgba(255,255,255,0.65)"
                  strokeWidth="1.2"
                />
                <path
                  d="M141,86 C164,112 192,142 224,178 L202,194 C174,158 148,124 132,96 Z"
                  fill="url(#satinRightTail)"
                />
                <path
                  d="M141,86 C164,112 192,142 224,178"
                  fill="none"
                  stroke="rgba(255,255,255,0.65)"
                  strokeWidth="1.2"
                />
                <path
                  d="M118,68 C94,54 58,42 36,52 C28,56 30,78 48,88 C68,98 98,92 118,82 Z"
                  fill="url(#satinInnerFold)"
                />
                <path
                  d="M142,68 C166,54 202,42 224,52 C232,56 230,78 212,88 C192,98 162,92 142,82 Z"
                  fill="url(#satinInnerFold)"
                />
                <path
                  d="M122,68 C96,42 46,24 26,42 C12,54 14,88 38,98 C66,110 100,98 122,82 Z"
                  fill="url(#satinLeftLoop)"
                />
                <path
                  d="M116,74 C88,58 52,50 32,58 C26,61 28,74 42,82 C64,94 94,88 116,79 Z"
                  fill="rgba(255,255,255,0.28)"
                />
                <path
                  d="M118,71 Q98,68 78,61"
                  fill="none"
                  stroke="rgba(186,120,130,0.45)"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <path
                  d="M118,78 Q94,80 74,84"
                  fill="none"
                  stroke="rgba(186,120,130,0.38)"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
                <path
                  d="M138,68 C164,42 214,24 234,42 C248,54 246,88 222,98 C194,110 160,98 138,82 Z"
                  fill="url(#satinRightLoop)"
                />
                <path
                  d="M144,74 C172,58 208,50 228,58 C234,61 232,74 218,82 C196,94 166,88 144,79 Z"
                  fill="rgba(255,255,255,0.28)"
                />
                <path
                  d="M142,71 Q162,68 182,61"
                  fill="none"
                  stroke="rgba(186,120,130,0.45)"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
                <path
                  d="M142,78 Q166,80 186,84"
                  fill="none"
                  stroke="rgba(186,120,130,0.38)"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
                <path
                  d="M117,64 Q130,58 143,64 Q148,76 143,88 Q130,94 117,88 Q112,76 117,64 Z"
                  fill="url(#satinKnot)"
                />
                <path
                  d="M120,68 Q130,64 140,68"
                  fill="none"
                  stroke="rgba(255,255,255,0.62)"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                <path
                  d="M119,82 Q130,85 141,82"
                  fill="none"
                  stroke="rgba(180,115,125,0.38)"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                />
              </g>
            </svg>
          </div>
        </div>

        {/* Minimal whisper tap prompt & accessible skip control at bottom */}
        <div
          className={`pointer-events-none absolute inset-x-0 bottom-8 sm:bottom-10 z-40 flex flex-col items-center gap-2 text-center ${
            isOpening || isOpen ? 'env-hint-exit' : 'env-hint-enter'
          }`}
        >
          <span className="font-serif text-xs uppercase tracking-[0.3em] text-taupe/85">
            {ctaLabel}
          </span>
          <button
            type="button"
            tabIndex={stage === 'closed' ? 0 : -1}
            onClick={skipImmediately}
            className="pointer-events-auto font-sans text-[10px] uppercase tracking-[0.24em] text-taupe/60 hover:text-olive focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-olive transition cursor-pointer"
          >
            Skip
          </button>
        </div>
      </div>
    </div>
  );
}

