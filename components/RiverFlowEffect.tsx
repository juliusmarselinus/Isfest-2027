'use client';

import React, { useEffect, useRef } from 'react';

interface RiverFlowEffectProps {
  variant: 'top' | 'bottom';
}

interface FlowStreak {
  t: number; // progress along river spline (0..1)
  lane: number; // lateral offset across river width (-0.85..0.85)
  len: number; // segment length in t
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

/**
 * Animated canvas river current & water shimmer flowing downstream
 * along the painted river path in valley-camp-top & valley-river-bottom.
 */
export default function RiverFlowEffect({ variant }: RiverFlowEffectProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 640;
    const H = 430;
    canvas.width = W;
    canvas.height = H;

    // Normalized river centerline + half-width along the painted illustration
    const waypoints: Point[] =
      variant === 'top'
        ? [
            { x: 0.48, y: 0.44, halfW: 0.015 },
            { x: 0.40, y: 0.54, halfW: 0.024 },
            { x: 0.25, y: 0.66, halfW: 0.036 },
            { x: 0.23, y: 0.76, halfW: 0.048 },
            { x: 0.36, y: 0.88, halfW: 0.068 },
            { x: 0.47, y: 1.02, halfW: 0.088 },
          ]
        : [
            { x: 0.34, y: -0.02, halfW: 0.075 },
            { x: 0.44, y: 0.14, halfW: 0.085 },
            { x: 0.42, y: 0.30, halfW: 0.082 },
            { x: 0.25, y: 0.48, halfW: 0.092 },
            { x: 0.15, y: 0.64, halfW: 0.105 },
            { x: 0.34, y: 0.79, halfW: 0.112 },
            { x: 0.64, y: 0.77, halfW: 0.095 },
            { x: 0.96, y: 0.65, halfW: 0.065 },
          ];

    const sampleRiver = (tRaw: number): Point => {
      const t = Math.max(0, Math.min(1, tRaw));
      const scaled = t * (waypoints.length - 1);
      const idx = Math.min(waypoints.length - 2, Math.floor(scaled));
      const f = scaled - idx;
      const p0 = waypoints[Math.max(0, idx - 1)];
      const p1 = waypoints[idx];
      const p2 = waypoints[idx + 1];
      const p3 = waypoints[Math.min(waypoints.length - 1, idx + 2)];

      // Catmull-Rom spline for smooth S-curves
      const f2 = f * f;
      const f3 = f2 * f;
      const interp = (a: number, b: number, c: number, d: number) =>
        0.5 * (2 * b + (-a + c) * f + (2 * a - 5 * b + 4 * c - d) * f2 + (-a + 3 * b - 3 * c + d) * f3);

      return {
        x: interp(p0.x, p1.x, p2.x, p3.x) * W,
        y: interp(p0.y, p1.y, p2.y, p3.y) * H,
        halfW: interp(p0.halfW, p1.halfW, p2.halfW, p3.halfW) * W,
      };
    };

    const getNormal = (t: number) => {
      const a = sampleRiver(t - 0.01);
      const b = sampleRiver(t + 0.01);
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      return { nx: -dy / len, ny: dx / len };
    };

    const streaks: FlowStreak[] = Array.from({ length: variant === 'top' ? 38 : 52 }, () => ({
      t: Math.random(),
      lane: (Math.random() - 0.5) * 1.6,
      len: 0.045 + Math.random() * 0.075,
      speed: (variant === 'top' ? 0.09 : 0.075) + Math.random() * 0.07,
      width: 1.2 + Math.random() * 2.2,
      alpha: 0.22 + Math.random() * 0.38,
      bright: Math.random() > 0.45,
    }));

    let rafId = 0;
    let lastTime = performance.now();

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      ctx.clearRect(0, 0, W, H);

      for (const s of streaks) {
        s.t += s.speed * dt;
        if (s.t > 1.05) {
          s.t = -s.len;
          s.lane = (Math.random() - 0.5) * 1.6;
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
          const pt = sampleRiver(ti);
          const n = getNormal(ti);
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
