'use client';

import React from 'react';

/**
 * JungleTransition
 * A decorative divider between the parallax hero and the Lomba Cards section.
 * Renders an organic SVG jungle-floor silhouette (roots, ferns, ground)
 * layered with animated mist and drifting particles so the hero scenery
 * "lands" naturally instead of cutting to a solid dark block.
 */
export default function JungleTransition() {
  return (
    <div
      aria-hidden="true"
      className="relative w-full pointer-events-none select-none overflow-hidden"
      style={{ height: 220, marginTop: -2, background: 'transparent' }}
    >
      {/* ── GRADIENT BACKDROP: hero curtain colour → section bg ── */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, #081c12 0%, rgba(8,28,18,0.82) 48%, #081c12 100%)',
        }}
      />

      {/* ── MIST LAYER 1 (slow drift left) ── */}
      <div
        className="absolute inset-x-0"
        style={{
          top: 10,
          height: 110,
          background:
            'radial-gradient(ellipse 90% 60% at 30% 50%, rgba(180,220,190,0.09) 0%, transparent 70%)',
          animation: 'mistDriftLeft 18s ease-in-out infinite',
        }}
      />

      {/* ── MIST LAYER 2 (slow drift right) ── */}
      <div
        className="absolute inset-x-0"
        style={{
          top: 20,
          height: 100,
          background:
            'radial-gradient(ellipse 80% 55% at 70% 50%, rgba(160,210,180,0.07) 0%, transparent 70%)',
          animation: 'mistDriftRight 22s ease-in-out infinite',
          animationDelay: '-7s',
        }}
      />

      {/* ── GOLD GOD-RAY SHIMMER ── */}
      <div
        className="absolute left-1/2"
        style={{
          top: 0,
          width: 2,
          height: 160,
          transform: 'translateX(-50%) rotate(-8deg)',
          background:
            'linear-gradient(180deg, rgba(245,179,36,0.10) 0%, rgba(245,179,36,0.03) 60%, transparent 100%)',
          filter: 'blur(8px)',
          animation: 'mistDriftLeft 12s ease-in-out infinite',
          animationDelay: '-3s',
        }}
      />
      <div
        className="absolute left-1/2"
        style={{
          top: 0,
          width: 2,
          height: 130,
          transform: 'translateX(calc(-50% + 60px)) rotate(5deg)',
          background:
            'linear-gradient(180deg, rgba(245,179,36,0.07) 0%, transparent 100%)',
          filter: 'blur(10px)',
          animation: 'mistDriftRight 15s ease-in-out infinite',
          animationDelay: '-9s',
        }}
      />

      {/* ── FIREFLY PARTICLES ── */}
      {PARTICLES.map((p) => (
        <div
          key={p.id}
          className="absolute rounded-full"
          style={{
            left: p.left,
            top: p.top,
            width: p.size,
            height: p.size,
            background: p.gold
              ? 'rgba(245,179,36,0.75)'
              : 'rgba(180,230,200,0.55)',
            boxShadow: p.gold
              ? '0 0 6px 2px rgba(245,179,36,0.4)'
              : '0 0 5px 2px rgba(180,230,200,0.3)',
            filter: 'blur(0.5px)',
            animation: `fireflyFloat ${p.duration} ease-in-out infinite`,
            animationDelay: p.delay,
          }}
        />
      ))}

      {/* ── SVG JUNGLE FLOOR SILHOUETTE ── */}
      {/*
        Two layers of organic SVG paths:
          1. Back layer (slightly lighter #0d2416) — distant roots & ferns
          2. Front layer (#081c12) — close foreground roots & ground
        Together they create a convincing jungle-floor depth.
      */}
      <svg
        viewBox="0 0 1440 220"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full"
        style={{ display: 'block' }}
      >
        {/* ── BACK FOLIAGE (mid-ground roots & hanging ferns) ── */}
        <path
          d="
            M0,160
            C40,145 65,118 95,100
            C108,92 115,80 130,72
            C142,65 148,55 158,52
            C165,50 170,54 175,60
            C180,67 182,78 190,85
            C200,94 212,95 222,88
            C232,81 236,68 246,60
            C258,51 268,48 278,52
            C292,58 296,74 304,82
            C312,90 320,92 330,88
            C340,84 345,74 356,68
            C368,62 376,60 388,62
            C400,65 406,74 416,80
            C428,87 437,88 448,84
            C460,80 464,70 476,64
            C488,58 496,56 508,60
            C522,65 528,78 538,86
            C550,95 560,96 572,90
            C582,85 586,74 598,68
            C610,62 618,60 630,64
            C644,69 648,80 660,86
            C672,92 682,91 694,85
            C706,79 710,68 722,62
            C734,56 744,56 756,60
            C768,65 774,76 784,82
            C796,89 806,89 818,84
            C830,79 834,68 846,62
            C860,56 870,56 882,60
            C896,65 902,78 912,84
            C924,91 934,90 946,84
            C958,78 962,66 974,60
            C988,54 998,55 1010,60
            C1024,66 1030,80 1040,86
            C1050,92 1060,90 1072,84
            C1082,78 1086,67 1098,62
            C1110,57 1120,57 1132,62
            C1144,67 1148,78 1158,84
            C1170,91 1182,90 1194,84
            C1206,78 1208,66 1218,60
            C1232,53 1248,56 1260,64
            C1274,73 1278,88 1290,96
            C1302,105 1316,106 1328,98
            C1340,91 1346,78 1360,70
            C1374,63 1388,62 1400,68
            C1414,75 1420,88 1432,96
            C1438,100 1440,102 1440,110
            L1440,220 L0,220 Z
          "
          fill="#0a2016"
        />

        {/* ── MID FERN FRONDS (decorative accent arches) ── */}
        {/* Left fern */}
        <path
          d="M60,160 Q30,120 10,95 Q5,80 20,88 Q40,100 55,130 Q68,155 60,160Z"
          fill="#0d2a1a"
        />
        <path
          d="M55,165 Q20,135 0,115 L0,165Z"
          fill="#0d2a1a"
        />
        {/* Right fern */}
        <path
          d="M1380,158 Q1410,118 1432,93 Q1438,78 1422,86 Q1402,98 1388,128 Q1375,153 1380,158Z"
          fill="#0d2a1a"
        />
        <path
          d="M1385,163 Q1420,133 1440,113 L1440,163Z"
          fill="#0d2a1a"
        />

        {/* Centre accent root */}
        <path
          d="M690,140 Q700,105 718,88 Q726,80 724,92 Q720,108 714,128 Q706,150 690,140Z"
          fill="#0d2a1a"
        />

        {/* ── FRONT GROUND (close foreground roots, solid bg colour) ── */}
        <path
          d="
            M0,185
            C18,172 36,158 56,148
            C70,141 80,135 94,130
            C110,124 118,118 130,114
            C144,110 152,112 160,120
            C170,130 172,142 184,150
            C198,159 212,158 224,150
            C238,141 240,128 254,120
            C268,112 280,110 292,114
            C308,120 314,134 326,142
            C340,151 354,152 366,144
            C380,136 382,122 396,114
            C410,106 424,106 436,112
            C452,120 456,136 468,144
            C482,153 496,152 508,144
            C522,136 524,122 538,114
            C552,106 566,106 578,112
            C594,120 598,136 610,144
            C624,153 638,152 650,144
            C664,136 666,122 680,114
            C694,106 708,107 720,114
            C736,122 740,138 752,146
            C766,155 780,154 792,146
            C806,138 808,124 822,116
            C836,108 850,109 862,116
            C878,124 882,140 894,148
            C908,157 922,156 934,148
            C948,140 950,126 964,118
            C978,110 992,110 1004,116
            C1020,124 1024,140 1036,148
            C1050,157 1064,156 1076,148
            C1090,140 1092,126 1106,118
            C1120,110 1134,110 1146,116
            C1162,124 1166,140 1178,148
            C1192,157 1206,156 1218,148
            C1232,140 1234,124 1248,116
            C1264,108 1280,110 1294,118
            C1310,127 1316,144 1330,152
            C1346,161 1362,160 1374,150
            C1388,140 1394,124 1408,116
            C1420,109 1432,110 1440,116
            L1440,220 L0,220 Z
          "
          fill="#081c12"
        />

        {/* ── FRONT ROOT DETAILS ── */}
        {/* Far-left root curl */}
        <path
          d="M0,195 Q22,170 48,158 Q62,152 56,164 Q44,178 28,192 Q14,204 0,210Z"
          fill="#081c12"
        />
        {/* Far-right root curl */}
        <path
          d="M1440,193 Q1418,168 1392,156 Q1378,150 1384,162 Q1396,176 1412,190 Q1426,202 1440,208Z"
          fill="#081c12"
        />
        {/* Centre left root */}
        <path
          d="M480,185 Q496,162 518,152 Q530,146 526,158 Q518,172 506,182 Q494,192 480,185Z"
          fill="#0a2016"
          opacity="0.7"
        />
        {/* Centre right root */}
        <path
          d="M960,183 Q976,160 998,150 Q1010,144 1006,156 Q998,170 986,180 Q974,190 960,183Z"
          fill="#0a2016"
          opacity="0.7"
        />

        {/* ── GOLD SHIMMER SPEC ON GROUND ── */}
        <ellipse cx="720" cy="210" rx="180" ry="6" fill="rgba(245,179,36,0.04)" />
        <ellipse cx="360" cy="215" rx="90" ry="4" fill="rgba(245,179,36,0.03)" />
        <ellipse cx="1080" cy="215" rx="90" ry="4" fill="rgba(245,179,36,0.03)" />
      </svg>

      {/* ── BOTTOM FADE to solid #081c12 ── */}
      <div
        className="absolute inset-x-0 bottom-0 h-10"
        style={{
          background: 'linear-gradient(180deg, transparent 0%, #081c12 100%)',
        }}
      />
    </div>
  );
}

