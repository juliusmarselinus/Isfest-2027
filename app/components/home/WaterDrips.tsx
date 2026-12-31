'use client';

import React, { useEffect, useRef } from 'react';

interface Drip {
  x: number;
  y: number;
  speed: number;
  length: number;
  width: number;
  gravity: number;
  ground: number;
  delay: number;
}

interface Splash {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  life: number;
  decay: number;
  gravity: number;
}

/**
 * Sparse one-by-one falling water droplets that break into a wide,
 * graceful splash upon hitting the lower valley/river surface.
 */
export default function WaterDrips() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let cw = canvas.clientWidth || window.innerWidth;
    let ch = canvas.clientHeight || window.innerHeight;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      cw = canvas.clientWidth || window.innerWidth;
      ch = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    // One-by-one occasional drips (max 2 staggered slots with long pauses)
    const MAX_DROPS = 2;
    const drops: Drip[] = [];
    const splashes: Splash[] = [];

    const resetDrip = (d: Drip, slotIndex: number, initial = false) => {
      d.x = cw * (0.12 + Math.random() * 0.76);
      d.y = -Math.random() * 60 - 20;
      d.speed = Math.random() * 2.0 + 4.8;
      d.length = Math.random() * 14 + 10;
      d.width = Math.random() * 1.1 + 1.1;
      d.gravity = 0.16;
      d.ground = ch * (0.82 + Math.random() * 0.12);
      d.delay = initial ? slotIndex * 110 + Math.random() * 40 : 90 + Math.random() * 140;
    };

    for (let i = 0; i < MAX_DROPS; i++) {
      const d: Drip = { x: 0, y: 0, speed: 0, length: 0, width: 0, gravity: 0.16, ground: 0, delay: 0 };
      resetDrip(d, i, true);
      drops.push(d);
    }

    const spawnSplash = (x: number, y: number) => {
      const count = Math.floor(Math.random() * 5) + 6; // 6-10 particles with wider spread
      for (let i = 0; i < count; i++) {
        splashes.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 6.8,
          vy: -(Math.random() * 3.4 + 1.2),
          radius: Math.random() * 1.4 + 0.75,
          life: 1.0,
          decay: Math.random() * 0.015 + 0.02,
          gravity: 0.13,
        });
      }
    };

    let rafId = 0;
    let lastTime = performance.now();
    let isVisible = true;
    let wasIdle = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible && !rafId && !document.hidden) {
          lastTime = performance.now();
          rafId = requestAnimationFrame(animate);
        }
      },
      { threshold: 0.01 }
    );
    io.observe(canvas);

    const onVisibility = () => {
      if (!document.hidden && isVisible && !rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(animate);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    const animate = (now: number) => {
      if (!isVisible || document.hidden) {
        rafId = 0;
        return;
      }
      if (now - lastTime < 32) {
        rafId = requestAnimationFrame(animate);
        return;
      }
      lastTime = now;

      const anyActiveDrop = drops.some((d) => d.delay <= 0);
      if (!anyActiveDrop && splashes.length === 0) {
        if (!wasIdle) {
          ctx.clearRect(0, 0, cw, ch);
          wasIdle = true;
        }
        for (let i = 0; i < drops.length; i++) {
          drops[i].delay -= 1;
        }
        rafId = requestAnimationFrame(animate);
        return;
      }

      wasIdle = false;
      ctx.clearRect(0, 0, cw, ch);

      drops.forEach((d, idx) => {
        if (d.delay > 0) {
          d.delay -= 1;
          return;
        }
        d.speed += d.gravity;
        d.y += d.speed;

        if (d.y >= d.ground) {
          spawnSplash(d.x, d.ground);
          resetDrip(d, idx, false);
          return;
        }

        if (d.y > -d.length) {
          const grad = ctx.createLinearGradient(d.x, d.y - d.length, d.x, d.y);
          grad.addColorStop(0, 'rgba(186, 230, 253, 0)');
          grad.addColorStop(1, 'rgba(207, 250, 254, 0.65)');
          ctx.beginPath();
          ctx.strokeStyle = grad;
          ctx.lineWidth = d.width;
          ctx.lineCap = 'round';
          ctx.moveTo(d.x, d.y - d.length);
          ctx.lineTo(d.x, d.y);
          ctx.stroke();
        }
      });

      for (let i = splashes.length - 1; i >= 0; i--) {
        const s = splashes[i];
        s.vy += s.gravity;
        s.x += s.vx;
        s.y += s.vy;
        s.life -= s.decay;

        if (s.life <= 0) {
          splashes.splice(i, 1);
          continue;
        }

        ctx.beginPath();
        ctx.fillStyle = `rgba(207, 250, 254, ${s.life * 0.85})`;
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);
    return () => {
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="hidden sm:block absolute inset-0 w-full h-full pointer-events-none z-[6]"
    />
  );
}
