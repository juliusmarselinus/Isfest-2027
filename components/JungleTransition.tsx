'use client';

import React from 'react';

/**
 * JungleTransition
 * Full-height scenic backdrop behind the Cabang Lomba section:
 * 1. Top Cloud Bank (awan) emerging right after the waterfall rain
 * 2. Layered Rolling Hills (bukit berlapis)
 * 3. Winding S-Curve River (sungai meliuk-liuk seperti S) flowing all the way down behind the cards
 */
export default function JungleTransition() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none select-none overflow-hidden"
    >
      {/* ── SKY / CLOUD TO VALLEY BASE GRADIENT ── */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(16,48,32,0.75) 0%, #0d2b1d 22%, #081c12 78%, #081c12 100%)',
        }}
      />

      {/* ── TOP CLOUD BANK ("AWAN") ── */}
      <div
        className="absolute inset-x-0 top-0 h-[340px]"
        style={{
          background:
            'radial-gradient(ellipse 60% 48% at 24% 28%, rgba(220,248,238,0.22) 0%, transparent 72%), radial-gradient(ellipse 65% 50% at 76% 32%, rgba(210,244,234,0.20) 0%, transparent 72%), radial-gradient(ellipse 50% 40% at 50% 22%, rgba(236,253,248,0.24) 0%, transparent 70%)',
          filter: 'blur(22px)',
          animation: 'mistDriftLeft 20s ease-in-out infinite',
        }}
      />
      <div
        className="absolute inset-x-0 top-8 h-[280px]"
        style={{
          background:
            'radial-gradient(ellipse 55% 42% at 62% 38%, rgba(200,240,226,0.16) 0%, transparent 72%), radial-gradient(ellipse 50% 38% at 32% 44%, rgba(190,235,218,0.14) 0%, transparent 72%)',
          filter: 'blur(26px)',
          animation: 'mistDriftRight 24s ease-in-out infinite',
          animationDelay: '-6s',
        }}
      />

      {/* ── LAYERED HILLS & WINDING S-CURVE RIVER SVG ── */}
      <svg
        viewBox="0 0 1440 1200"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full"
        style={{ display: 'block' }}
      >
        <defs>
          <linearGradient id="hillFar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1c5639" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#0d2b1d" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id="hillMid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#14422b" />
            <stop offset="100%" stopColor="#0a2417" />
          </linearGradient>
          <linearGradient id="hillNear" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0e2f1e" />
            <stop offset="65%" stopColor="#081c12" />
            <stop offset="100%" stopColor="#081c12" />
          </linearGradient>

          {/* Winding S-curve river gradient */}
          <linearGradient id="sRiverWater" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor="#a7ece4" stopOpacity="0" />
            <stop offset="10%"  stopColor="#68cbc0" stopOpacity="0.52" />
            <stop offset="42%"  stopColor="#349a8e" stopOpacity="0.46" />
            <stop offset="76%"  stopColor="#1b6158" stopOpacity="0.36" />
            <stop offset="100%" stopColor="#081c12" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="sRiverCurrent" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor="#e0fbf8" stopOpacity="0" />
            <stop offset="14%"  stopColor="#bdf4ee" stopOpacity="0.32" />
            <stop offset="55%"  stopColor="#6ed6ca" stopOpacity="0.18" />
            <stop offset="92%"  stopColor="#081c12" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="crestGlow" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%"   stopColor="#f5b324" stopOpacity="0.03" />
            <stop offset="50%"  stopColor="#9ae0b6" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#f5b324" stopOpacity="0.03" />
          </linearGradient>

          <filter id="sRiverGlow" x="-15%" y="-5%" width="130%" height="110%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* ── 1. DISTANT HILLS (BUKIT JAUH) ── */}
        <path
          d="M0,120 C180,65 360,88 530,155 C630,195 700,220 770,228 L770,520 L0,520 Z"
          fill="url(#hillFar)"
        />
        <path
          d="M1440,105 C1240,60 1060,92 890,165 C810,200 740,225 680,235 L680,520 L1440,520 Z"
          fill="url(#hillFar)"
        />

        {/* ── 2. MID HILLS (BUKIT TENGAH MENGAPIT KELOKAN) ── */}
        <path
          d="M0,260 C170,220 350,245 520,315 C645,365 735,392 840,395 C710,455 560,490 420,540 L0,580 Z"
          fill="url(#hillMid)"
        />
        <path
          d="M0,260 C170,220 350,245 520,315 C645,365 735,392 840,395"
          fill="none"
          stroke="url(#crestGlow)"
          strokeWidth="2.5"
        />

        <path
          d="M1440,340 C1250,310 1070,350 920,425 C775,498 630,545 480,575 L1440,660 Z"
          fill="url(#hillMid)"
        />
        <path
          d="M1440,340 C1250,310 1070,350 920,425 C775,498 630,545 480,575"
          fill="none"
          stroke="url(#crestGlow)"
          strokeWidth="2.5"
        />

        {/* ── 3. WINDING S-CURVE RIVER (MELIUK-LIUK SEPERTI S SAMPAI KE AREA LOMBA) ── */}
        {/* River dark bed */}
        <path
          d="
            M 630,90
            C 665,180  945,235  990,340
            C 1035,445  470,510  405,645
            C 345,770  850,860  910,990
            C 955,1090  740,1155  660,1200
            L 815,1200
            C 880,1150  1080,1080  1025,975
            C 955,835  480,750  535,640
            C 595,525  1125,455  1075,332
            C 1030,222  795,165  775,90
            Z
          "
          fill="#07221d"
          opacity="0.72"
        />

        {/* Main S-curve water */}
        <path
          d="
            M 652,90
            C 685,180  955,235  995,340
            C 1038,448  490,515  428,645
            C 372,764  862,856  920,990
            C 962,1088  758,1155  682,1200
            L 786,1200
            C 848,1150  1045,1082  995,978
            C 932,844  465,752  515,640
            C 572,518  1095,452  1052,334
            C 1010,222  772,166  754,90
            Z
          "
          fill="url(#sRiverWater)"
          filter="url(#sRiverGlow)"
        />

        {/* Inner flowing shimmer */}
        <path
          d="
            M 686,90
            C 716,180  962,238  1000,340
            C 1035,442  518,518  462,645
            C 412,758  880,854  936,990
            C 972,1082  778,1152  710,1200
            L 754,1200
            C 815,1152  1005,1082  965,982
            C 906,846  458,754  500,642
            C 552,518  1065,446  1026,336
            C 988,226  744,168  726,90
            Z
          "
          fill="url(#sRiverCurrent)"
          style={{ animation: 'waterShimmer 4.5s ease-in-out infinite' }}
        />

        {/* Water ripples along every bend */}
        <ellipse cx="835" cy="220" rx="44" ry="8" fill="rgba(210,247,243,0.16)" transform="rotate(24,835,220)"   style={{ animation: 'waterShimmer 3.6s ease-in-out infinite' }} />
        <ellipse cx="975" cy="365" rx="48" ry="8" fill="rgba(210,247,243,0.15)" transform="rotate(-18,975,365)"  style={{ animation: 'waterShimmer 4.1s ease-in-out infinite', animationDelay: '-1.2s' }} />
        <ellipse cx="640" cy="515" rx="52" ry="9" fill="rgba(210,247,243,0.14)" transform="rotate(-24,640,515)"  style={{ animation: 'waterShimmer 3.8s ease-in-out infinite', animationDelay: '-2.1s' }} />
        <ellipse cx="482" cy="675" rx="44" ry="8" fill="rgba(210,247,243,0.14)" transform="rotate(22,482,675)"   style={{ animation: 'waterShimmer 4.3s ease-in-out infinite', animationDelay: '-0.8s' }} />
        <ellipse cx="790" cy="875" rx="48" ry="8" fill="rgba(210,247,243,0.12)" transform="rotate(20,790,875)"   style={{ animation: 'waterShimmer 3.9s ease-in-out infinite', animationDelay: '-1.7s' }} />
        <ellipse cx="915" cy="1035" rx="40" ry="7" fill="rgba(210,247,243,0.10)" transform="rotate(-26,915,1035)" style={{ animation: 'waterShimmer 4.4s ease-in-out infinite', animationDelay: '-0.5s' }} />

        {/* ── 4. FOREGROUND VALLEY RIDGES (BUKIT DEPAN) ── */}
        <path
          d="M0,485 C130,455 260,485 375,555 C445,598 460,660 445,730 C410,840 310,950 220,1040 L0,1040 Z"
          fill="url(#hillNear)"
          opacity="0.92"
        />
        <path
          d="M1440,540 C1280,520 1120,560 985,640 C860,715 760,790 660,840 C790,890 930,940 1050,1010 L1440,1080 Z"
          fill="url(#hillNear)"
          opacity="0.88"
        />

        {/* Mossy boulders along riverbanks */}
        <ellipse cx="988" cy="395" rx="34" ry="14" fill="#113824" />
        <ellipse cx="430" cy="645" rx="38" ry="16" fill="#0f3220" />
        <ellipse cx="520" cy="680" rx="22" ry="10" fill="#0b2618" />
        <ellipse cx="935" cy="960" rx="32" ry="14" fill="#0e2c1c" />
      </svg>

      {/* ── FIREFLIES ── */}
      {PARTICLES.map((p) => (
        <div
          key={p.id}
          className="absolute rounded-full"
          style={{
            left: p.left,
            top: p.top,
            width: p.size,
            height: p.size,
            background: p.gold ? 'rgba(245,179,36,0.8)' : 'rgba(180,235,205,0.6)',
            boxShadow: p.gold
              ? '0 0 8px 2px rgba(245,179,36,0.45)'
              : '0 0 6px 2px rgba(180,235,205,0.3)',
            filter: 'blur(0.4px)',
            animation: `fireflyFloat ${p.duration} ease-in-out infinite`,
            animationDelay: p.delay,
          }}
        />
      ))}

      {/* ── BOTTOM FADE INTO #081c12 ── */}
      <div
        className="absolute inset-x-0 bottom-0 h-36"
        style={{
          background: 'linear-gradient(180deg, transparent 0%, #081c12 100%)',
        }}
      />
    </div>
  );
}

