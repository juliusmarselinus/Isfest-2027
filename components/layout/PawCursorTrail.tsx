'use client';

import { useEffect, useRef, useState } from 'react';

interface PawTrailItem {
  id: number;
  x: number;
  y: number;
  angle: number;
}

const STATIC_ORIGIN_STYLE: React.CSSProperties = {
  left: 0,
  top: 0,
};

export default function PawCursorTrail() {
  const [enabled, setEnabled] = useState(false);
  const [paws, setPaws] = useState<PawTrailItem[]>([]);
  const cursorRef = useRef<SVGSVGElement>(null);
  const cursorGroupRef = useRef<SVGGElement>(null);
  const isInteractiveRef = useRef(false);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);
  const stepRef = useRef(0);
  const idRef = useRef(1);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (!finePointer) return;

    setEnabled(true);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timeouts = new Set<ReturnType<typeof setTimeout>>();

    function handleMouseMove(e: MouseEvent) {
      const { clientX: x, clientY: y } = e;

      const target = e.target as HTMLElement | null;
      const clickable = Boolean(
        target?.closest('a, button, [role="button"], select, summary, input[type="checkbox"], input[type="radio"]')
      );
      if (clickable !== isInteractiveRef.current) {
        isInteractiveRef.current = clickable;
        if (cursorGroupRef.current) {
          cursorGroupRef.current.setAttribute('fill', clickable ? '#fde047' : '#fef3c7');
        }
      }

      if (cursorRef.current) {
        cursorRef.current.style.opacity = '1';
        cursorRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) rotate(-12deg) scale(${isInteractiveRef.current ? 1.15 : 1})`;
      }

      if (reducedMotion) return;

      const last = lastPosRef.current;
      if (!last) {
        lastPosRef.current = { x, y };
        return;
      }

      const dx = x - last.x;
      const dy = y - last.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 48) return;

      const angle = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
      const side = stepRef.current % 2 === 0 ? -1 : 1;
      stepRef.current += 1;
      lastPosRef.current = { x, y };

      const perpX = (-dy / dist) * 5 * side;
      const perpY = (dx / dist) * 5 * side;
      const newId = idRef.current++;

      setPaws((prev) => [
        ...prev.slice(-6),
        { id: newId, x: x + perpX, y: y + perpY, angle },
      ]);

      const t = setTimeout(() => {
        setPaws((prev) => prev.filter((p) => p.id !== newId));
        timeouts.delete(t);
      }, 650);
      timeouts.add(t);
    }

    function handleMouseLeave() {
      if (cursorRef.current) {
        cursorRef.current.style.opacity = '0';
      }
    }

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', handleMouseLeave);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.documentElement.removeEventListener('mouseleave', handleMouseLeave);
      timeouts.forEach(clearTimeout);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="fixed inset-0 pointer-events-none z-[9999] overflow-hidden">
      {/* Fading paw trail */}
      {paws.map((paw) => (
        <svg
          key={paw.id}
          viewBox="0 0 24 24"
          fill="currentColor"
          className="fixed w-3.5 h-3.5 text-[#fde047]/80 animate-paw-fade drop-shadow-[0_0_5px_rgba(253,224,71,0.5)]"
          style={{
            left: 0,
            top: 0,
            transform: `translate3d(${paw.x}px, ${paw.y}px, 0) translate(-50%, -50%) rotate(${paw.angle}deg)`,
          }}
        >
          <ellipse cx="12" cy="15.5" rx="4.2" ry="3.4" />
          <circle cx="6.8" cy="10.4" r="1.7" />
          <circle cx="10.2" cy="7.9" r="1.8" />
          <circle cx="13.8" cy="7.9" r="1.8" />
          <circle cx="17.2" cy="10.4" r="1.7" />
        </svg>
      ))}

      {/* Main Cat Paw Cursor replacing the arrow */}
      <svg
        ref={cursorRef}
        viewBox="0 0 24 24"
        className="fixed w-6 h-6 opacity-0 will-change-transform drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]"
        style={STATIC_ORIGIN_STYLE}
      >
        <g
          ref={cursorGroupRef}
          fill="#fef3c7"
          stroke="#081c12"
          strokeWidth="1.5"
          strokeLinejoin="round"
        >
          <ellipse cx="12" cy="15.5" rx="4.4" ry="3.5" />
          <circle cx="6.5" cy="10.2" r="1.75" />
          <circle cx="10.1" cy="7.5" r="1.85" />
          <circle cx="13.9" cy="7.5" r="1.85" />
          <circle cx="17.5" cy="10.2" r="1.75" />
        </g>
      </svg>
    </div>
  );
}
