'use client';

import React, { useEffect, useRef } from 'react';

interface RiverFlowEffectProps {
  variant: 'top' | 'bottom';
}

interface FlowStreak {
  t: number;
  lane: number;
  len: number;
  speed: number;
  width: number;
  alpha: number;
  bright: boolean;
}

interface Point {
  x: number;
  y: number;
  halfW: number;
}

const IMG_W = 764;
const IMG_H = 512;

/**
 * Animated canvas river current & water shimmer mapped to the exact CSS cover
 * bounds of valley-camp-top (bottom-anchored) and valley-river-bottom (top-anchored)
 * so streaks stay strictly inside the painted river at every screen size.
 */
export default function RiverFlowEffect({ variant }: RiverFlowEffectProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let cw = canvas.clientWidth || 1280;
    let ch = canvas.clientHeight || 720;

    // Exact normalized centerline + tight half-width strictly inside visible water (avoiding foreground leaves & banks)
    const waypoints: Point[] =
      variant === 'top'
        ? [
            { x: 0.48, y: 0.52, halfW: 0.008 },
            { x: 0.39, y: 0.63, halfW: 0.013 },
            { x: 0.32, y: 0.73, halfW: 0.014 },
            { x: 0.36, y: 0.84, halfW: 0.019 },
            { x: 0.44, y: 0.96, halfW: 0.028 },
            { x: 0.46, y: 1.00, halfW: 0.032 },
          ]
        : [
            { x: 0.46, y: 0.00, halfW: 0.032 },
            { x: 0.44, y: 0.14, halfW: 0.034 },
            { x: 0.34, y: 0.32, halfW: 0.036 },
            { x: 0.22, y: 0.50, halfW: 0.040 },
            { x: 0.26, y: 0.65, halfW: 0.042 },
            { x: 0.44, y: 0.72, halfW: 0.038 },
            { x: 0.68, y: 0.71, halfW: 0.030 },
            { x: 0.92, y: 0.64, halfW: 0.020 },
          ];

    const getCoverRect = () => {
      const imgRatio = IMG_W / IMG_H;
      const boxRatio = cw / Math.max(1, ch);
      let renderW: number;
      let renderH: number;
      if (boxRatio > imgRatio) {
        renderW = cw;
        renderH = cw / imgRatio;
      } else {
        renderH = ch;
        renderW = ch * imgRatio;
      }
      const offsetX = (cw - renderW) / 2;
      const offsetY = variant === 'top' ? ch - renderH : 0;
      return { renderW, renderH, offsetX, offsetY };
    };

    const sampleRiver = (tRaw: number, rect: ReturnType<typeof getCoverRect>): Point => {
      const t = Math.max(0, Math.min(1, tRaw));
      const scaled = t * (waypoints.length - 1);
      const idx = Math.min(waypoints.length - 2, Math.floor(scaled));
      const f = scaled - idx;
      const p0 = waypoints[Math.max(0, idx - 1)];
      const p1 = waypoints[idx];
      const p2 = waypoints[idx + 1];
      const p3 = waypoints[Math.min(waypoints.length - 1, idx + 2)];

      const f2 = f * f;
      const f3 = f2 * f;
      const interp = (a: number, b: number, c: number, d: number) =>
        0.5 * (2 * b + (-a + c) * f + (2 * a - 5 * b + 4 * c - d) * f2 + (-a + 3 * b - 3 * c + d) * f3);

      return {
        x: rect.offsetX + interp(p0.x, p1.x, p2.x, p3.x) * rect.renderW,
        y: rect.offsetY + interp(p0.y, p1.y, p2.y, p3.y) * rect.renderH,
        halfW: interp(p0.halfW, p1.halfW, p2.halfW, p3.halfW) * rect.renderW,
      };
    };

    // Precompute river LUT on resize so per-frame rendering avoids spline math
    const LUT_SIZE = 128;
    const lut: { x: number; y: number; halfW: number; nx: number; ny: number }[] = new Array(LUT_SIZE + 1);
    const rebuildLut = () => {
      const rect = getCoverRect();
      for (let i = 0; i <= LUT_SIZE; i++) {
        const t = i / LUT_SIZE;
        const pt = sampleRiver(t, rect);
        const a = sampleRiver(t - 0.01, rect);
        const b = sampleRiver(t + 0.01, rect);
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const len = Math.hypot(dx, dy) || 1;
        lut[i] = { x: pt.x, y: pt.y, halfW: pt.halfW, nx: -dy / len, ny: dx / len };
      }
    };

    const syncSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      cw = canvas.clientWidth || 1280;
      ch = canvas.clientHeight || 720;
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      rebuildLut();
    };
    syncSize();

    const ro = new ResizeObserver(syncSize);
    ro.observe(canvas);

    const streaks: FlowStreak[] = Array.from({ length: variant === 'top' ? 22 : 34 }, () => ({
      t: Math.random(),
      lane: (Math.random() - 0.5) * 0.65,
      len: 0.03 + Math.random() * 0.045,
      speed: (variant === 'top' ? 0.08 : 0.068) + Math.random() * 0.05,
      width: 1.1 + Math.random() * 1.6,
      alpha: 0.16 + Math.random() * 0.24,
      bright: Math.random() > 0.45,
    }));

    let rafId = 0;
    let lastTime = performance.now();
    let isVisible = true;
    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible && !rafId && !document.hidden) {
          lastTime = performance.now();
          rafId = requestAnimationFrame(render);
        }
      },
      { threshold: 0.01 }
    );
    io.observe(canvas);

    const onVisibility = () => {
      if (!document.hidden && isVisible && !rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(render);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    const render = (now: number) => {
      if (!isVisible || document.hidden) {
        rafId = 0;
        return;
      }
      const elapsed = now - lastTime;
      if (elapsed < 32) {
        rafId = requestAnimationFrame(render);
        return;
      }
      const dt = Math.min(0.05, elapsed / 1000);
      lastTime = now;

      ctx.clearRect(0, 0, cw, ch);
      ctx.lineCap = 'round';

      for (const s of streaks) {
        s.t += s.speed * dt;
        if (s.t > 1.05) {
          s.t = -s.len;
          s.lane = (Math.random() - 0.5) * 0.65;
        }

        const steps = 6;
        const tStart = Math.max(0, s.t);
        const tEnd = Math.min(1, s.t + s.len);
        if (tEnd <= tStart) continue;

        const fadeEdge = Math.sin(Math.min(1, Math.max(0, s.t)) * Math.PI);
        const alpha = s.alpha * (0.35 + 0.65 * fadeEdge);

        ctx.beginPath();
        for (let i = 0; i <= steps; i++) {
          const ti = tStart + ((tEnd - tStart) * i) / steps;
          const idxFloat = ti * LUT_SIZE;
          const idx0 = Math.min(LUT_SIZE - 1, Math.floor(idxFloat));
          const frac = idxFloat - idx0;
          const pA = lut[idx0];
          const pB = lut[idx0 + 1];
          const x = pA.x + (pB.x - pA.x) * frac;
          const y = pA.y + (pB.y - pA.y) * frac;
          const halfW = pA.halfW + (pB.halfW - pA.halfW) * frac;
          const nx = pA.nx + (pB.nx - pA.nx) * frac;
          const ny = pA.ny + (pB.ny - pA.ny) * frac;
          const px = x + nx * halfW * s.lane;
          const py = y + ny * halfW * s.lane;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }

        ctx.strokeStyle = s.bright
          ? `rgba(236, 254, 255, ${alpha})`
          : `rgba(165, 243, 252, ${alpha * 0.85})`;
        ctx.lineWidth = s.width;
        ctx.stroke();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [variant]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ mixBlendMode: 'screen' }}
    />
  );
}
