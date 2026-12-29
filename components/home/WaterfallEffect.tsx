'use client';

import React, { useEffect, useRef } from 'react';

interface Streak {
  u: number; // horizontal position across stream (0..1)
  y: number; // vertical progress (0..1)
  len: number;
  width: number;
  speed: number;
  alpha: number;
  tint: string;
}

interface MistPuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  life: number;
  maxLife: number;
}

interface Droplet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
}

interface Ripple {
  x: number;
  y: number;
  rx: number;
  maxRx: number;
  alpha: number;
}

/**
 * Organic canvas-based waterfall flow, mist, and splash simulation
 * shaped to match the painted waterfall silhouette.
 */
export default function WaterfallEffect() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 320;
    const H = 440;
    canvas.width = W;
    canvas.height = H;

    // Geometry of the painted waterfall inside this overlay box:
    // Right edge drops steeply on the right; left edge fans outward to the left.
    const getStreamBounds = (yNorm: number) => {
      const centerX = W * (0.68 - yNorm * 0.15 - Math.sin(yNorm * Math.PI) * 0.02);
      const halfW = W * (0.12 + yNorm * 0.17);
      return { centerX, halfW };
    };

    const streaks: Streak[] = Array.from({ length: 110 }, () => ({
      u: (Math.random() - 0.5) * 1.95,
      y: Math.random(),
      len: 0.08 + Math.random() * 0.18,
      width: 1.0 + Math.random() * 2.8,
      speed: 0.42 + Math.random() * 0.48,
      alpha: 0.2 + Math.random() * 0.44,
      tint: Math.random() > 0.35 ? '255, 255, 255' : '207, 250, 254',
    }));

    const spawnMist = (): MistPuff => ({
      x: W * (0.28 + Math.random() * 0.52),
      y: H * (0.86 + Math.random() * 0.08),
      vx: (Math.random() - 0.5) * 0.35,
      vy: -(0.18 + Math.random() * 0.32),
      r: 14 + Math.random() * 22,
      alpha: 0.12 + Math.random() * 0.18,
      life: 0,
      maxLife: 70 + Math.random() * 60,
    });

    const mist: MistPuff[] = Array.from({ length: 24 }, () => {
      const m = spawnMist();
      m.life = Math.random() * m.maxLife;
      return m;
    });

    const spawnDroplet = (): Droplet => ({
      x: W * (0.28 + Math.random() * 0.5),
      y: H * (0.85 + Math.random() * 0.06),
      vx: (Math.random() - 0.5) * 1.3,
      vy: -(1.0 + Math.random() * 1.9),
      r: 0.9 + Math.random() * 1.5,
      alpha: 0.45 + Math.random() * 0.45,
    });

    const droplets: Droplet[] = Array.from({ length: 34 }, spawnDroplet);

    const spawnRipple = (): Ripple => ({
      x: W * (0.28 + Math.random() * 0.36),
      y: H * (0.89 + Math.random() * 0.07),
      rx: 4 + Math.random() * 6,
      maxRx: 26 + Math.random() * 24,
      alpha: 0.25 + Math.random() * 0.2,
    });

    const ripples: Ripple[] = Array.from({ length: 8 }, () => {
      const rp = spawnRipple();
      rp.rx = rp.rx + Math.random() * (rp.maxRx - rp.rx);
      return rp;
    });

    // Pre-render soft mist sprite once to avoid 24 createRadialGradient allocations per frame
    const mistSprite = document.createElement('canvas');
    mistSprite.width = 64;
    mistSprite.height = 64;
    const mCtx = mistSprite.getContext('2d');
    if (mCtx) {
      const g = mCtx.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, 'rgba(240, 253, 255, 1)');
      g.addColorStop(0.55, 'rgba(207, 250, 254, 0.45)');
      g.addColorStop(1, 'rgba(207, 250, 254, 0)');
      mCtx.fillStyle = g;
      mCtx.fillRect(0, 0, 64, 64);
    }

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

      ctx.clearRect(0, 0, W, H);

      // 1. Falling curved water streaks (two-pass soft taper, zero gradient allocations per frame)
      ctx.lineCap = 'round';
      for (const s of streaks) {
        const accel = 0.7 + s.y * 0.75;
        s.y += s.speed * accel * dt;
        if (s.y - s.len > 1.0) {
          s.y = -0.04;
          s.u = (Math.random() - 0.5) * 1.9;
        }

        const y0 = Math.max(0.02, s.y - s.len);
        const y1 = Math.min(0.92, s.y);
        if (y1 <= y0) continue;

        const b0 = getStreamBounds(y0);
        const b1 = getStreamBounds(y1);
        const x0 = b0.centerX + s.u * b0.halfW;
        const x1 = b1.centerX + s.u * b1.halfW;

        const edgeFade = Math.min(y0 / 0.12, 1) * Math.min((0.94 - y1) / 0.14, 1);
        const radialFade = Math.max(0, 1 - Math.abs(s.u) * 0.75);
        const a = s.alpha * Math.max(0, edgeFade) * radialFade;
        if (a <= 0.01) continue;

        ctx.strokeStyle = `rgba(${s.tint}, ${a * 0.55})`;
        ctx.lineWidth = s.width;
        ctx.beginPath();
        ctx.moveTo(x0, y0 * H);
        ctx.lineTo(x1, y1 * H);
        ctx.stroke();

        // Brighter inner core for tapered glow
        ctx.strokeStyle = `rgba(${s.tint}, ${a * 0.7})`;
        ctx.lineWidth = s.width * 0.65;
        ctx.beginPath();
        ctx.moveTo(x0 + (x1 - x0) * 0.25, (y0 + (y1 - y0) * 0.25) * H);
        ctx.lineTo(x0 + (x1 - x0) * 0.75, (y0 + (y1 - y0) * 0.75) * H);
        ctx.stroke();
      }

      // 2. Soft rising mist clouds at the base using cached sprite
      for (let i = 0; i < mist.length; i++) {
        const m = mist[i];
        m.life += dt * 60;
        m.x += m.vx;
        m.y += m.vy;
        m.r += 0.08;

        const progress = m.life / m.maxLife;
        if (progress >= 1) {
          mist[i] = spawnMist();
          continue;
        }

        const fade = Math.sin(progress * Math.PI);
        ctx.globalAlpha = m.alpha * fade;
        ctx.drawImage(mistSprite, m.x - m.r, m.y - m.r, m.r * 2, m.r * 2);
      }
      ctx.globalAlpha = 1;

      // 3. Tiny bouncing water spray droplets at the splash zone
      for (let i = 0; i < droplets.length; i++) {
        const d = droplets[i];
        d.x += d.vx;
        d.y += d.vy;
        d.vy += 0.085; // gravity

        if (d.y > H * 0.96) {
          droplets[i] = spawnDroplet();
          continue;
        }

        ctx.fillStyle = `rgba(255, 255, 255, ${d.alpha})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Expanding horizontal pool ripples at water impact zone
      for (let i = 0; i < ripples.length; i++) {
        const rp = ripples[i];
        rp.rx += 18 * dt;
        const progress = rp.rx / rp.maxRx;
        if (progress >= 1) {
          ripples[i] = spawnRipple();
          continue;
        }
        const fade = (1 - progress) * rp.alpha;
        ctx.strokeStyle = `rgba(224, 247, 250, ${fade})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.ellipse(rp.x, rp.y, rp.rx, rp.rx * 0.24, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      rafId = requestAnimationFrame(render);
    };

    // Draw frame 0 immediately so waterfall streaks appear without delay
    render(performance.now());
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute pointer-events-none"
      style={{
        left: '37%',
        top: '25%',
        width: '28%',
        height: '44%',
        mixBlendMode: 'screen',
      }}
    />
  );
}
