'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import {
  Camera,
  Coins,
  Compass,
  Gamepad2,
  HeartHandshake,
  Megaphone,
  Package,
  Palette,
  Shield,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { DIVISIONS_2027, DivisionNode } from '@/lib/divisions-data';

function getDivisionIcon(icon: DivisionNode['icon'], className = 'w-5 h-5') {
  switch (icon) {
    case 'shield':
      return <Shield className={className} />;
    case 'compass':
      return <Compass className={className} />;
    case 'users':
      return <Users className={className} />;
    case 'megaphone':
      return <Megaphone className={className} />;
    case 'trophy':
      return <Trophy className={className} />;
    case 'gamepad':
      return <Gamepad2 className={className} />;
    case 'camera':
      return <Camera className={className} />;
    case 'coins':
      return <Coins className={className} />;
    case 'palette':
      return <Palette className={className} />;
    case 'package':
      return <Package className={className} />;
    case 'heart':
      return <HeartHandshake className={className} />;
  }
}

function getSegmentControl(a: { x: number; y: number }, b: { x: number; y: number }) {
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  return {
    cx: mx - dy * 0.14,
    cy: my + dx * 0.14,
  };
}

function evalQuadBezier(
  p0: { x: number; y: number },
  cp: { cx: number; cy: number },
  p1: { x: number; y: number },
  t: number
) {
  const u = 1 - t;
  return {
    x: u * u * p0.x + 2 * u * t * cp.cx + t * t * p1.x,
    y: u * u * p0.y + 2 * u * t * cp.cy + t * t * p1.y,
  };
}

function buildPathD(nodes: DivisionNode[]): string {
  if (nodes.length === 0) return '';
  let d = `M ${nodes[0].x} ${nodes[0].y}`;
  for (let i = 0; i < nodes.length - 1; i++) {
    const a = nodes[i];
    const b = nodes[i + 1];
    const { cx, cy } = getSegmentControl(a, b);
    d += ` Q ${cx} ${cy} ${b.x} ${b.y}`;
  }
  return d;
}

