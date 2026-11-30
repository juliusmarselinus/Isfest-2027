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

    const syncSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cw = canvas.clientWidth || 1280;
      ch = canvas.clientHeight || 720;
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    syncSize();

    const ro = new ResizeObserver(syncSize);
    ro.observe(canvas);

    // Exact normalized centerline + half-width of the river inside the 764x512 image
    const waypoints: Point[] =
      variant === 'top'
        ? [
            { x: 0.47, y: 0.52, halfW: 0.012 },
            { x: 0.36, y: 0.64, halfW: 0.020 },
            { x: 0.24, y: 0.76, halfW: 0.028 },
            { x: 0.31, y: 0.88, halfW: 0.044 },
            { x: 0.43, y: 1.00, halfW: 0.062 },
          ]
        : [
            { x: 0.43, y: 0.00, halfW: 0.062 },
            { x: 0.41, y: 0.16, halfW: 0.062 },
            { x: 0.28, y: 0.35, halfW: 0.066 },
            { x: 0.15, y: 0.56, halfW: 0.078 },
            { x: 0.33, y: 0.71, halfW: 0.074 },
            { x: 0.66, y: 0.71, halfW: 0.060 },
            { x: 0.96, y: 0.64, halfW: 0.042 },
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

    const getNormal = (t: number, rect: ReturnType<typeof getCoverRect>) => {
      const a = sampleRiver(t - 0.01, rect);
      const b = sampleRiver(t + 0.01, rect);
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      return { nx: -dy / len, ny: dx / len };
    };

    const streaks: FlowStreak[] = Array.from({ length: variant === 'top' ? 28 : 42 }, () => ({
      t: Math.random(),
      lane: (Math.random() - 0.5) * 1.05,
      len: 0.04 + Math.random() * 0.065,
      speed: (variant === 'top' ? 0.085 : 0.07) + Math.random() * 0.06,
      width: 1.3 + Math.random() * 2.0,
      alpha: 0.22 + Math.random() * 0.34,
      bright: Math.random() > 0.45,
    }));

    let rafId = 0;
    let lastTime = performance.now();

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      ctx.clearRect(0, 0, cw, ch);
      const rect = getCoverRect();

      for (const s of streaks) {
        s.t += s.speed * dt;
        if (s.t > 1.05) {
          s.t = -s.len;
          s.lane = (Math.random() - 0.5) * 1.05;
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
          const pt = sampleRiver(ti, rect);
          const n = getNormal(ti, rect);
          const px = pt.x + n.nx * pt.halfW * s.lane;
          const py = pt.y + n.ny * pt.halfW * s.lane;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }

        ctx.strokeStyle = s.bright
          ? `rgba(236, 254, 255, ${alpha})`
          : `rgba(165, 243, 252, ${alpha * 0.85})`;
        ctx.lineWidth = s.width;
        ctx.lineCap = 'round';
        ctx.stroke();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      ro.disconnect();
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
