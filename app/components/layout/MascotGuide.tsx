'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Compass, X } from 'lucide-react';
import { getGuideStepsForPath, type GuideStep } from '@/lib/page-guides';

interface RectBox {
  top: number;
  left: number;
  width: number;
  height: number;
}

const CLIENT_PAGE_TITLES: Record<string, string> = {
  '/daftar': 'Daftar Lomba | ISFEST UMN 2027',
  '/lomba': 'Jenis Lomba | ISFEST UMN 2027',
  '/kas': 'Bayar Kas | ISFEST UMN 2027',
  '/login': 'Masuk | ISFEST UMN 2027',
};

const KIKO_BUBBLE_MESSAGES = [
  'Meow! Klik aku untuk memandu petualanganmu di sini! 🐾',
  'Butuh peta petunjuk halaman ini? Klik Kiko untuk tur! 🗺️',
  'Mari kujelajahi jalur ini bersama. Klik aku ya! 🌴',
  'Tersesat di Nine Trails? Kiko siap memandumu! 🧭',
  'Ingin tahu rahasia halaman ini? Klik aku sekarang! 📜',
  'Chase the Unknown! Klik aku untuk panduan ISFEST 2027! ✨',
];

export default function MascotGuide() {
  const pathname = usePathname() || '/';
  const [isOpen, setIsOpen] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [activeSteps, setActiveSteps] = useState<GuideStep[]>([]);
  const [targetRect, setTargetRect] = useState<RectBox | null>(null);
  const [showBubble, setShowBubble] = useState(true);
  const [bubbleIdx, setBubbleIdx] = useState(0);
  const [isConfused, setIsConfused] = useState(false);
  const [viewport, setViewport] = useState({ w: 1280, h: 720 });
  const cardRef = useRef<HTMLDivElement>(null);
  const [cardHeight, setCardHeight] = useState(250);

  // Close tour automatically, update tab title on client routes & pick a fresh bubble message when route changes
  useEffect(() => {
    setIsOpen(false);
    setStepIdx(0);
    setTargetRect(null);
    setBubbleIdx(Math.floor(Math.random() * KIKO_BUBBLE_MESSAGES.length));
    const customTitle = CLIENT_PAGE_TITLES[pathname];
    if (customTitle) {
      document.title = customTitle;
    }
  }, [pathname]);

  // Rotate Kiko's narrative bubble message periodically while idle
  useEffect(() => {
    if (!showBubble || isOpen || isConfused) return;
    const timer = setInterval(() => {
      setBubbleIdx((prev) => (prev + 1) % KIKO_BUBBLE_MESSAGES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [showBubble, isOpen, isConfused]);

  // Detect rapid clicks on empty areas (confused user) and pulse Kiko for help
  useEffect(() => {
    let clickCount = 0;
    let lastClickTime = 0;
    let resetTimer: ReturnType<typeof setTimeout> | null = null;

    const handleWindowClick = (e: MouseEvent) => {
      if (isOpen) return;
      const target = e.target as HTMLElement | null;
      if (!target) return;

      const isInteractive = target.closest(
        'button, a, input, select, textarea, [role="button"], [data-mascot-guide]'
      );
      if (isInteractive) {
        clickCount = 0;
        return;
      }

      const now = Date.now();
      clickCount = now - lastClickTime < 1500 ? clickCount + 1 : 1;
      lastClickTime = now;

      if (clickCount >= 4) {
        clickCount = 0;
        setIsConfused(true);
        setShowBubble(true);
        if (resetTimer) clearTimeout(resetTimer);
        resetTimer = setTimeout(() => setIsConfused(false), 6000);
      }
    };

    window.addEventListener('click', handleWindowClick);
    return () => {
      window.removeEventListener('click', handleWindowClick);
      if (resetTimer) clearTimeout(resetTimer);
    };
  }, [isOpen]);

  const measureCurrentTarget = useCallback(
    (stepsList: GuideStep[], idx: number) => {
      if (typeof window === 'undefined') return;
      setViewport({ w: window.innerWidth, h: window.innerHeight });

      const current = stepsList[idx];
      if (!current?.selector) {
        setTargetRect(null);
        return;
      }

      const candidates = Array.from(document.querySelectorAll(current.selector));
      const el = candidates.find((node) => {
        const r = node.getBoundingClientRect();
        const style = window.getComputedStyle(node);
        return (
          r.width > 0 &&
          r.height > 0 &&
          style.visibility !== 'hidden' &&
          style.display !== 'none'
        );
      });

      if (!el) {
        setTargetRect(null);
        return;
      }

      const rect = el.getBoundingClientRect();
      const pad = 8;
      setTargetRect({
        top: Math.max(4, rect.top - pad),
        left: Math.max(4, rect.left - pad),
        width: rect.width + pad * 2,
        height: rect.height + pad * 2,
      });
    },
    []
  );

  const openGuide = () => {
    // Re-evaluate steps at click-time so dynamic forms (like /daftar) detect the active step
    const currentSteps = getGuideStepsForPath(pathname);
    // Keep steps whose selector is currently visible OR steps without a selector
    const usable = currentSteps.filter((s) => {
      if (!s.selector) return true;
      const nodes = Array.from(document.querySelectorAll(s.selector));
      return nodes.some((n) => {
        const r = n.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      });
    });

    const stepsToUse = usable.length > 0 ? usable : currentSteps;
    setActiveSteps(stepsToUse);
    setStepIdx(0);
    setIsOpen(true);
    setIsConfused(false);
    setShowBubble(false);

    // Scroll first targeted element into view smoothly if needed
    const first = stepsToUse[0];
    if (first?.selector) {
      const el = document.querySelector(first.selector);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
    setTimeout(() => measureCurrentTarget(stepsToUse, 0), 120);
    setTimeout(() => measureCurrentTarget(stepsToUse, 0), 480);
  };

  useEffect(() => {
    if (!isOpen || activeSteps.length === 0) return;

    const current = activeSteps[stepIdx];
    if (current?.selector) {
      const el = document.querySelector(current.selector);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }

    const t1 = setTimeout(() => measureCurrentTarget(activeSteps, stepIdx), 150);
    const t2 = setTimeout(() => measureCurrentTarget(activeSteps, stepIdx), 480);

    const onUpdate = () => measureCurrentTarget(activeSteps, stepIdx);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };

    window.addEventListener('resize', onUpdate, { passive: true });
    window.addEventListener('scroll', onUpdate, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      window.removeEventListener('resize', onUpdate);
      window.removeEventListener('scroll', onUpdate);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, stepIdx, activeSteps, measureCurrentTarget]);

  const currentStep = activeSteps[stepIdx];

  // Hide floating mascot on all admin pages
  if (pathname.startsWith('/admin')) {
    return null;
  }

  // Measure actual popover card height so it never clips off the bottom/top of the screen
  useEffect(() => {
    if (!isOpen || !cardRef.current) return;
    const h = cardRef.current.offsetHeight;
    if (h > 0) setCardHeight(h);
  }, [isOpen, stepIdx, currentStep]);

  // Compute safe popover position clamped inside viewport
  const cardStyle = useMemo<React.CSSProperties>(() => {
    const cardWidth = Math.min(350, viewport.w - 32);
    const safeH = Math.min(cardHeight, viewport.h - 32);

    if (!targetRect) {
      return {
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: cardWidth,
      };
    }

    const spaceBelow = viewport.h - (targetRect.top + targetRect.height);
    const spaceAbove = targetRect.top;

    let top: number;
    if (spaceBelow >= safeH + 20) {
      top = targetRect.top + targetRect.height + 14;
    } else if (spaceAbove >= safeH + 20) {
      top = targetRect.top - safeH - 14;
    } else {
      // Target spans most of the viewport: place card cleanly near bottom-center, fully visible
      top = Math.max(16, viewport.h - safeH - 24);
    }

    const clampedTop = Math.min(Math.max(16, top), Math.max(16, viewport.h - safeH - 16));
    const centerLeft = targetRect.left + targetRect.width / 2 - cardWidth / 2;
    const clampedLeft = Math.min(Math.max(16, centerLeft), Math.max(16, viewport.w - cardWidth - 16));

    return {
      top: clampedTop,
      left: clampedLeft,
      width: cardWidth,
    };
  }, [targetRect, viewport, cardHeight]);

  return (
    <>
      {/* Interactive Spotlight Tour Overlay */}
      {isOpen && currentStep && (
        <div
          className="fixed inset-0 z-[110]"
          role="dialog"
          aria-modal="true"
          aria-label={currentStep.title}
        >
          {/* Clickable backdrop when no spotlight target */}
          {!targetRect && (
            <div
              className="fixed inset-0 bg-[#020a06]/80 backdrop-blur-[2px]"
              onClick={() => setIsOpen(false)}
            />
          )}

          {/* Spotlight cutout around target element */}
          {targetRect && (
            <>
              <div
                className="fixed inset-0"
                onClick={() => setIsOpen(false)}
              />
              <div
                className="fixed rounded-2xl border-2 border-[#fde047] pointer-events-none transition-all duration-300"
                style={{
                  top: targetRect.top,
                  left: targetRect.left,
                  width: targetRect.width,
                  height: targetRect.height,
                  boxShadow:
                    '0 0 0 9999px rgba(2, 10, 6, 0.78), 0 0 24px rgba(253, 224, 71, 0.45)',
                }}
              />
            </>
          )}

          {/* Guide Popover Card */}
          <div
            ref={cardRef}
            className="fixed z-[115] max-h-[calc(100vh-32px)] overflow-y-auto rounded-2xl border border-[#d49b28]/65 bg-[#06180f]/95 backdrop-blur-md p-5 text-[#f4ede0] shadow-[0_20px_50px_rgba(0,0,0,0.85)] transition-all duration-300"
            style={cardStyle}
          >
            <div className="flex items-start justify-between gap-3 mb-2.5">
              <div className="flex items-center gap-2 text-[#fde047]">
                <Compass className="w-4 h-4 shrink-0" />
                <h3 className="font-adventure text-xs sm:text-sm font-extrabold uppercase tracking-[0.12em]">
                  {currentStep.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Tutup panduan"
                className="text-[#9cb5a4] hover:text-[#fde047] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-[#d5e0d7] leading-relaxed mb-4">
              {currentStep.description}
            </p>

            <div className="flex items-center justify-between gap-3">
              <span className="text-[11px] font-semibold text-[#9cb5a4]">
                {stepIdx + 1} of {activeSteps.length}
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={stepIdx === 0}
                  onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                  className="rounded-lg border border-[#d49b28]/40 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#d5e0d7] hover:border-[#fde047] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition"
                >
                  Previous
                </button>
                {stepIdx < activeSteps.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setStepIdx((i) => i + 1)}
                    className="rounded-lg bg-gradient-to-r from-[#fde047] to-[#f5b324] px-3.5 py-1.5 text-[11px] font-black uppercase tracking-wider text-[#081c12] hover:brightness-105 cursor-pointer transition shadow-md shadow-[#f5b324]/25"
                  >
                    Next
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="rounded-lg bg-gradient-to-r from-[#fde047] to-[#f5b324] px-3.5 py-1.5 text-[11px] font-black uppercase tracking-wider text-[#081c12] hover:brightness-105 cursor-pointer transition shadow-md shadow-[#f5b324]/25"
                  >
                    Selesai
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Mascot Guide Button (Bottom-Right) */}
      <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[90] flex flex-col items-end gap-2 pointer-events-none">
        {showBubble && !isOpen && (
          <div className="pointer-events-auto relative max-w-[210px] rounded-2xl border border-[#d49b28]/60 bg-[#06180f]/95 px-3.5 py-2 text-[11px] leading-snug text-[#fef3c7] shadow-[0_10px_28px_rgba(0,0,0,0.7)]">
            <button
              type="button"
              onClick={() => setShowBubble(false)}
              aria-label="Sembunyikan pesan"
              className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[#081c12] border border-[#d49b28]/60 text-[#fef3c7] flex items-center justify-center text-[10px] hover:text-[#fde047] cursor-pointer"
            >
              ×
            </button>
            <button
              type="button"
              onClick={openGuide}
              className="text-left cursor-pointer hover:text-[#fde047] transition-colors"
            >
              {isConfused
                ? 'Butuh bantuan? Klik Kiko untuk memandu halaman ini! 🧭'
                : KIKO_BUBBLE_MESSAGES[bubbleIdx]}
            </button>
          </div>
        )}

        <button
          type="button"
          data-mascot-guide="true"
          onClick={openGuide}
          aria-label="Buka panduan halaman"
          title="Panduan Halaman"
          className={`pointer-events-auto group relative w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center transition-transform duration-200 hover:scale-110 active:scale-95 cursor-pointer ${
            isConfused ? 'scale-110 animate-pulse' : ''
          }`}
        >
          <span className="absolute inset-1 rounded-full bg-[#f5b324]/20 blur-md group-hover:bg-[#f5b324]/35 transition-colors" />
          <Image
            src="/assets/adventure/cat-mascot.webp"
            alt="Panduan Kiko"
            width={64}
            height={64}
            className="relative z-10 max-h-full w-auto object-contain animate-kiko-float drop-shadow-[0_6px_16px_rgba(0,0,0,0.75)]"
          />
        </button>
      </div>
    </>
  );
}
