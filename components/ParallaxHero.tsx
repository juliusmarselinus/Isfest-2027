'use client';

import React, { useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { CompassIcon } from './AdventureSvg';
import { ChevronDown } from 'lucide-react';
import WaterfallEffect from './WaterfallEffect';
import WaterfallAudio from './WaterfallAudio';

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
  const layer1Ref = useRef<HTMLDivElement>(null);
  const layer2Ref = useRef<HTMLDivElement>(null);
  const layer3Ref = useRef<HTMLDivElement>(null);
  const mistRef = useRef<HTMLDivElement>(null);
  const layer4Ref = useRef<HTMLDivElement>(null);
  const layer5Ref = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const midCopyRef = useRef<HTMLDivElement>(null);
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
      const easeP = p * p * (3 - 2 * p);

      // Multi-depth zoom scales across the 5 layers (gentler, zoomed-out feel)
      if (layer1Ref.current) {
        const s = 1.0 + easeP * 0.06;
        layer1Ref.current.style.transform = `translate3d(-50%, -50%, 0) scale(${s})`;
      }

      if (layer2Ref.current) {
        const s = 1.0 + easeP * 0.22;
        layer2Ref.current.style.transform = `translate3d(-50%, -50%, 0) scale(${s})`;
      }

      if (layer3Ref.current) {
        const s = 1.0 + easeP * 0.22;
        layer3Ref.current.style.transform = `translate3d(-50%, calc(-50% + ${easeP * 10}px), 0) scale(${s})`;
      }

      // Drifting Mist: scales slightly faster than waterfall, then fades out before dark curtain
      if (mistRef.current) {
        const s = 1.0 + easeP * 0.28;
        const mistFade = p < 0.42 ? 1 : Math.max(0, 1 - (p - 0.42) / 0.2);
        mistRef.current.style.transform = `translate3d(-50%, calc(-50% + ${easeP * 10}px), 0) scale(${s})`;
        mistRef.current.style.opacity = String(mistFade);
      }

      if (layer5Ref.current) {
        const s = 1.0 + easeP * 0.34;
        layer5Ref.current.style.transform = `translate3d(-50%, -50%, 0) scale(${s})`;
      }

      if (layer4Ref.current) {
        const s = 1.0 + easeP * 0.4;
        layer4Ref.current.style.transform = `translate3d(-50%, calc(-50% + ${easeP * 14}px), 0) scale(${s})`;
      }

      // 1. Faster Hero Title & CTA fade-out + upward drift so it clears the bright waterfall early
      if (contentRef.current) {
        const textP = Math.min(1, p / 0.28);
        const textEase = textP * textP * (3 - 2 * textP);
        contentRef.current.style.transform = `translate3d(0, ${textEase * -75}px, 0) scale(${1 - textEase * 0.06})`;
        contentRef.current.style.opacity = String(Math.max(0, 1 - textEase * 1.15));
      }

      // 2. Mid-scroll micro-copy: fades in gently after hero text clears, fades out before curtain
      if (midCopyRef.current) {
        const fadeIn = Math.max(0, Math.min(1, (p - 0.24) / 0.16));
        const fadeOut = Math.max(0, Math.min(1, (0.66 - p) / 0.16));
        const alpha = Math.min(fadeIn, fadeOut);
        midCopyRef.current.style.opacity = String(alpha);
        midCopyRef.current.style.transform = `translate3d(0, ${(1 - fadeIn) * 20}px, 0)`;
      }

      // 3. Scroll hint fades out quickly
      if (scrollHintRef.current) {
        scrollHintRef.current.style.opacity = String(Math.max(0, 1 - p * 8));
      }

      // 4. Faster dark jungle curtain transition into #081c12 section below
      if (curtainRef.current) {
        const curtainP = Math.max(0, Math.min(1, (p - 0.52) / 0.36));
        const curtainEase = curtainP * curtainP * (3 - 2 * curtainP);
        curtainRef.current.style.opacity = String(curtainEase);
      }
    };

    const tick = () => {
      const diff = targetP - currentP;
      if (Math.abs(diff) > 0.0004) {
        currentP += diff * 0.095;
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
      style={{ height: '220vh' }}
    >
      {/* Sticky Scrollytelling Viewport */}
      <div
        className="sticky top-0 w-full overflow-hidden bg-[#081c12]"
        style={{ height: '100svh', minHeight: 600 }}
      >
        {/* ── LAYER 1: Sky & Jungle Canopy Background ── */}
        <div
          ref={layer1Ref}
          className="absolute left-1/2 top-1/2 min-w-full min-h-full aspect-[16/10] will-change-transform origin-center pointer-events-none z-0"
          style={{ transform: 'translate3d(-50%, -50%, 0)' }}
        >
          <Image
            src="/assets/adventure/layers/layer-1-bg.jpg"
            alt="ISFEST 2027 Jungle Canopy"
            fill
            priority
            unoptimized
            className="object-fill"
            sizes="100vw"
          />

          {/* Volumetric Jungle Sunbeams (God Rays) filling the misty left clearing */}
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              mixBlendMode: 'screen',
              background: `
                linear-gradient(122deg, transparent 14%, rgba(254, 249, 195, 0.16) 22%, rgba(207, 250, 254, 0.08) 28%, transparent 36%),
                linear-gradient(126deg, transparent 26%, rgba(254, 243, 199, 0.14) 33%, transparent 42%),
                radial-gradient(ellipse 32% 38% at 28% 36%, rgba(254, 249, 195, 0.15) 0%, transparent 72%)
              `,
              filter: 'blur(6px)',
            }}
          />
        </div>

        {/* ── LAYER 2: Waterfall Cliff + Organic Canvas Flow & Ripples ── */}
        <div
          ref={layer2Ref}
          className="absolute left-1/2 top-1/2 min-w-full min-h-full aspect-[16/10] will-change-transform pointer-events-none z-[5]"
          style={{ transform: 'translate3d(-50%, -50%, 0)', transformOrigin: '52% 45%' }}
        >
          <Image
            src="/assets/adventure/layers/layer-2-waterfall.png"
            alt="Waterfall Cliff"
            fill
            priority
            unoptimized
            className="object-fill"
            sizes="100vw"
          />
          <WaterfallEffect />
        </div>

        {/* ── LAYER 3: River Water & Grassy Banks ── */}
        <div
          ref={layer3Ref}
          className="absolute left-1/2 top-1/2 min-w-full min-h-full aspect-[16/10] will-change-transform origin-center pointer-events-none z-[10]"
          style={{ transform: 'translate3d(-50%, -50%, 0)' }}
        >
          <Image
            src="/assets/adventure/layers/layer-3-water.png"
            alt="Jungle River"
            fill
            priority
            unoptimized
            className="object-fill"
            sizes="100vw"
          />
        </div>

        {/* ── DRIFTING MIST (z-12: above waterfall & river, BELOW foreground trees/bushes) ── */}
        <div
          ref={mistRef}
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 min-w-full min-h-full aspect-[16/10] will-change-transform origin-center pointer-events-none z-[12] overflow-hidden"
          style={{ transform: 'translate3d(-50%, -50%, 0)' }}
        >
          {/* Mist Layer 1: Left-to-right slow drift */}
          <div
            className="absolute animate-mist-left"
            style={{
              left: '16%',
              top: '56%',
              width: '72%',
              height: '24%',
              opacity: 0.36,
              filter: 'blur(14px)',
              mixBlendMode: 'screen',
              background:
                'radial-gradient(ellipse 65% 55% at 45% 55%, rgba(236,254,255,0.85) 0%, rgba(207,250,254,0.45) 45%, transparent 78%)',
            }}
          />
          {/* Mist Layer 2: Right-to-left counter drift */}
          <div
            className="absolute animate-mist-right"
            style={{
              left: '22%',
              top: '61%',
              width: '66%',
              height: '22%',
              opacity: 0.3,
              filter: 'blur(16px)',
              mixBlendMode: 'screen',
              background:
                'radial-gradient(ellipse 60% 50% at 55% 50%, rgba(255,255,255,0.8) 0%, rgba(224,242,254,0.4) 50%, transparent 80%)',
            }}
          />
        </div>

        {/* ── LAYER 5: Framing Tree Trunks, Palms & Vines (with gentle idle sway) ── */}
        <div
          ref={layer5Ref}
          className="absolute left-1/2 top-1/2 min-w-full min-h-full aspect-[16/10] will-change-transform origin-center pointer-events-none z-[15]"
          style={{ transform: 'translate3d(-50%, -50%, 0)' }}
        >
          <div className="relative w-full h-full animate-foliage-sway">
            <Image
              src="/assets/adventure/layers/layer-5-trees.png"
              alt="Foreground Jungle Trees"
              fill
              priority
              unoptimized
              className="object-fill"
              sizes="100vw"
            />
          </div>
        </div>

        {/* ── LAYER 4: Foreground Tropical Bushes (frontmost framing) ── */}
        <div
          ref={layer4Ref}
          className="absolute left-1/2 top-1/2 min-w-full min-h-full aspect-[16/10] will-change-transform origin-center pointer-events-none z-[20]"
          style={{ transform: 'translate3d(-50%, -50%, 0)' }}
        >
          <Image
            src="/assets/adventure/layers/layer-4-foreground.png"
            alt="Foreground Bushes"
            fill
            priority
            unoptimized
            className="object-fill"
            sizes="100vw"
          />
        </div>

        {/* Subtle top/bottom vignette for readability & depth */}
        <div
          className="absolute inset-0 pointer-events-none z-[22]"
          style={{
            background:
              'linear-gradient(180deg, rgba(8,28,18,0.22) 0%, rgba(8,28,18,0.04) 38%, rgba(8,28,18,0.14) 72%, rgba(8,28,18,0.72) 100%)',
          }}
        />

        {/* ── AMBIENT: Firefly Light Particles ── */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-[25]">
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

        {/* ── HERO UI & TITLE (z-30: clears quickly on scroll) ── */}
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
              WELCOME TO THE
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
              THE NINE TRAILS ADVENTURE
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

        {/* ── MID-SCROLL MICRO-COPY ── */}
        <div
          ref={midCopyRef}
          className="absolute inset-0 flex items-center justify-center px-6 pointer-events-none z-30"
          style={{ opacity: 0 }}
        >
          <div className="text-center max-w-lg px-6 py-4 rounded-2xl bg-[#081c12]/55 backdrop-blur-md border border-[#d49b28]/40 shadow-2xl">
            <p className="font-adventure text-[11px] tracking-[0.35em] text-[#f5b324] font-bold mb-1">
              MULAI PERJALANANMU
            </p>
            <p className="text-sm sm:text-base text-[#fef3c7] font-medium">
              Ambil langkah pertamamu. Sembilan jalur menanti — setiap trail membuka peluang baru di ISFEST 2027.
            </p>
          </div>
        </div>

        {/* ── SEAMLESS TRANSITION CURTAIN TO #081c12 ── */}
        <div
          ref={curtainRef}
          className="absolute inset-0 pointer-events-none z-50"
          style={{
            opacity: 0,
            background: 'linear-gradient(180deg, rgba(8,28,18,0.9) 0%, #081c12 82%)',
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
          <span className="font-adventure text-[10px] tracking-[0.25em] font-bold">IKUTI JEJAKNYA</span>
          <ChevronDown className="w-4 h-4" />
        </div>
      </div>

      <WaterfallAudio />
    </section>
  );
}
