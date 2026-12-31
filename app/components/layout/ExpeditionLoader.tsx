'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';

interface PawStep {
  id: number;
  topPct: number;
  xOffsetPx: number;
  scale: number;
}

const LOADER_FIREFLIES = [
  { left: '16%', top: '26%', size: 4, delay: '0s', duration: '4.8s' },
  { left: '28%', top: '68%', size: 3, delay: '1.1s', duration: '5.4s' },
  { left: '38%', top: '22%', size: 5, delay: '0.5s', duration: '4.4s' },
  { left: '66%', top: '24%', size: 4, delay: '1.4s', duration: '5.2s' },
  { left: '76%', top: '64%', size: 5, delay: '0.8s', duration: '4.6s' },
  { left: '84%', top: '34%', size: 3, delay: '1.9s', duration: '5.6s' },
  { left: '22%', top: '46%', size: 3, delay: '2.2s', duration: '5.0s' },
  { left: '74%', top: '48%', size: 4, delay: '0.3s', duration: '4.9s' },
];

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
  const catScale = 0.65 + progress * 0.58;
  const catTopPct = 28 + progress * 34;
  const waddleDeg = step % 2 === 0 ? -4 : 4;

  return (
    <div
      className={`fixed inset-0 z-[100] bg-[#06150d] flex flex-col items-center justify-center px-6 overflow-hidden transition-opacity duration-400 ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      aria-busy="true"
      aria-label="Memuat halaman"
    >
      {/* Layered Twilight Jungle Gradient */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `
            radial-gradient(ellipse 70% 55% at 50% 42%, rgba(22, 82, 48, 0.42) 0%, rgba(8, 28, 18, 0.85) 58%, #040e09 100%),
            radial-gradient(circle at 50% 44%, rgba(245, 179, 36, 0.14) 0%, transparent 52%)
          `,
        }}
      />

      {/* Subtle Topographic Map Contour Rings */}
      <svg
        aria-hidden="true"
        viewBox="0 0 800 600"
        className="absolute inset-0 w-full h-full object-cover opacity-[0.07] pointer-events-none text-[#f5b324]"
        fill="none"
        stroke="currentColor"
      >
        <ellipse cx="400" cy="300" rx="140" ry="110" strokeWidth="1" strokeDasharray="6 6" />
        <ellipse cx="400" cy="300" rx="230" ry="175" strokeWidth="1" />
        <ellipse cx="400" cy="300" rx="340" ry="255" strokeWidth="0.9" strokeDasharray="10 8" />
        <ellipse cx="400" cy="300" rx="460" ry="340" strokeWidth="0.8" />
      </svg>

      {/* Distant Mountain & Jungle Canopy Silhouette at Bottom */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 220"
        preserveAspectRatio="none"
        className="absolute bottom-0 inset-x-0 w-full h-28 sm:h-40 pointer-events-none text-[#030b07]/90"
        fill="currentColor"
      >
        <path d="M0,160 L120,115 L230,145 L380,82 L520,138 L660,96 L810,142 L960,78 L1110,130 L1260,92 L1440,148 L1440,220 L0,220 Z" opacity="0.55" />
        <path d="M0,190 Q180,135 360,178 T720,168 T1080,180 T1440,158 L1440,220 L0,220 Z" />
      </svg>

      {/* Soft Floating Golden Fireflies */}
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
        {LOADER_FIREFLIES.map((f, idx) => (
          <span
            key={idx}
            className="absolute rounded-full bg-[#fde047] animate-pulse"
            style={{
              left: f.left,
              top: f.top,
              width: f.size,
              height: f.size,
              opacity: 0.45,
              boxShadow: '0 0 10px 2px rgba(253, 224, 71, 0.55)',
              animationDelay: f.delay,
              animationDuration: f.duration,
            }}
          />
        ))}
      </div>

      {/* Center Expedition Cardless Stage */}
      <div className="relative z-10 flex flex-col items-center">
        {/* Forward Perspective Trail */}
        <div className="relative w-64 h-56 flex items-center justify-center">
          {/* Outer Compass Halo */}
          <div className="absolute w-48 h-48 rounded-full border border-[#d49b28]/15 pointer-events-none" />
          <div className="absolute w-36 h-36 rounded-full border border-[#fde047]/10 pointer-events-none" />

          {/* Perspective path lines */}
          <div
            className="absolute inset-x-0 top-6 bottom-2 mx-auto w-48 pointer-events-none opacity-45"
            style={{
              background:
                'linear-gradient(180deg, transparent 0%, rgba(212,155,40,0.36) 55%, rgba(212,155,40,0.06) 100%)',
              clipPath: 'polygon(42% 0%, 58% 0%, 90% 100%, 10% 100%)',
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
                <PawPrintSvg className="w-4 h-4 drop-shadow-[0_0_8px_rgba(245,179,36,0.85)]" />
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
                width={76}
                height={76}
                unoptimized
                priority
                className="object-contain drop-shadow-[0_12px_24px_rgba(0,0,0,0.8)]"
              />
            </div>
          </div>
        </div>

        {/* Golden Progress Bar */}
        <div className="mt-1 w-48 h-1.5 rounded-full bg-white/10 border border-[#d49b28]/20 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#b45309] via-[#fde047] to-[#f5b324] transition-all duration-200 shadow-[0_0_12px_rgba(253,224,71,0.65)]"
            style={{ width: `${Math.round(20 + progress * 80)}%` }}
          />
        </div>

        <p className="mt-4 font-adventure text-xs sm:text-sm tracking-[0.32em] text-[#fef3c7] font-bold drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
          MEMULAI PETUALANGAN...
        </p>
        <p className="mt-1.5 text-[10px] sm:text-[11px] tracking-[0.26em] text-[#d49b28]/90 uppercase">
          ISFEST 2027 · The Nine Trails Adventure
        </p>
      </div>
    </div>
  );
}
