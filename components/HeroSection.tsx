'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from 'framer-motion';

interface HeroSectionProps {
  onRegisterClick: () => void;
  onExploreRouteClick?: () => void;
}

export default function HeroSection({ onRegisterClick }: HeroSectionProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // Subtle mouse parallax for background depth
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 60, damping: 25 });
  const smoothY = useSpring(mouseY, { stiffness: 60, damping: 25 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const bgX = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);
  const bgY = useTransform(smoothY, [-0.5, 0.5], [-6, 6]);

  return (
    <section
      ref={containerRef}
      id="beranda"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full min-h-screen flex flex-col items-center justify-center overflow-hidden select-none pt-20 pb-12 px-4"
      aria-label="Hero Section"
    >
      {/* Background Artwork (Jungle Landscape) */}
      <motion.div
        style={{ x: bgX, y: bgY }}
        className="pointer-events-none absolute inset-0 z-0 scale-105"
      >
        <Image
          src="/assets/adventure/jungle-waterfall-v2.jpg"
          alt="ISFEST 2027 Jungle Waterfall Background"
          fill
          priority
          className="object-cover object-center brightness-[0.88] contrast-[1.05]"
        />

        {/* Atmospheric vignette for readability */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(8,28,18,0.55) 0%, rgba(8,28,18,0.12) 35%, rgba(8,28,18,0.28) 65%, rgba(8,28,18,0.88) 95%, #081c12 100%)',
          }}
        />
      </motion.div>

      {/* Centerpiece: Mascot + Welcome Title */}
      <div className="relative z-20 flex flex-col items-center justify-center text-center max-w-4xl mx-auto mt-6">
        {/* Floating Mascot */}
        <motion.div
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          className="relative w-48 h-60 sm:w-56 sm:h-72 md:w-64 md:h-80 mb-2 drop-shadow-[0_20px_35px_rgba(0,0,0,0.85)]"
        >
          {/* Soft golden-emerald glow behind mascot */}
          <div
            className="absolute inset-4 rounded-full blur-2xl opacity-55 pointer-events-none"
            style={{
              background: 'radial-gradient(circle, rgba(253,224,71,0.45) 0%, rgba(22,78,45,0.2) 60%, transparent 100%)',
            }}
          />
          <Image
            src="/assets/adventure/cat-mascot.png"
            alt="Kiko Mascot ISFEST 2027"
            fill
            priority
            className="object-contain relative z-10"
          />
        </motion.div>

        {/* WELCOME TO */}
        <p className="text-lg sm:text-2xl md:text-3xl font-bold tracking-[0.28em] text-[#fff8ea] uppercase drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)] mb-1">
          WELCOME TO
        </p>

        {/* ISFEST 2027 */}
        <h1
          className="font-adventure text-5xl sm:text-7xl md:text-8xl font-black tracking-wider uppercase leading-none drop-shadow-[0_8px_24px_rgba(0,0,0,0.9)]"
          style={{
            background: 'linear-gradient(180deg, #fef08a 0%, #f5b324 52%, #b45309 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          ISFEST 2027
        </h1>

        <p className="mt-3 text-xs sm:text-sm font-semibold tracking-[0.22em] text-[#e2ebd8]/90 uppercase drop-shadow-md">
          The Great Digital Expedition • HIMSI UMN
        </p>
      </div>

      {/* Bottom-right floating mascot helper (inspired by ISFEST 2026) */}
      <button
        type="button"
        onClick={onRegisterClick}
        className="fixed bottom-5 right-5 z-40 hidden sm:flex items-end gap-2 group cursor-pointer"
        aria-label="Mulai Pendaftaran"
      >
        <div className="px-3.5 py-2 rounded-xl bg-[#082014]/90 border border-[#d49b28]/60 text-[#fef08a] text-[11px] font-medium shadow-xl backdrop-blur-md max-w-[190px] text-left group-hover:border-[#fde047] transition-colors">
          Halo! Klik aku untuk memulai ekspedisi di sini!
        </div>
        <div className="relative w-12 h-14 shrink-0 group-hover:scale-110 transition-transform drop-shadow-lg">
          <Image
            src="/assets/adventure/cat-mascot.png"
            alt="Helper Mascot"
            fill
            className="object-contain"
          />
        </div>
      </button>
    </section>
  );
}
