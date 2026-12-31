'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Navbar from '@/app/components/layout/Navbar';

interface MascotErrorPageProps {
  code: string;
  title: string;
  reason: string;
  hint?: string;
  onRetry?: () => void;
}

/**
 * Full-page adventure error layout inspired by the clean 2026 composition,
 * adapted to the ISFEST 2027 Nine Trails Adventure theme with Kiko.
 */
export default function MascotErrorPage({
  code,
  title,
  reason,
  hint,
  onRetry,
}: MascotErrorPageProps) {
  return (
    <div className="relative min-h-screen w-full bg-[#081c12] text-[#f4ede0] flex flex-col justify-between overflow-hidden">
      {/* Subtle forest & golden mist ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'radial-gradient(ellipse 65% 50% at 50% 42%, rgba(245,179,36,0.10) 0%, rgba(16,60,38,0.28) 45%, transparent 78%)',
        }}
      />

      {/* Top Floating Navbar */}
      <Navbar />

      {/* Center Composition (no heavy card, open layout like 2026) */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-5 pt-28 pb-10">
        {/* Mascot Kiko */}
        <div className="relative mb-3 w-28 h-32 sm:w-32 sm:h-36 flex items-center justify-center">
          <div className="absolute inset-2 rounded-full bg-[#f5b324]/15 blur-xl" />
          <Image
            src="/assets/adventure/cat-mascot.webp"
            alt="Maskot Kiko ISFEST 2027"
            width={128}
            height={144}
            priority
            className="relative z-10 max-h-full w-auto object-contain animate-kiko-float drop-shadow-[0_12px_28px_rgba(0,0,0,0.65)]"
          />
        </div>

        {/* Big Bold Golden Status Code */}
        <h1
          className="font-adventure font-black text-6xl sm:text-7xl md:text-8xl leading-none text-[#f5b324] tracking-wider mb-3"
          style={{ textShadow: '0 6px 28px rgba(245, 179, 36, 0.25)' }}
        >
          {code}
        </h1>

        {/* Adventure Title */}
        <h2 className="font-adventure text-lg sm:text-2xl font-bold uppercase tracking-[0.14em] text-[#f4ede0] mb-3">
          {title}
        </h2>

        {/* Concise Reason */}
        <p className="max-w-md text-sm sm:text-base text-[#c2dec7] leading-relaxed mb-2">
          {reason}
        </p>
        {hint && (
          <p className="max-w-md text-xs text-[#9cb5a4]/80 mb-2">
            {hint}
          </p>
        )}

        {/* Primary CTA */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="rounded-xl bg-[#f5b324] px-7 py-3 text-xs sm:text-sm font-black uppercase tracking-[0.14em] text-[#081c12] hover:bg-[#fde047] transition cursor-pointer shadow-[0_0_28px_rgba(245,179,36,0.35)]"
            >
              Coba Lagi
            </button>
          )}
          <Link
            href="/"
            className={
              onRetry
                ? 'rounded-xl border border-[#d49b28]/50 bg-[#0d281a]/70 px-6 py-3 text-xs sm:text-sm font-bold uppercase tracking-[0.14em] text-[#fef3c7] hover:border-[#fde047] transition'
                : 'rounded-xl bg-[#f5b324] px-7 py-3 text-xs sm:text-sm font-black uppercase tracking-[0.14em] text-[#081c12] hover:bg-[#fde047] transition shadow-[0_0_28px_rgba(245,179,36,0.35)]'
            }
          >
            Kembali ke Beranda
          </Link>
        </div>
      </main>

      {/* Minimal Bottom Footer */}
      <footer className="relative z-10 pb-6 px-4 text-center text-xs text-[#9cb5a4]/80 space-y-1.5">
        <div className="flex items-center justify-center gap-5 text-[#c2dec7]/85">
          <a
            href="https://instagram.com/isfest_umn"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#fde047] transition-colors"
          >
            @isfest_umn
          </a>
          <a
            href="https://tiktok.com/@isfest.umn"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#fde047] transition-colors"
          >
            @isfest.umn
          </a>
        </div>
        <p className="text-[11px] text-[#9cb5a4]/75">© 2027 Information Systems Festival</p>
        <p className="text-[10px] tracking-[0.22em] uppercase text-[#9cb5a4]/55">
          Universitas Multimedia Nusantara
        </p>
      </footer>
    </div>
  );
}
