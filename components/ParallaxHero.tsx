'use client';

import React, { useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { CompassIcon } from './AdventureSvg';
import { ChevronDown } from 'lucide-react';

interface ParallaxHeroProps {
  onRegisterClick: () => void;
}

const FIREFLIES = [
  { left: '14%', top: '28%', size: 5, duration: '5.5s', delay: '0.2s' },
  { left: '24%', top: '52%', size: 4, duration: '7.1s', delay: '1.4s' },
  { left: '32%', top: '34%', size: 6, duration: '6.2s', delay: '0.7s' },
  { left: '42%', top: '62%', size: 4, duration: '8.0s', delay: '2.1s' },
  { left: '48%', top: '22%', size: 5, duration: '5.8s', delay: '1.1s' },
  { left: '56%', top: '48%', size: 6, duration: '6.9s', delay: '0.4s' },
  { left: '64%', top: '30%', size: 4, duration: '7.4s', delay: '1.8s' },
  { left: '72%', top: '58%', size: 5, duration: '6.0s', delay: '2.5s' },
  { left: '82%', top: '40%', size: 6, duration: '7.7s', delay: '0.9s' },
  { left: '88%', top: '66%', size: 4, duration: '5.3s', delay: '1.6s' },
  { left: '19%', top: '72%', size: 5, duration: '6.6s', delay: '2.8s' },
  { left: '37%', top: '78%', size: 4, duration: '7.2s', delay: '0.5s' },
  { left: '61%', top: '74%', size: 5, duration: '5.9s', delay: '1.9s' },
  { left: '77%', top: '24%', size: 4, duration: '6.8s', delay: '3.1s' },
];

export default function ParallaxHero({ onRegisterClick }: ParallaxHeroProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const baseSceneRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const leafLeftRef = useRef<HTMLDivElement>(null);
  const leafRightRef = useRef<HTMLDivElement>(null);
  const curtainRef = useRef<HTMLDivElement>(null);
  const scrollHintRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let rafId = 0;
    let currentP = 0;
    let targetP = 0;

    const computeTarget = () => {
      const container = containerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const totalScrollable = container.offsetHeight - window.innerHeight;
      if (totalScrollable <= 0) return;
      targetP = Math.max(0, Math.min(1, -rect.top / totalScrollable));
    };

    const applyTransforms = (p: number) => {
      // Smooth cubic ease
      const easeP = p * p * (3 - 2 * p);

      // 1. Base HD Waterfall Scene: smooth cinematic zoom-in toward waterfall
      if (baseSceneRef.current) {
        const scale = 1.0 + easeP * 0.28; // 1.0 -> 1.28
        const ty = easeP * 14;
        baseSceneRef.current.style.transform = `scale(${scale}) translate3d(0, ${ty}px, 0)`;
      }

      // 2. Hero Title & Mascot: gently floats up & fades out cleanly
      if (contentRef.current) {
        const textP = Math.min(1, p / 0.48);
        const textEase = textP * textP * (3 - 2 * textP);
        contentRef.current.style.transform = `translate3d(0, ${textEase * -55}px, 0) scale(${1 - textEase * 0.05})`;
        contentRef.current.style.opacity = String(Math.max(0, 1 - textEase * 1.15));
      }

      // 4. Foreground Wipe Leaves: smoothly pull inward & scale up in second half of scroll
      const wipeP = Math.max(0, Math.min(1, (p - 0.35) / 0.58));
      const wipeEase = wipeP * wipeP * (3 - 2 * wipeP);

      if (leafLeftRef.current) {
        const tx = wipeEase * 28;
        const s = 1 + wipeEase * 1.05;
        leafLeftRef.current.style.transform = `translate3d(${tx}%, ${wipeEase * -6}%, 0) scale(${s})`;
      }
      if (leafRightRef.current) {
        const tx = -wipeEase * 28;
        const s = 1 + wipeEase * 1.05;
        leafRightRef.current.style.transform = `translate3d(${tx}%, ${wipeEase * -6}%, 0) scale(${s})`;
      }

      // 5. Scroll hint fades out quickly
      if (scrollHintRef.current) {
        scrollHintRef.current.style.opacity = String(Math.max(0, 1 - p * 7));
      }

      // 6. Dark jungle curtain smoothly bridges into #081c12 section below
      if (curtainRef.current) {
        const curtainP = Math.max(0, Math.min(1, (p - 0.62) / 0.35));
        const curtainEase = curtainP * curtainP * (3 - 2 * curtainP);
        curtainRef.current.style.opacity = String(curtainEase);
      }
    };

    const tick = () => {
      // Exponential lerp damping -> fluid & cinematic, never stiff
      const diff = targetP - currentP;
      if (Math.abs(diff) > 0.0004) {
        currentP += diff * 0.085;
        applyTransforms(currentP);
        rafId = requestAnimationFrame(tick);
      } else if (currentP !== targetP) {
        currentP = targetP;
        applyTransforms(currentP);
        rafId = 0;
      } else {
        rafId = 0;
      }
    };

    const onScroll = () => {
      computeTarget();
      if (!rafId) {
        rafId = requestAnimationFrame(tick);
      }
    };

    computeTarget();
    currentP = targetP;
    applyTransforms(currentP);

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section
      ref={containerRef}
      className="relative w-full"
      style={{ height: '210vh' }}
    >
      {/* Sticky Scrollytelling Viewport */}
      <div
        className="sticky top-0 w-full overflow-hidden bg-[#081c12]"
        style={{ height: '100svh', minHeight: 600 }}
      >
        {/* ── BASE LAYER: Full HD Waterfall Illustration (2048x1536, tajam penuh tanpa blur tepi) ── */}
        <div
          ref={baseSceneRef}
          className="absolute inset-0 will-change-transform origin-center pointer-events-none"
        >
          <Image
            src="/assets/adventure/jungle-waterfall-v3.jpg"
            alt="ISFEST 2027 Jungle Waterfall"
            fill
            priority
            quality={95}
            className="object-cover object-[50%_42%]"
            sizes="100vw"
          />
          {/* Subtle top/bottom vignette for readability & depth */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(8,28,18,0.16) 0%, rgba(8,28,18,0.0) 35%, rgba(8,28,18,0.08) 72%, rgba(8,28,18,0.65) 100%)',
            }}
          />
        </div>

        {/* ── AMBIENT: Firefly Light Particles ── */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-10">
          {FIREFLIES.map((ff, idx) => (
            <span
              key={idx}
              className="absolute rounded-full animate-firefly"
              style={
                {
                  left: ff.left,
                  top: ff.top,
                  width: `${ff.size}px`,
                  height: `${ff.size}px`,
                  background: 'radial-gradient(circle, #fef9c3 0%, #fde047 55%, transparent 100%)',
                  boxShadow: '0 0 10px 2px rgba(253, 224, 71, 0.55)',
                  '--ff-duration': ff.duration,
                  '--ff-delay': ff.delay,
                } as React.CSSProperties
              }
            />
          ))}
        </div>

        {/* ── HERO UI & TITLE (z-30: always clear in front of framing, never blocked by leaves) ── */}
        <div
          ref={contentRef}
          className="absolute inset-0 flex flex-col items-center justify-start pt-24 sm:pt-28 px-4 will-change-transform z-30"
        >
          <div className="flex flex-col items-center text-center max-w-2xl">
            <div className="mb-1.5 drop-shadow-[0_10px_24px_rgba(8,28,18,0.55)]">
              <Image
                src="/assets/adventure/cat-mascot.png"
                alt="Kiko the Explorer Cat"
                width={88}
                height={88}
                className="object-contain"
                priority
              />
            </div>

            <p
              className="font-adventure text-xs sm:text-sm tracking-[0.42em] text-[#fef3c7] font-bold mb-1"
              style={{ textShadow: '0 2px 12px rgba(8,28,18,0.85)' }}
            >
              WELCOME TO
            </p>
            <h1
              className="font-adventure font-black text-4xl sm:text-6xl md:text-7xl leading-none mb-2.5"
              style={{
                background: 'linear-gradient(180deg, #fffbeb 0%, #f5b324 55%, #b45309 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                filter: 'drop-shadow(0 4px 16px rgba(8, 28, 18, 0.85))',
              }}
            >
              ISFEST 2027
            </h1>
            <p className="font-adventure text-[11px] sm:text-xs tracking-[0.28em] text-[#fef3c7] font-semibold mb-5 px-4 py-1 rounded-full bg-[#081c12]/55 backdrop-blur-md border border-[#d49b28]/40 shadow-md">
              THE GREAT DIGITAL EXPEDITION • HIMSI UMN
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                onClick={onRegisterClick}
                className="inline-flex items-center gap-2 px-7 py-2.5 rounded-full font-adventure font-black text-xs sm:text-sm text-[#081c12] bg-[#f5b324] hover:bg-[#fcd34d] transition-all shadow-[0_6px_24px_rgba(8,28,18,0.55)] hover:scale-105 cursor-pointer border border-[#fef08a]"
              >
                <CompassIcon className="w-4 h-4" />
                DAFTAR SEKARANG
              </button>
              <Link
                href="/lomba"
                className="inline-flex items-center gap-2 px-7 py-2.5 rounded-full font-adventure font-bold text-xs sm:text-sm text-[#fef3c7] bg-[#081c12]/70 hover:bg-[#081c12]/90 backdrop-blur-md border border-[#d49b28]/70 hover:border-[#f5b324] transition-all shadow-lg"
              >
                LIHAT LOMBA
              </Link>
            </div>
          </div>
        </div>

        {/* ── FOREGROUND WIPE BUSHES (HD & defringed, pull inward on scroll) ── */}
        <div
          ref={leafLeftRef}
          className="absolute -bottom-3 -left-3 w-[34%] sm:w-[25%] h-[28%] sm:h-[32%] will-change-transform origin-bottom-left pointer-events-none z-40"
        >
          <div className="relative w-full h-full animate-leaf-sway">
            <Image
              src="/assets/adventure/layers/layer-5-left.png"
              alt="Rumpun Daun Kiri"
              fill
              priority
              className="object-contain object-bottom-left"
              sizes="30vw"
            />
          </div>
        </div>
        <div
          ref={leafRightRef}
          className="absolute -bottom-3 -right-3 w-[34%] sm:w-[25%] h-[28%] sm:h-[32%] will-change-transform origin-bottom-right pointer-events-none z-40"
        >
          <div className="relative w-full h-full animate-leaf-sway">
            <Image
              src="/assets/adventure/layers/layer-5-right.png"
              alt="Rumpun Daun Kanan"
              fill
              priority
              className="object-contain object-bottom-right"
              sizes="40vw"
            />
          </div>
        </div>

        {/* ── SEAMLESS TRANSITION CURTAIN TO #081c12 ── */}
        <div
          ref={curtainRef}
          className="absolute inset-0 pointer-events-none z-50"
          style={{
            opacity: 0,
            background: 'linear-gradient(180deg, rgba(8,28,18,0.88) 0%, #081c12 85%)',
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-16 pointer-events-none z-40"
          style={{
            background: 'linear-gradient(180deg, rgba(8,28,18,0) 0%, rgba(8,28,18,0.75) 100%)',
          }}
        />

        {/* Scroll Indicator */}
        <div
          ref={scrollHintRef}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-[#fef3c7] drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] animate-bounce pointer-events-none z-50"
        >
          <span className="font-adventure text-[10px] tracking-[0.25em] font-bold">SCROLL UNTUK JELAJAH</span>
          <ChevronDown className="w-4 h-4" />
        </div>
      </div>
    </section>
  );
}