/* ── Particle data ── */
const PARTICLES = [
  { id: 1,  left: '8%',  top: '30%', size: 4, gold: false, duration: '6.2s', delay: '0s'    },
  { id: 2,  left: '15%', top: '55%', size: 3, gold: true,  duration: '7.8s', delay: '-2s'   },
  { id: 3,  left: '23%', top: '25%', size: 3, gold: false, duration: '5.5s', delay: '-1.3s' },
  { id: 4,  left: '34%', top: '45%', size: 4, gold: true,  duration: '8.4s', delay: '-4s'   },
  { id: 5,  left: '45%', top: '20%', size: 3, gold: false, duration: '6.9s', delay: '-0.7s' },
  { id: 6,  left: '52%', top: '60%', size: 4, gold: true,  duration: '7.1s', delay: '-3.1s' },
  { id: 7,  left: '60%', top: '35%', size: 3, gold: false, duration: '5.8s', delay: '-1.8s' },
  { id: 8,  left: '71%', top: '50%', size: 4, gold: true,  duration: '8.0s', delay: '-5s'   },
  { id: 9,  left: '80%', top: '22%', size: 3, gold: false, duration: '6.5s', delay: '-2.4s' },
  { id: 10, left: '89%', top: '62%', size: 4, gold: true,  duration: '7.4s', delay: '-0.5s' },
  { id: 11, left: '94%', top: '40%', size: 3, gold: false, duration: '5.9s', delay: '-3.7s' },
];