const PARTICLES = [
  { id: 1,  left: '10%', top: '18%', size: 4, gold: false, duration: '6.2s', delay: '0s'    },
  { id: 2,  left: '22%', top: '34%', size: 3, gold: true,  duration: '7.8s', delay: '-2s'   },
  { id: 3,  left: '34%', top: '22%', size: 3, gold: false, duration: '5.5s', delay: '-1.3s' },
  { id: 4,  left: '48%', top: '42%', size: 4, gold: true,  duration: '8.4s', delay: '-4s'   },
  { id: 5,  left: '64%', top: '26%', size: 3, gold: false, duration: '6.9s', delay: '-0.7s' },
  { id: 6,  left: '74%', top: '52%', size: 4, gold: true,  duration: '7.1s', delay: '-3.1s' },
  { id: 7,  left: '84%', top: '30%', size: 3, gold: false, duration: '5.8s', delay: '-1.8s' },
  { id: 8,  left: '16%', top: '64%', size: 4, gold: true,  duration: '8.0s', delay: '-5s'   },
  { id: 9,  left: '56%', top: '74%', size: 3, gold: false, duration: '6.5s', delay: '-2.4s' },
  { id: 10, left: '88%', top: '70%', size: 4, gold: true,  duration: '7.4s', delay: '-0.5s' },
];
