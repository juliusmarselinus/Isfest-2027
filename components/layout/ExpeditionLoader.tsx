'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';

interface PawStep {
  id: number;
  topPct: number;
  xOffsetPx: number;
  scale: number;
}

function PawPrintSvg({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <ellipse cx="12" cy="15.5" rx="4.2" ry="3.4" />
      <circle cx="6.8" cy="10.4" r="1.7" />
      <circle cx="10.2" cy="7.9" r="1.8" />
      <circle cx="13.8" cy="7.9" r="1.8" />
      <circle cx="17.2" cy="10.4" r="1.7" />
    </svg>
  );
}

const TOTAL_STEPS = 6;

export default function ExpeditionLoader({ fading = false }: { fading?: boolean }) {
  const [walkState, setWalkState] = useState<{ step: number; paws: PawStep[] }>({
    step: 0,
    paws: [],
  });
  const pawIdRef = useRef(1);

  useEffect(() => {
    const interval = setInterval(() => {
      setWalkState((prev) => {
        const next = (prev.step + 1) % TOTAL_STEPS;
        if (next === 0) {
          return { step: 0, paws: [] };
        }

        const prevProgress = prev.step / (TOTAL_STEPS - 1);
        const newPaw: PawStep = {
          id: pawIdRef.current++,
          topPct: 22 + prevProgress * 32,
          xOffsetPx: (next % 2 === 0 ? -1 : 1) * (12 + prevProgress * 10),
          scale: 0.7 + prevProgress * 0.45,
        };

        return {
          step: next,
          // Keep only the latest 3 paw prints behind Kiko
          paws: [...prev.paws, newPaw].slice(-3),
        };
      });
    }, 230);

    return () => clearInterval(interval);
  }, []);

  const { step, paws } = walkState;
  const progress = step / (TOTAL_STEPS - 1);
  const catScale = 0.62 + progress * 0.63; // 0.62 -> 1.25 (zooms forward toward screen)
  const catTopPct = 28 + progress * 34; // moves forward/downward in perspective
  const waddleDeg = step % 2 === 0 ? -5 : 5;

  return (
    <div
      className={`fixed inset-0 z-[100] bg-[#081c12] flex flex-col items-center justify-center px-6 transition-opacity duration-500 ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Subtle jungle glow */}
      <div
        className="absolute w-80 h-80 rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(245,179,36,0.14) 0%, transparent 70%)',
        }}
      />

      {/* Forward Perspective Trail */}
      <div className="relative w-64 h-56 flex items-center justify-center">
        {/* Perspective path lines */}
        <div
          className="absolute inset-x-0 top-6 bottom-2 mx-auto w-44 pointer-events-none opacity-25"
          style={{
            background:
              'linear-gradient(180deg, transparent 0%, rgba(212,155,40,0.28) 55%, rgba(212,155,40,0.08) 100%)',
            clipPath: 'polygon(42% 0%, 58% 0%, 88% 100%, 12% 100%)',
          }}
        />

        {/* Trailing 3 Paw Prints behind Kiko */}
        {paws.map((paw, idx) => {
          const ageFromNewest = paws.length - 1 - idx;
          const opacity = ageFromNewest === 0 ? 0.95 : ageFromNewest === 1 ? 0.55 : 0.22;

          return (
            <div
              key={paw.id}
              className="absolute left-1/2 z-10 text-[#f5b324] transition-all duration-200 pointer-events-none"
              style={{
                top: `${paw.topPct}%`,
                transform: `translate(-50%, -50%) translateX(${paw.xOffsetPx}px) scale(${paw.scale})`,
                opacity,
              }}
            >
              <PawPrintSvg className="w-4 h-4 drop-shadow-[0_0_6px_rgba(245,179,36,0.75)]" />
            </div>
          );
        })}

        {/* Kiko Walking Forward Toward Camera */}
        <div
          className="absolute left-1/2 z-20 transition-all duration-200 ease-out pointer-events-none"
          style={{
            top: `${catTopPct}%`,
            transform: `translate(-50%, -50%) scale(${catScale}) rotate(${waddleDeg}deg)`,
          }}
        >
          <div className="animate-cat-hop">
            <Image
              src="/assets/adventure/cat-mascot.webp"
              alt="Kiko berjalan maju"
              width={72}
              height={72}
              unoptimized
              priority
              className="object-contain drop-shadow-[0_10px_22px_rgba(0,0,0,0.75)]"
            />
          </div>
        </div>
      </div>

      <p className="mt-4 font-adventure text-xs sm:text-sm tracking-[0.32em] text-[#fef3c7] font-bold">
        MEMULAI PETUALANGAN...
      </p>
      <p className="mt-1 text-[11px] tracking-widest text-[#d49b28]/80">
        ISFEST 2027
      </p>
    </div>
  );
}
