'use client';

import React, { useId } from 'react';

interface TropicalLeafSvgProps {
  className?: string;
  style?: React.CSSProperties;
  variant?: 'sunlit' | 'mid' | 'deep';
}

const PALETTES = {
  sunlit: {
    lightTop: '#d9f99d',
    lightMid: '#84cc16',
    lightEdge: '#4d7c0f',
    darkTop: '#365314',
    darkMid: '#166534',
    darkEdge: '#0a2e1a',
    ribLight: '#ecfccb',
    ribDark: '#65a30d',
  },
  mid: {
    lightTop: '#bef264',
    lightMid: '#65a30d',
    lightEdge: '#3f6212',
    darkTop: '#15803d',
    darkMid: '#14532d',
    darkEdge: '#072414',
    ribLight: '#d9f99d',
    ribDark: '#4d7c0f',
  },
  deep: {
    lightTop: '#a3e635',
    lightMid: '#4d7c0f',
    lightEdge: '#1e4620',
    darkTop: '#166534',
    darkMid: '#0f3d24',
    darkEdge: '#061c10',
    ribLight: '#bef264',
    ribDark: '#365314',
  },
};

/**
 * Illustrated tropical banana leaf SVG with split notched edges,
 * curved midrib, two-tone sunlit/shadow shading, and painterly halftone texture.
 */
export default function TropicalLeafSvg({
  className = '',
  style,
  variant = 'sunlit',
}: TropicalLeafSvgProps) {
  const uid = useId().replace(/:/g, '');
  const p = PALETTES[variant];

  return (
    <svg
      viewBox="0 0 500 560"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={style}
      aria-hidden="true"
    >
      <defs>
        {/* Sunlit left half gradient */}
        <linearGradient id={`${uid}-light`} x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0%" stopColor={p.lightTop} />
          <stop offset="55%" stopColor={p.lightMid} />
          <stop offset="100%" stopColor={p.lightEdge} />
        </linearGradient>

        {/* Deep shadow right half gradient */}
        <linearGradient id={`${uid}-dark`} x1="0.2" y1="0" x2="0.9" y2="1">
          <stop offset="0%" stopColor={p.darkTop} />
          <stop offset="50%" stopColor={p.darkMid} />
          <stop offset="100%" stopColor={p.darkEdge} />
        </linearGradient>

        {/* Central midrib / stem gradient */}
        <linearGradient id={`${uid}-rib`} x1="1" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={p.ribLight} />
          <stop offset="65%" stopColor={p.ribDark} />
          <stop offset="100%" stopColor={p.darkEdge} />
        </linearGradient>

        {/* Subtle comic/painterly halftone dot pattern */}
        <pattern
          id={`${uid}-dots`}
          width="10"
          height="10"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(28)"
        >
          <circle cx="3" cy="3" r="1.4" fill="#081c12" fillOpacity="0.14" />
        </pattern>

        {/* Drop shadow for 3D overlap */}
        <filter id={`${uid}-shadow`} x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="14" stdDeviation="16" floodColor="#041009" floodOpacity="0.65" />
        </filter>
      </defs>

      <g filter={`url(#${uid}-shadow)`}>
        {/* ── SUNLIT LEFT BLADE (with characteristic banana-leaf notches) ── */}
        <path
          d="
            M 95,468
            C 72,425  62,368  70,315
            L 106,332
            L 76,292
            C 86,232  112,175  145,134
            L 176,162
            L 158,118
            C 198,74  252,44  304,36
            L 312,72
            L 326,34
            C 374,29  422,36  456,56
            C 420,96  340,165  265,248
            C 190,330  132,412  95,468
            Z
          "
          fill={`url(#${uid}-light)`}
        />

        {/* ── SHADOW RIGHT BLADE (with deep emerald painterly tones & splits) ── */}
        <path
          d="
            M 456,56
            C 476,82  470,136  442,188
            L 382,178
            L 432,208
            C 402,268  352,334  296,386
            L 252,356
            L 282,400
            C 228,444  162,464  112,468
            C 146,410  202,332  274,250
            C 344,170  418,100  456,56
            Z
          "
          fill={`url(#${uid}-dark)`}
        />

        {/* ── PAINTERLY VEIN BRUSH STROKES ── */}
        <g opacity="0.28" stroke={p.ribLight} strokeWidth="2.5" strokeLinecap="round" fill="none">
          <path d="M 142,382 Q 112,340 88,318" />
          <path d="M 192,315 Q 146,268 112,240" />
          <path d="M 248,248 Q 198,195 162,168" />
          <path d="M 312,180 Q 266,120 228,88" />
          <path d="M 378,120 Q 346,74 322,48" />
        </g>

        <g opacity="0.24" stroke="#04120a" strokeWidth="4" strokeLinecap="round" fill="none">
          <path d="M 188,358 Q 238,378 278,392" />
          <path d="M 242,292 Q 305,310 356,312" />
          <path d="M 302,222 Q 368,236 418,228" />
          <path d="M 366,148 Q 418,154 452,140" />
        </g>

        {/* ── HALFTONE TEXTURE ACCENT OVERLAY ── */}
        <path
          d="
            M 95,468
            C 72,425  62,368  70,315
            L 106,332
            L 76,292
            C 86,232  112,175  145,134
            L 176,162
            L 158,118
            C 198,74  252,44  304,36
            L 312,72
            L 326,34
            C 374,29  422,36  456,56
            C 476,82  470,136  442,188
            L 382,178
            L 432,208
            C 402,268  352,334  296,386
            L 252,356
            L 282,400
            C 228,444  162,464  112,468
            Z
          "
          fill={`url(#${uid}-dots)`}
        />

        {/* ── CURVED CENTRAL MIDRIB & STEM ── */}
        <path
          d="
            M 66,544
            C 72,504  84,468  104,432
            C 146,356  214,274  284,200
            C 350,130  410,80  456,56
            C 414,88  358,142  294,212
            C 226,286  162,368  118,446
            C 98,482  88,514  84,548
            Z
          "
          fill={`url(#${uid}-rib)`}
        />

        {/* Crisp sunlit rim on left edge of midrib */}
        <path
          d="M 74,536 C 88,468 158,348 286,204 C 350,132 408,82 448,60"
          fill="none"
          stroke={p.ribLight}
          strokeOpacity="0.6"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
