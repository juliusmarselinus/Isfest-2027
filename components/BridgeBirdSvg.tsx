'use client';

import React, { useEffect, useState } from 'react';

type BirdPhase = 'perched' | 'hopping' | 'flyingAway' | 'returning';

/**
 * Illustrated yellow songbird SVG (matching user's reference) that perches near
 * the wooden bridge, hops playfully, flies away, and returns in a gentle loop.
 */
export default function BridgeBirdSvg() {
  const [phase, setPhase] = useState<BirdPhase>('perched');

  useEffect(() => {
    let timers: ReturnType<typeof setTimeout>[] = [];

    const runCycle = () => {
      setPhase('perched');
      timers.push(setTimeout(() => setPhase('hopping'), 2600));
      timers.push(setTimeout(() => setPhase('perched'), 3800));
      timers.push(setTimeout(() => setPhase('flyingAway'), 6200));
      timers.push(setTimeout(() => setPhase('returning'), 9500));
      timers.push(setTimeout(runCycle, 11400));
    };

    runCycle();
    return () => timers.forEach(clearTimeout);
  }, []);

  const transformStyle: Record<BirdPhase, string> = {
    perched: 'translate3d(0, 0, 0) rotate(0deg) scale(1)',
    hopping: 'translate3d(-6px, -10px, 0) rotate(-6deg) scale(1.03)',
    flyingAway: 'translate3d(170px, -140px, 0) rotate(-18deg) scale(0.75)',
    returning: 'translate3d(-30px, -25px, 0) rotate(8deg) scale(0.92)',
  };

  const opacity = phase === 'flyingAway' ? 0 : 1;
  const wingFlap = phase === 'flyingAway' || phase === 'returning' || phase === 'hopping';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none will-change-transform"
      style={{
        transform: transformStyle[phase],
        opacity,
        transition:
          phase === 'flyingAway'
            ? 'transform 2.4s cubic-bezier(0.32, 0, 0.25, 1), opacity 1.8s ease-in 0.5s'
            : phase === 'returning'
              ? 'transform 1.8s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.8s ease-out'
              : 'transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.4s ease',
      }}
    >
      <svg
        viewBox="0 0 120 120"
        className="w-12 h-12 sm:w-14 sm:h-14 drop-shadow-[0_6px_12px_rgba(0,0,0,0.45)]"
      >
        <defs>
          <linearGradient id="birdBody" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="65%" stopColor="#facc15" />
            <stop offset="100%" stopColor="#ea580c" />
          </linearGradient>
          <linearGradient id="birdBelly" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fb923c" />
            <stop offset="100%" stopColor="#ea580c" />
          </linearGradient>
        </defs>

        {/* Ground shadow when perched */}
        <ellipse
          cx="60"
          cy="108"
          rx="20"
          ry="4"
          fill="rgba(0,0,0,0.28)"
          style={{ opacity: wingFlap ? 0.15 : 0.4, transition: 'opacity 0.3s' }}
        />

        {/* Legs */}
        <line x1="56" y1="86" x2="54" y2="106" stroke="#334155" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="68" y1="86" x2="68" y2="105" stroke="#334155" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M49 107 L56 106 L58 108" stroke="#0f172a" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        <path d="M64 106 L69 105 L73 107" stroke="#0f172a" strokeWidth="2.6" strokeLinecap="round" fill="none" />

        {/* Tail feathers */}
        <path
          d="M34 74 L14 82 L22 86 L15 92 L32 88 L26 95 L42 84 Z"
          fill="#ea580c"
        />

        {/* Crest tufts on top of head */}
        <path
          d="M54 27 C49 20, 44 21, 43 24 C47 24, 50 26, 51 28 Z"
          fill="#facc15"
        />
        <path
          d="M58 25 C53 16, 47 17, 46 21 C51 21, 54 24, 55 27 Z"
          fill="#fde047"
        />

        {/* Main plump body */}
        <path
          d="M34 74 C34 45, 50 24, 72 25 C90 26, 98 44, 96 64 C94 82, 74 92, 52 89 C42 87, 34 81, 34 74 Z"
          fill="url(#birdBody)"
        />

        {/* Orange speckled chest */}
        <path
          d="M78 44 C92 46, 96 60, 91 74 C86 84, 74 87, 68 82 C62 72, 66 50, 78 44 Z"
          fill="url(#birdBelly)"
          opacity="0.92"
        />
        <ellipse cx="77" cy="56" rx="1.6" ry="3" fill="#fde047" opacity="0.85" />
        <ellipse cx="84" cy="62" rx="1.5" ry="2.8" fill="#fde047" opacity="0.85" />
        <ellipse cx="75" cy="68" rx="1.6" ry="3" fill="#fde047" opacity="0.85" />
        <ellipse cx="82" cy="75" rx="1.4" ry="2.6" fill="#fde047" opacity="0.85" />

        {/* Big white eye circle + pupil */}
        <circle cx="64" cy="44" r="11.5" fill="#fef9c3" />
        <circle cx="65" cy="43.5" r="10" fill="#ffffff" />
        <circle cx="67" cy="43" r="4.8" fill="#0f172a" />
        <circle cx="68.8" cy="41.2" r="1.4" fill="#ffffff" />

        {/* Small black beak */}
        <path d="M93 38 L106 34 L95 45 Z" fill="#0f172a" />

        {/* Animated Wing */}
        <g
          style={{
            transformOrigin: '58px 58px',
            transform: wingFlap ? 'rotate(24deg) translateY(-4px)' : 'rotate(0deg)',
            transition: 'transform 0.18s ease-in-out',
          }}
        >
          <path
            d="M58 56 C44 58, 24 68, 16 74 C24 78, 36 77, 46 74 C53 72, 60 67, 62 61 Z"
            fill="#facc15"
            stroke="#eab308"
            strokeWidth="1"
          />
        </g>
      </svg>
    </div>
  );
}