export default function DivisionTrailMap() {
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [prevIdx, setPrevIdx] = useState<number>(0);
  const [selectedDiv, setSelectedDiv] = useState<DivisionNode | null>(null);

  const [kikoPos, setKikoPos] = useState<{ x: number; y: number }>({
    x: DIVISIONS_2027[0].x,
    y: DIVISIONS_2027[0].y,
  });
  const [isWalking, setIsWalking] = useState<boolean>(false);
  const [facingLeft, setFacingLeft] = useState<boolean>(false);
  const [hopY, setHopY] = useState<number>(0);

  const activeIdxRef = useRef(activeIdx);
  activeIdxRef.current = activeIdx;
  const kikoPosRef = useRef(kikoPos);
  kikoPosRef.current = kikoPos;
  const animRef = useRef<number | null>(null);

  function walkTo(targetIdx: number, openModal = false) {
    const startIdx = activeIdxRef.current;
    if (openModal) {
      setSelectedDiv(DIVISIONS_2027[targetIdx]);
    }
    if (targetIdx === startIdx && !isWalking) return;

    setPrevIdx(startIdx);
    setActiveIdx(targetIdx);
    if (animRef.current) cancelAnimationFrame(animRef.current);

    const start = { ...kikoPosRef.current };
    const end = { x: DIVISIONS_2027[targetIdx].x, y: DIVISIONS_2027[targetIdx].y };
    const cp = getSegmentControl(start, end);

    if (Math.abs(end.x - start.x) > 0.4) {
      setFacingLeft(end.x < start.x);
    }

    const dist = Math.hypot(end.x - start.x, end.y - start.y);
    const duration = Math.max(700, Math.min(1400, dist * 20));
    const startTime = performance.now();

    setIsWalking(true);

    const frame = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const pos = evalQuadBezier(start, cp, end, eased);

      setKikoPos(pos);
      setHopY(t < 1 ? Math.abs(Math.sin(t * Math.PI * 5)) * 1.8 : 0);

      if (t < 1) {
        animRef.current = requestAnimationFrame(frame);
      } else {
        setIsWalking(false);
        setHopY(0);
      }
    };

    animRef.current = requestAnimationFrame(frame);
  }

  // Kiko continuously walks to a random division automatically
  useEffect(() => {
    if (selectedDiv) return;
    const timer = setInterval(() => {
      const current = activeIdxRef.current;
      let next = current;
      while (next === current) {
        next = Math.floor(Math.random() * DIVISIONS_2027.length);
      }
      walkTo(next, false);
    }, 3000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDiv]);

  useEffect(() => {
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, []);

  const prevNode = DIVISIONS_2027[prevIdx] || DIVISIONS_2027[0];
  const activeNode = DIVISIONS_2027[activeIdx] || DIVISIONS_2027[0];
  const activeControl = getSegmentControl(prevNode, activeNode);
  const activeTrailD =
    prevIdx !== activeIdx
      ? `M ${prevNode.x} ${prevNode.y} Q ${activeControl.cx} ${activeControl.cy} ${activeNode.x} ${activeNode.y}`
      : '';

  return (
    <>
      {/* Full-Screen Scenic Background (No box, nodes sit directly on top) */}
      <div className="relative w-full min-h-[calc(100vh-88px)] flex flex-col justify-between pt-28 sm:pt-32 pb-8 px-4 sm:px-8">
        {/* Title directly on background */}
        <div className="relative z-10 text-center space-y-1 pointer-events-none">
          <h1
            className="text-2xl sm:text-4xl font-black text-[#fff8ea] tracking-wider drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)]"
            style={{ fontFamily: 'Cinzel, serif' }}
          >
            DIVISI <span className="text-[#fde047]">ISFEST 2027</span>
          </h1>
          <p className="text-xs sm:text-sm text-[#e6f2e8] drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
            Klik pos divisi mana saja untuk melihat detail tugasnya
          </p>
        </div>

        {/* Full-Screen Circular Ring & Guiders Center Hub */}
        <div className="relative w-full max-w-5xl mx-auto aspect-square sm:aspect-[16/11] max-h-[660px] my-auto">
          {/* Circular Ring + Radial Spokes SVG */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full pointer-events-none"
          >
            {/* Outer Circle Connecting All 10 Divisions */}
            <ellipse
              cx="50"
              cy="50"
              rx="37"
              ry="38"
              fill="none"
              stroke="rgba(253, 224, 71, 0.25)"
              strokeWidth="0.4"
              strokeDasharray="1.4 1.2"
            />
            {/* Spokes from Guiders Center (50,50) to outer ring */}
            {DIVISIONS_2027.slice(1).map((div) => (
              <line
                key={`spoke-${div.id}`}
                x1="50"
                y1="50"
                x2={div.x}
                y2={div.y}
                stroke="rgba(253, 224, 71, 0.16)"
                strokeWidth="0.28"
                strokeDasharray="1 1.2"
              />
            ))}
            {/* Active Path up to Kiko */}
            {activeTrailD && (
              <path
                d={activeTrailD}
                fill="none"
                stroke="#fde047"
                strokeWidth="0.65"
                strokeDasharray="1.5 1"
                strokeLinecap="round"
              />
            )}
          </svg>

          {/* All 11 Division Nodes */}
          {DIVISIONS_2027.map((div, idx) => {
            const isActive = idx === activeIdx;
            return (
              <button
                key={div.id}
                type="button"
                onClick={() => walkTo(idx, true)}
                style={{ left: `${div.x}%`, top: `${div.y}%` }}
                className="group absolute -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center focus:outline-none cursor-pointer"
                aria-label={`${div.name} (${div.fungsi})`}
              >
                <span
                  className={`relative flex items-center justify-center rounded-full border-2 transition-all duration-300 ${
                    div.id === 'guiders'
                      ? 'w-20 h-20 sm:w-26 sm:h-26 shadow-[0_0_36px_rgba(253,224,71,0.5)]'
                      : 'w-12 h-12 sm:w-15 sm:h-15'
                  } ${
                    isActive
                      ? 'bg-[#071f13]/95 scale-115 shadow-[0_0_26px_rgba(253,224,71,0.8)]'
                      : 'bg-[#06180f]/88 hover:scale-110 hover:bg-[#0c2d1c]'
                  }`}
                  style={{
                    borderColor: isActive ? '#fde047' : div.color,
                    color: isActive ? '#fde047' : div.color,
                  }}
                >
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute -inset-2 rounded-full border border-[#fde047]/45 animate-ping pointer-events-none"
                    />
                  )}
                  {getDivisionIcon(
                    div.icon,
                    div.id === 'guiders' ? 'w-9 h-9 sm:w-11 sm:h-11' : 'w-5 h-5 sm:w-6 sm:h-6'
                  )}
                </span>

                <span className="mt-1.5 text-center leading-tight pointer-events-none select-none">
                  <span
                    className={`block text-[10px] sm:text-xs font-black uppercase tracking-wider drop-shadow-[0_2px_6px_rgba(0,0,0,1)] ${
                      isActive ? 'text-[#fde047]' : 'text-[#fff8ea] group-hover:text-[#fde047]'
                    }`}
                    style={{ fontFamily: 'Cinzel, serif' }}
                  >
                    {div.name}
                  </span>
                  <span className="hidden sm:block text-[10px] font-semibold text-[#cde3d2] drop-shadow-[0_2px_5px_rgba(0,0,0,1)]">
                    {div.fungsi}
                  </span>
                </span>
              </button>
            );
          })}

          {/* Walking Kiko Mascot */}
          <div
            aria-hidden="true"
            style={{
              left: `${kikoPos.x}%`,
              top: `${kikoPos.y - hopY}%`,
            }}
            className="absolute -translate-x-1/2 -translate-y-[84%] z-20 pointer-events-none"
          >
            <div
              className={`relative w-12 h-14 sm:w-16 sm:h-18 drop-shadow-[0_8px_16px_rgba(0,0,0,0.95)] ${
                facingLeft ? '-scale-x-100' : ''
              } ${isWalking ? 'rotate-3' : 'animate-bounce'}`}
              style={!isWalking ? { animationDuration: '2.4s' } : undefined}
            >
              <Image
                src="/assets/adventure/cat-mascot-hat.webp"
                alt="Kiko Penjelajah"
                fill
                sizes="64px"
                className="object-contain"
                priority
              />
            </div>
          </div>
        </div>
      </div>

      {/* Division Detail Popup Modal (Only appears when a division is clicked) */}
      {selectedDiv && (
        <div
          onClick={() => setSelectedDiv(null)}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl border border-[#fde047]/45 bg-[#06180f]/92 p-6 sm:p-7 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/15 pb-3.5">
              <div className="flex items-center gap-3">
                <span
                  className="w-11 h-11 rounded-xl bg-[#0a2618] border-2 flex items-center justify-center shrink-0"
                  style={{ borderColor: selectedDiv.color, color: selectedDiv.color }}
                >
                  {getDivisionIcon(selectedDiv.icon, 'w-5 h-5')}
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <h2
                      className="text-xl sm:text-2xl font-black text-[#fde047] tracking-wide"
                      style={{ fontFamily: 'Cinzel, serif' }}
                    >
                      {selectedDiv.name}
                    </h2>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#164e2d] border border-[#fde047]/40 text-[10px] font-bold text-[#fde047]">
                      {selectedDiv.fungsi}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-[#cde3d2]">{selectedDiv.tagline}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedDiv(null)}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-[#cde3d2] hover:text-white cursor-pointer"
                aria-label="Tutup detail divisi"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-[#eef7ef] leading-relaxed">
              {selectedDiv.description}
            </p>

            <div className="space-y-1.5">
              <span className="block text-[10px] font-bold uppercase tracking-widest text-[#b7d3bd]">
                Peran &amp; Tugas
              </span>
              <div className="flex flex-wrap gap-2">
                {selectedDiv.roles.map((role) => (
                  <span
                    key={role}
                    className="px-3 py-1 rounded-lg bg-[#04110a] border border-white/15 text-[11px] font-semibold text-[#e6f2e8]"
                  >
                    {role}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
