'use client';

import { useEffect, useRef, useState } from 'react';
import Heatwave from './Heatwave.jsx';

export default function WelcomeScreen({
  enabled = true,
  bismillahArabic,
  eyebrow,
  coupleTitle,
  coupleFullNames,
  monogram = 'A & A',
  dateDisplay,
  cityDisplay,
  subtitle,
  ctaLabel,
  colors,
}) {
  // Single state transition into CSS compositor keyframes ('closed' -> 'opening' -> 'fading')
  const [stage, setStage] = useState('closed');
  const [unmounted, setUnmounted] = useState(!enabled);
  const timersRef = useRef([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const triggerOpen = () => {
    if (stage !== 'closed' || unmounted) return;

    const prefersReduced =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    if (prefersReduced) {
      setStage('fading');
      window.dispatchEvent(new CustomEvent('welcome:reveal'));
      document.body.style.overflow = '';
      const t = window.setTimeout(() => setUnmounted(true), 250);
      timersRef.current.push(t);
      return;
    }

    setStage('opening');

    const t1 = window.setTimeout(() => {
      setStage('fading');
      window.dispatchEvent(new CustomEvent('welcome:reveal'));
      document.body.style.overflow = '';
    }, 1550);

    const t2 = window.setTimeout(() => {
      setUnmounted(true);
    }, 2400);

    timersRef.current.push(t1, t2);
  };

  const skipImmediately = (event) => {
    event.stopPropagation();
    if (unmounted) return;
    clearTimers();
    setStage('fading');
    window.dispatchEvent(new CustomEvent('welcome:reveal'));
    document.body.style.overflow = '';
    const t = window.setTimeout(() => setUnmounted(true), 550);
    timersRef.current.push(t);
  };

  useEffect(() => {
    if (unmounted) {
      window.dispatchEvent(new CustomEvent('welcome:reveal'));
      return undefined;
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        clearTimers();
        setStage('fading');
        window.dispatchEvent(new CustomEvent('welcome:reveal'));
        document.body.style.overflow = '';
        const t = window.setTimeout(() => setUnmounted(true), 550);
        timersRef.current.push(t);
      }
    };

    window.addEventListener('keydown', onKeyDown);

    return () => {
      clearTimers();
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [unmounted]);

  if (unmounted) return null;

  const isOpened = stage !== 'closed';
  const isFading = stage === 'fading';

  return (
    <div
      id="welcome-screen"
      role="dialog"
      aria-modal="true"
      aria-label={`${coupleTitle} Wedding Envelope Welcome Screen`}
      style={{
        transition: 'opacity 850ms cubic-bezier(0.4, 0, 0.2, 1)',
        willChange: 'opacity',
      }}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-end overflow-hidden bg-emerald-dark text-ivory ${
        isFading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Interactive React Bits Heatwave Backdrop (pauses on tap to dedicate 100% GPU to envelope motion) */}
      <div className="absolute inset-0">
        <Heatwave
          colors={colors}
          backgroundColor="#3B0F20"
          source="bottom"
          spacing={1}
          spread={1.25}
          stretch={1.05}
          sharpness={1}
          heat={1.05}
          fill={0.28}
          haze={0.35}
          shimmer={0.15}
          speed={0.95}
          grain={0.18}
          fade={0.1}
          intro={true}
          mouseInteraction={true}
          mouseStrength={1.15}
          clickWave={true}
          paused={isOpened}
        />
      </div>

      {/* Soft dark vignette for crisp top typography */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/55 via-black/25 to-black/60"
        aria-hidden="true"
      />

      {/* Top Header over the Heatwave Glow (fades in on load, fades softly up when opening) */}
      <div
        style={{
          transition:
            'opacity 500ms cubic-bezier(0.22, 1, 0.36, 1), transform 600ms cubic-bezier(0.22, 1, 0.36, 1)',
          willChange: 'transform, opacity',
        }}
        className={`pointer-events-none relative z-20 flex-1 flex flex-col items-center justify-center px-5 pt-4 pb-2 text-center min-h-[16svh] ${
          isOpened ? 'opacity-0 -translate-y-4' : 'env-header-enter'
        }`}
      >
        <p className="text-[11px] sm:text-xs uppercase tracking-[0.28em] text-gold-light font-medium">
          {eyebrow}
        </p>
        <p className="mt-1 font-serif text-xl sm:text-2xl text-ivory drop-shadow-sm">
          {coupleTitle}
        </p>
      </div>

      {/* Full-Width Bottom-Anchored 3D Envelope */}
      <div className="relative z-20 w-full md:max-w-[540px] h-[80svh] sm:h-[81svh] select-none">
        <div
          onClick={triggerOpen}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              triggerOpen();
            }
          }}
          aria-label={`${ctaLabel} — tap the wax seal to open ${coupleTitle}'s invitation`}
          className={`relative w-full h-full cursor-pointer focus:outline-none ${
            isOpened ? 'env-shell-opening' : 'env-shell-enter'
          }`}
          style={{ willChange: 'transform, opacity' }}
        >
          {/* 1. Envelope Base / Deep Plum-Rose Velvet Interior */}
          <div
            className="absolute inset-0 z-10 rounded-t-3xl md:rounded-t-[2rem] border-t border-x border-gold/55 shadow-[0_-18px_50px_rgba(0,0,0,0.5)] overflow-hidden"
            style={{
              background:
                'linear-gradient(170deg, #6E213D 0%, #4C1329 58%, #330B1A 100%)',
            }}
          >
            <div
              className="absolute inset-x-3 top-3 bottom-0 rounded-t-2xl border-t border-x border-gold/30"
              aria-hidden="true"
            />
          </div>

          {/* 2. Inner Invitation Card (stays at z-25: peeks slightly on load, emerges cleanly on tap) */}
          <div
            className={`absolute left-4 right-4 sm:left-6 sm:right-6 top-5 bottom-6 z-[25] rounded-2xl border border-gold/65 bg-ivory text-ink shadow-2xl flex flex-col items-center justify-center px-6 py-8 text-center ${
              isOpened ? 'env-card-opening' : 'env-card-peek'
            }`}
            style={{
              backgroundImage:
                'radial-gradient(rgba(201,162,39,0.14) 1px, transparent 1px)',
              backgroundSize: '18px 18px',
              transform: 'translate3d(0, 2%, 0) scale(1)',
              willChange: 'transform',
            }}
          >
            <div className="w-full max-w-sm rounded-xl border border-gold/45 px-5 py-7 flex flex-col items-center justify-center">
              <p
                className="text-lg sm:text-xl text-emerald font-medium"
                dir="rtl"
                lang="ar"
              >
                {bismillahArabic}
              </p>
              <p className="mt-3 text-[10px] sm:text-xs uppercase tracking-[0.25em] text-maroon font-semibold">
                Nikah &amp; Wedding Invitation
              </p>
              <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-emerald leading-tight">
                {coupleTitle}
              </h2>
              <p className="mt-1 text-[11px] sm:text-xs uppercase tracking-[0.16em] text-muted">
                {coupleFullNames}
              </p>
              <div className="my-3.5 h-px w-20 bg-gold/60" aria-hidden="true" />
              <p className="font-serif text-base sm:text-lg font-medium text-maroon">
                {dateDisplay}
              </p>
              <p className="mt-0.5 text-xs text-muted">{cityDisplay}</p>
              <p className="mt-3.5 text-xs leading-relaxed text-ink/75 max-w-[260px]">
                {subtitle}
              </p>
            </div>
          </div>

          {/* 3. Full-Bleed Bottom Dusty-Rose Envelope Front Pocket */}
          <div className="pointer-events-none absolute inset-0 z-30 rounded-t-3xl md:rounded-t-[2rem] overflow-hidden">
            {/* Left Fold */}
            <div
              className="absolute inset-0"
              style={{
                clipPath: 'polygon(0 0, 52% 52%, 0 100%)',
                background:
                  'linear-gradient(115deg, #F4CFD8 0%, #E3A9B8 100%)',
              }}
            />
            {/* Right Fold */}
            <div
              className="absolute inset-0"
              style={{
                clipPath: 'polygon(100% 0, 48% 52%, 100% 100%)',
                background:
                  'linear-gradient(245deg, #F4CFD8 0%, #DF9FAE 100%)',
              }}
            />
            {/* Soft seam highlight along V-pocket */}
            <div
              className="absolute inset-0"
              style={{
                clipPath: 'polygon(0 100%, 50% 42.5%, 100% 100%)',
                background: 'rgba(94, 27, 52, 0.12)',
              }}
            />
            {/* Bottom Fold covering all the way to bottom-0 */}
            <div
              className="absolute inset-0"
              style={{
                clipPath: 'polygon(0 100%, 50% 44%, 100% 100%)',
                background:
                  'linear-gradient(180deg, #FDE8EE 0%, #EEC2CE 60%, #DFA4B4 100%)',
              }}
            />
            {/* Subtle textured paper grain */}
            <div
              className="absolute inset-0 opacity-20 mix-blend-multiply"
              style={{
                backgroundImage:
                  'radial-gradient(#5E1B34 0.55px, transparent 0.55px)',
                backgroundSize: '8px 8px',
              }}
            />
            <div className="absolute inset-0 rounded-t-3xl md:rounded-t-[2rem] border-t border-x border-gold/60" />

            {/* Lower Pocket Typography + Skip Control anchored inside bottom */}
            <div
              style={{
                transition: 'opacity 400ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className={`absolute bottom-6 sm:bottom-8 inset-x-6 flex flex-col items-center text-center gap-2 ${
                isOpened ? 'opacity-25' : 'opacity-100'
              }`}
            >
              <p className="font-serif text-base sm:text-lg italic text-emerald">
                {dateDisplay}
              </p>
              <span className="inline-flex items-center gap-2 rounded-full border border-gold/70 bg-emerald/90 px-5 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-gold-light shadow-md">
                <svg
                  className="w-3.5 h-3.5 shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <path d="M3 7l9 6 9-6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span>{isOpened ? 'Opening Invitation...' : ctaLabel}</span>
              </span>
              <button
                type="button"
                onClick={skipImmediately}
                className="pointer-events-auto mt-1 text-[11px] uppercase tracking-[0.22em] text-maroon/75 hover:text-emerald transition cursor-pointer"
              >
                Skip Intro
              </button>
            </div>
          </div>

          {/* 4. Top Triangular Envelope Flap (peeks softly on reload, unfolds 178deg on tap) */}
          <div
            className={`pointer-events-none absolute top-0 left-0 right-0 h-[49%] origin-top z-40 ${
              isOpened ? 'env-flap-opening' : 'env-flap-peek'
            }`}
            style={{
              transformStyle: 'preserve-3d',
              transform: 'perspective(1500px) rotateX(0deg)',
              willChange: 'transform',
            }}
          >
            {/* Front face of top flap */}
            <div
              className="absolute inset-0"
              style={{
                backfaceVisibility: 'hidden',
              }}
            >
              <svg
                viewBox="0 0 400 280"
                preserveAspectRatio="none"
                className="w-full h-full"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="flapGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#FDEBF0" />
                    <stop offset="55%" stopColor="#F1C7D2" />
                    <stop offset="100%" stopColor="#E2A4B4" />
                  </linearGradient>
                </defs>
                <path
                  d="M0,32 L216,262 Q200,280 184,262 L0,32 L400,32 L216,262 Z"
                  fill="rgba(94, 27, 52, 0.16)"
                />
                <path
                  d="M0,22 Q0,0 22,0 L378,0 Q400,0 400,22 L400,28 L216,254 Q200,274 184,254 L0,28 Z"
                  fill="url(#flapGrad)"
                  stroke="#C9A227"
                  strokeWidth="2.5"
                />
                <path
                  d="M16,14 L384,14 L200,244 Z"
                  fill="none"
                  stroke="#C9A227"
                  strokeOpacity="0.45"
                  strokeWidth="1.2"
                />
              </svg>

              {/* Subtle serif heading on top flap */}
              <div className="absolute top-7 sm:top-9 inset-x-6 text-center">
                <p className="text-[10px] sm:text-xs uppercase tracking-[0.28em] text-maroon/80 font-semibold">
                  Cordially Invited
                </p>
                <p className="mt-1 font-serif text-lg sm:text-xl text-emerald font-semibold">
                  {coupleTitle}
                </p>
              </div>
            </div>

            {/* Inner face of top flap (deep plum-rose lining visible after passing 90deg) */}
            <div
              className="absolute inset-0"
              style={{
                transform: 'rotateX(180deg)',
                backfaceVisibility: 'hidden',
              }}
            >
              <svg
                viewBox="0 0 400 280"
                preserveAspectRatio="none"
                className="w-full h-full"
                aria-hidden="true"
              >
                <path
                  d="M0,22 Q0,0 22,0 L378,0 Q400,0 400,22 L400,28 L216,254 Q200,274 184,254 L0,28 Z"
                  fill="#5E1B34"
                  stroke="#C9A227"
                  strokeWidth="2"
                />
              </svg>
            </div>
          </div>

          {/* 5. 3D Embossed Gold Wax Seal (stamps in on load, dissolves on tap) */}
          <div
            className={`absolute left-1/2 top-[46%] z-50 ${
              isOpened ? 'env-seal-opening pointer-events-none' : 'env-seal-enter'
            }`}
            style={{
              willChange: 'transform, opacity',
            }}
          >
            {!isOpened && (
              <span
                className="absolute -inset-2.5 rounded-full border border-gold/65 animate-ping"
                style={{ animationDuration: '2.6s' }}
                aria-hidden="true"
              />
            )}

            <div className="relative w-22 h-22 sm:w-24 sm:h-24 flex items-center justify-center transition-transform duration-300 hover:scale-105 active:scale-95">
              <svg
                viewBox="0 0 120 120"
                className="w-full h-full"
                aria-hidden="true"
              >
                <defs>
                  <radialGradient id="waxGold" cx="35%" cy="30%" r="70%">
                    <stop offset="0%" stopColor="#F8E28C" />
                    <stop offset="45%" stopColor="#D4AF37" />
                    <stop offset="85%" stopColor="#A98217" />
                    <stop offset="100%" stopColor="#7C5C0A" />
                  </radialGradient>
                </defs>
                <circle cx="60" cy="64" r="54" fill="rgba(0,0,0,0.22)" />
                <path
                  d="M60 5 C70 5, 76 9, 85 11 C95 13, 102 22, 107 31 C112 40, 115 49, 114 60 C113 71, 112 80, 106 89 C100 98, 92 104, 83 109 C74 114, 68 115, 58 115 C48 115, 39 112, 30 106 C21 100, 14 94, 10 84 C6 74, 5 66, 6 56 C7 46, 9 36, 15 27 C21 18, 29 13, 39 9 C49 5, 52 5, 60 5 Z"
                  fill="url(#waxGold)"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="41"
                  fill="none"
                  stroke="#705107"
                  strokeWidth="2.5"
                  strokeOpacity="0.65"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="37"
                  fill="none"
                  stroke="#FCEB9F"
                  strokeWidth="1.2"
                  strokeOpacity="0.7"
                />
              </svg>
              <span className="absolute font-serif text-base sm:text-lg font-bold tracking-wider text-[#4C3503] drop-shadow-[0_1px_0_rgba(255,244,195,0.65)]">
                {monogram}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
