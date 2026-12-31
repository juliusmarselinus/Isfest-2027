'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { CompassIcon } from '../shared/AdventureSvg';
import { ChevronDown } from 'lucide-react';
import WaterfallEffect from './WaterfallEffect';
import WaterfallAudio from './WaterfallAudio';
import TropicalLeafSvg from './TropicalLeafSvg';
import HomeLombaCards from './HomeLombaCards';
import RiverFlowEffect from './RiverFlowEffect';
import WaterDrips from './WaterDrips';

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
  const heroBgRef = useRef<HTMLDivElement>(null);
  const heroSceneRef = useRef<HTMLDivElement>(null);
  const campSceneRef = useRef<HTMLDivElement>(null);
  const layer1Ref = useRef<HTMLDivElement>(null);
  const layer2Ref = useRef<HTMLDivElement>(null);
  const layer3Ref = useRef<HTMLDivElement>(null);
  const mistRef = useRef<HTMLDivElement>(null);
  const layer4Ref = useRef<HTMLDivElement>(null);
  const layer5Ref = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const leaf1Ref = useRef<HTMLDivElement>(null);
  const leaf2Ref = useRef<HTMLDivElement>(null);
  const leaf3Ref = useRef<HTMLDivElement>(null);
  const leaf4Ref = useRef<HTMLDivElement>(null);
  const leaf5Ref = useRef<HTMLDivElement>(null);
  const leaf6Ref = useRef<HTMLDivElement>(null);
  const curtainRef = useRef<HTMLDivElement>(null);
  const scrollHintRef = useRef<HTMLDivElement>(null);
  const [inWaterfall, setInWaterfall] = useState(true);
  const inWaterfallRef = useRef(true);

  useEffect(() => {
    let rafId = 0;
    let currentP = 0;
    let targetP = 0;
    let totalScrollable = 0;

    const updateMetrics = () => {
      const container = containerRef.current;
      if (!container) return;
      totalScrollable = Math.max(0, container.offsetHeight - window.innerHeight);
    };

    const computeTarget = () => {
      const container = containerRef.current;
      if (!container || totalScrollable <= 0) return;
      const rect = container.getBoundingClientRect();
      targetP = Math.max(0, Math.min(1, -rect.top / totalScrollable));
    };

    const applyTransforms = (p: number) => {
      const easeP = p * p * (3 - 2 * p);
      // Swap scenes strictly while leaves + curtain are 100% closed (0.48 -> 0.56)
      const swapT = Math.max(0, Math.min(1, (p - 0.49) / 0.06));
      const swapEase = swapT * swapT * (3 - 2 * swapT);
      const heroVisible = swapEase < 0.999;

      // Only update hero layers while hero is visible
      if (heroVisible) {
        // Multi-depth zoom scales across the 5 layers
        if (layer1Ref.current) {
          const s = 1.0 + easeP * 0.14;
          layer1Ref.current.style.transform = `translate3d(-50%, -50%, 0) scale(${s})`;
        }

        if (layer2Ref.current) {
          const s = 1.0 + easeP * 0.34;
          layer2Ref.current.style.transform = `translate3d(-50%, -50%, 0) scale(${s})`;
        }

        if (layer3Ref.current) {
          const s = 1.0 + easeP * 0.34;
          layer3Ref.current.style.transform = `translate3d(-50%, calc(-50% + ${easeP * 12}px), 0) scale(${s})`;
        }

        // Drifting Mist: fades out gently as leaves close in
        if (mistRef.current) {
          const s = 1.0 + easeP * 0.38;
          const mistFade = p < 0.48 ? 1 : Math.max(0, 1 - (p - 0.48) / 0.25);
          mistRef.current.style.transform = `translate3d(-50%, calc(-50% + ${easeP * 10}px), 0) scale(${s})`;
          mistRef.current.style.opacity = String(mistFade);
        }

        if (layer5Ref.current) {
          const s = 1.0 + easeP * 0.45;
          layer5Ref.current.style.transform = `translate3d(-50%, -50%, 0) scale(${s})`;
        }

        // Layer 4 foreground leaves: zoom in strongly right as "MULAI PERJALANANMU" clears
        if (layer4Ref.current) {
          const wipeP = Math.max(0, Math.min(1, (p - 0.46) / 0.42));
          const wipeEase = wipeP * wipeP * (3 - 2 * wipeP);
          const s = 1.0 + easeP * 0.42 + wipeEase * 1.15;
          layer4Ref.current.style.transform = `translate3d(-50%, calc(-50% + ${easeP * 14 - wipeEase * 18}px), 0) scale(${s})`;
        }

        // 1. Hero Title & CTA fade-out + upward drift (stays reachable up to p=0.36 so scroll-up brings Welcome back fast)
        if (contentRef.current) {
          const textP = Math.min(1, p / 0.36);
          const textEase = textP * textP * (3 - 2 * textP);
          contentRef.current.style.transform = `translate3d(0, ${textEase * -75}px, 0) scale(${1 - textEase * 0.06})`;
          contentRef.current.style.opacity = String(Math.max(0, 1 - textEase * 1.15));
        }

        // 2. Scroll hint fades out quickly
        if (scrollHintRef.current) {
          scrollHintRef.current.style.opacity = String(Math.max(0, 1 - p * 8));
        }
      }

      // 4. Smooth 6-Leaf Tropical Wipe: closes 0.30->0.46, holds 100% closed 0.46->0.60, opens 0.60->0.78
      let leafAmount = 0;
      if (p < 0.46) {
        const t = Math.max(0, Math.min(1, (p - 0.30) / 0.16));
        leafAmount = t * t * (3 - 2 * t);
      } else if (p <= 0.60) {
        leafAmount = 1;
      } else if (p < 0.78) {
        const t = Math.max(0, Math.min(1, (p - 0.60) / 0.18));
        leafAmount = 1 - t * t * (3 - 2 * t);
      } else {
        leafAmount = 0;
      }

      const isWf = p < 0.48;
      if (isWf !== inWaterfallRef.current) {
        inWaterfallRef.current = isWf;
        setInWaterfall(isWf);
      }

      if (heroSceneRef.current) {
        heroSceneRef.current.style.opacity = String(1 - swapEase);
        heroSceneRef.current.style.visibility = heroVisible ? 'visible' : 'hidden';
        heroSceneRef.current.style.pointerEvents = p < 0.40 ? 'auto' : 'none';
      }
      if (heroBgRef.current) {
        heroBgRef.current.style.opacity = String(1 - swapEase);
        heroBgRef.current.style.visibility = heroVisible ? 'visible' : 'hidden';
      }
      if (campSceneRef.current) {
        const campVisible = swapEase > 0.001;
        campSceneRef.current.style.opacity = String(swapEase);
        campSceneRef.current.style.visibility = campVisible ? 'visible' : 'hidden';
        campSceneRef.current.style.pointerEvents = p >= 0.64 ? 'auto' : 'none';
      }

      const leavesVisible = leafAmount > 0.001;
      const leafAlpha = String(Math.min(1, leafAmount * 2.4));
      const leafVis = leavesVisible ? 'visible' : 'hidden';

      if (!leavesVisible) {
        if (leaf1Ref.current) { leaf1Ref.current.style.opacity = '0'; leaf1Ref.current.style.visibility = 'hidden'; }
        if (leaf2Ref.current) { leaf2Ref.current.style.opacity = '0'; leaf2Ref.current.style.visibility = 'hidden'; }
        if (leaf3Ref.current) { leaf3Ref.current.style.opacity = '0'; leaf3Ref.current.style.visibility = 'hidden'; }
        if (leaf4Ref.current) { leaf4Ref.current.style.opacity = '0'; leaf4Ref.current.style.visibility = 'hidden'; }
        if (leaf5Ref.current) { leaf5Ref.current.style.opacity = '0'; leaf5Ref.current.style.visibility = 'hidden'; }
        if (leaf6Ref.current) { leaf6Ref.current.style.opacity = '0'; leaf6Ref.current.style.visibility = 'hidden'; }
      } else {
        // Leaf 1: Sweeps in from bottom-left to cover left + center
        if (leaf1Ref.current) {
          const x = -65 + leafAmount * 62;
          const y = 50 - leafAmount * 56;
          const r = -22 + leafAmount * 18;
          const s = 0.98 + leafAmount * 0.65;
          leaf1Ref.current.style.visibility = leafVis;
          leaf1Ref.current.style.opacity = leafAlpha;
          leaf1Ref.current.style.transform = `translate3d(${x}%, ${y}%, 0) rotate(${r}deg) scale(${s})`;
        }

        // Leaf 2: Sweeps in from bottom-right to cover right + center (mirrored)
        if (leaf2Ref.current) {
          const x = 65 - leafAmount * 62;
          const y = 50 - leafAmount * 56;
          const r = 24 - leafAmount * 18;
          const s = 0.98 + leafAmount * 0.67;
          leaf2Ref.current.style.visibility = leafVis;
          leaf2Ref.current.style.opacity = leafAlpha;
          leaf2Ref.current.style.transform = `translate3d(${x}%, ${y}%, 0) rotate(${r}deg) scale(${s}) scaleX(-1)`;
        }

        // Leaf 3: Sweeps in from top-left to cover top-left + center
        if (leaf3Ref.current) {
          const x = -65 + leafAmount * 62;
          const y = -48 + leafAmount * 54;
          const r = 115 + leafAmount * 18;
          const s = 0.95 + leafAmount * 0.68;
          leaf3Ref.current.style.visibility = leafVis;
          leaf3Ref.current.style.opacity = leafAlpha;
          leaf3Ref.current.style.transform = `translate3d(${x}%, ${y}%, 0) rotate(${r}deg) scale(${s})`;
        }

        // Leaf 4: Sweeps in from top-right to cover top-right + center (mirrored)
        if (leaf4Ref.current) {
          const x = 65 - leafAmount * 62;
          const y = -48 + leafAmount * 54;
          const r = -118 - leafAmount * 16;
          const s = 0.95 + leafAmount * 0.70;
          leaf4Ref.current.style.visibility = leafVis;
          leaf4Ref.current.style.opacity = leafAlpha;
          leaf4Ref.current.style.transform = `translate3d(${x}%, ${y}%, 0) rotate(${r}deg) scale(${s}) scaleX(-1)`;
        }

        // Leaf 5: Top-center bridge leaf (eliminates any top V-gap)
        if (leaf5Ref.current) {
          const y = -72 + leafAmount * 64;
          const r = 135 - leafAmount * 8;
          const s = 0.95 + leafAmount * 0.68;
          leaf5Ref.current.style.visibility = leafVis;
          leaf5Ref.current.style.opacity = leafAlpha;
          leaf5Ref.current.style.transform = `translate3d(-50%, ${y}%, 0) rotate(${r}deg) scale(${s})`;
        }

        // Leaf 6: Bottom-center bridge leaf (eliminates any bottom center gap)
        if (leaf6Ref.current) {
          const y = 72 - leafAmount * 64;
          const r = -42 + leafAmount * 8;
          const s = 0.95 + leafAmount * 0.68;
          leaf6Ref.current.style.visibility = leafVis;
          leaf6Ref.current.style.opacity = leafAlpha;
          leaf6Ref.current.style.transform = `translate3d(-50%, ${y}%, 0) rotate(${r}deg) scale(${s})`;
        }
      }

      // Full emerald safety backing behind leaves at peak closure (zero bleed-through)
      if (curtainRef.current) {
        const inPeak = Math.max(0, Math.min(1, (p - 0.39) / 0.06));
        const outPeak = Math.max(0, Math.min(1, (0.67 - p) / 0.07));
        const peak = Math.min(inPeak, outPeak);
        const peakEase = peak * peak * (3 - 2 * peak);
        curtainRef.current.style.opacity = String(peakEase);
        curtainRef.current.style.visibility = peakEase > 0.001 ? 'visible' : 'hidden';
      }
    };

    const tick = () => {
      const diff = targetP - currentP;
      if (Math.abs(diff) > 0.0004) {
        // Snappy lerp so fast scrolling stays locked with the leaf wipe
        const lerpFactor = diff < 0 ? 0.22 : 0.18;
        currentP += diff * lerpFactor;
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

    updateMetrics();
    computeTarget();
    currentP = targetP;
    applyTransforms(currentP);

    const onResize = () => {
      updateMetrics();
      computeTarget();
      applyTransforms(currentP);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section
      ref={containerRef}
      className="relative w-full h-[210vh] sm:h-[240vh]"
    >
      {/* Sticky Scrollytelling Viewport */}
      <div
        className="sticky top-0 w-full overflow-hidden bg-[#081c12]"
        style={{ height: '100svh', minHeight: 600 }}
      >
        {/* Solid hero backdrop */}
        <div ref={heroBgRef} className="absolute inset-0 bg-[#081c12]" />

        {/* Old hero layers wrapper */}
        <div ref={heroSceneRef} className="absolute inset-0 will-change-[opacity]">
          {/* ── LAYER 1: Sky & Jungle Canopy Background ── */}
        <div
          ref={layer1Ref}
          className="absolute left-1/2 top-1/2 min-w-full min-h-full aspect-[16/10] will-change-transform origin-center pointer-events-none z-0"
          style={{ transform: 'translate3d(-50%, -50%, 0)' }}
        >
          <Image
            src="/assets/adventure/layers/layer-1-bg.webp"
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
              background: `
                linear-gradient(122deg, transparent 14%, rgba(254, 249, 195, 0.14) 22%, rgba(207, 250, 254, 0.07) 28%, transparent 36%),
                linear-gradient(126deg, transparent 26%, rgba(254, 243, 199, 0.12) 33%, transparent 42%),
                radial-gradient(ellipse 32% 38% at 28% 36%, rgba(254, 249, 195, 0.13) 0%, transparent 72%)
              `,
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
            src="/assets/adventure/layers/layer-2-waterfall.webp"
            alt="Waterfall Cliff"
            fill
            priority
            unoptimized
            className="object-fill"
            sizes="100vw"
          />
          <div className="hidden sm:block">
            <WaterfallEffect />
          </div>
        </div>

        {/* ── LAYER 3: River Water & Grassy Banks ── */}
        <div
          ref={layer3Ref}
          className="absolute left-1/2 top-1/2 min-w-full min-h-full aspect-[16/10] will-change-transform origin-center pointer-events-none z-[10]"
          style={{ transform: 'translate3d(-50%, -50%, 0)' }}
        >
          <Image
            src="/assets/adventure/layers/layer-3-water.webp"
            alt="Jungle River"
            fill
            priority
            unoptimized
            className="object-fill"
            sizes="100vw"
          />
        </div>

        {/* ── DRIFTING MIST (desktop only for mobile performance) ── */}
        <div
          ref={mistRef}
          aria-hidden="true"
          className="hidden sm:block absolute left-1/2 top-1/2 min-w-full min-h-full aspect-[16/10] will-change-transform origin-center pointer-events-none z-[12] overflow-hidden"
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
              opacity: 0.34,
              background:
                'radial-gradient(ellipse 65% 55% at 45% 55%, rgba(236,254,255,0.75) 0%, rgba(207,250,254,0.35) 45%, transparent 78%)',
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
              opacity: 0.28,
              background:
                'radial-gradient(ellipse 60% 50% at 55% 50%, rgba(255,255,255,0.7) 0%, rgba(224,242,254,0.32) 50%, transparent 80%)',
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
              src="/assets/adventure/layers/layer-5-trees.webp"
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
            src="/assets/adventure/layers/layer-4-foreground.webp"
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

        {/* ── AMBIENT: Firefly Light Particles (desktop only to keep mobile lightweight) ── */}
        <div className="hidden sm:block absolute inset-0 pointer-events-none overflow-hidden z-[25]">
          {FIREFLIES.map((ff, idx) => (
            <span
              key={idx}
              className="absolute rounded-full animate-firefly"
              style={
                {
                  left: ff.left,
                  top: ff.top,
                  width: `${ff.size * 2}px`,
                  height: `${ff.size * 2}px`,
                  background: 'radial-gradient(circle, #fef9c3 0%, rgba(253, 224, 71, 0.7) 45%, transparent 100%)',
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
                src="/assets/adventure/cat-mascot.webp"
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

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pointer-events-auto">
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

        {/* Close heroSceneRef before Stage 2 + leaf wipe */}
        </div>

        {/* ── STAGE 2 (MOBILE + DESKTOP): NEW CAMPSITE VALLEY BACKGROUND + CABANG LOMBA CARDS ── */}
        <div
          ref={campSceneRef}
          className="flex absolute inset-0 z-[38] items-center justify-center overflow-hidden will-change-[opacity]"
          style={{ opacity: 0, pointerEvents: 'none' }}
        >
          {/* Painted Campsite Valley Background — static, anchored to bottom so it meets SponsorSection cleanly */}
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: 'url(/assets/adventure/valley-camp-top.webp)',
              backgroundSize: 'cover',
              backgroundPosition: 'bottom center',
            }}
          />
          {/* Animated river flow */}
          <RiverFlowEffect variant="top" />
          {/* Occasional water drips & wide splashes in Lomba valley */}
          <WaterDrips />
          {/* Balanced twilight gradient for card readability + smooth bottom blend to SponsorSection */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(180deg, rgba(8,28,18,0.62) 0%, rgba(8,28,18,0.18) 38%, rgba(8,28,18,0.28) 72%, rgba(8,28,18,0.45) 100%)',
            }}
          />
          {/* Cabang Lomba Cards */}
          <div className="relative z-10 w-full my-0 sm:my-auto">
            <HomeLombaCards />
          </div>
        </div>

        {/* ── LEAF-GAP SAFETY BACKING (only visible during full leaf closure) ── */}
        <div
          ref={curtainRef}
          className="absolute inset-0 pointer-events-none z-[51]"
          style={{
            opacity: 0,
            background: 'radial-gradient(circle at center, #0d2b1d 0%, #071910 100%)',
          }}
        />

        {/* ── 6-LEAF TROPICAL WIPE (mobile + desktop scrollytelling transition, covers everything) ── */}
        <div
          ref={leaf1Ref}
          className="absolute -bottom-[10%] -left-[10%] w-[130vw] sm:w-[76vw] max-w-none sm:max-w-[1080px] pointer-events-none will-change-transform z-[52]"
          style={{ opacity: 0 }}
        >
          <TropicalLeafSvg variant="sunlit" className="w-full h-auto" />
        </div>
        <div
          ref={leaf2Ref}
          className="absolute -bottom-[10%] -right-[10%] w-[130vw] sm:w-[76vw] max-w-none sm:max-w-[1080px] pointer-events-none will-change-transform z-[53]"
          style={{ opacity: 0 }}
        >
          <TropicalLeafSvg variant="mid" className="w-full h-auto" />
        </div>
        <div
          ref={leaf3Ref}
          className="absolute -top-[14%] -left-[10%] w-[130vw] sm:w-[74vw] max-w-none sm:max-w-[1040px] pointer-events-none will-change-transform z-[54]"
          style={{ opacity: 0 }}
        >
          <TropicalLeafSvg variant="deep" className="w-full h-auto" />
        </div>
        <div
          ref={leaf4Ref}
          className="absolute -top-[14%] -right-[10%] w-[130vw] sm:w-[76vw] max-w-none sm:max-w-[1060px] pointer-events-none will-change-transform z-[55]"
          style={{ opacity: 0 }}
        >
          <TropicalLeafSvg variant="sunlit" className="w-full h-auto" />
        </div>
        <div
          ref={leaf5Ref}
          className="absolute -top-[18%] left-1/2 w-[135vw] sm:w-[74vw] max-w-none sm:max-w-[1040px] pointer-events-none will-change-transform z-[56]"
          style={{ opacity: 0 }}
        >
          <TropicalLeafSvg variant="mid" className="w-full h-auto" />
        </div>
        <div
          ref={leaf6Ref}
          className="absolute -bottom-[18%] left-1/2 w-[135vw] sm:w-[74vw] max-w-none sm:max-w-[1040px] pointer-events-none will-change-transform z-[57]"
          style={{ opacity: 0 }}
        >
          <TropicalLeafSvg variant="deep" className="w-full h-auto" />
        </div>

        {/* Scroll Indicator */}
        <div
          ref={scrollHintRef}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-[#fef3c7] drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] animate-bounce pointer-events-none z-40"
        >
          <span className="font-adventure text-[10px] tracking-[0.25em] font-bold">IKUTI JEJAKNYA</span>
          <ChevronDown className="w-4 h-4" />
        </div>
      </div>

      <div className="pointer-events-auto">
        <WaterfallAudio visible={inWaterfall} />
      </div>
    </section>
  );
}
