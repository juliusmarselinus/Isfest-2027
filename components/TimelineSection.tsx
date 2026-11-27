'use client';

import React from 'react';
import { FESTIVAL_TIMELINE } from '@/lib/competitions-data';
import { Calendar } from 'lucide-react';
import { AdventureBadgeIcon } from './AdventureSvg';

export default function TimelineSection() {
  return (
    <section id="linimasa" className="relative py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-14">
        <div className="inline-block mb-3">
          <span className="text-xs font-semibold px-3.5 py-1 rounded-full flex items-center gap-1.5 bg-[#0a2317] border border-[#d49b28] text-[#f5b324] shadow-md">
            <AdventureBadgeIcon className="w-3.5 h-3.5 text-[#f5b324]" />
            <span className="font-bold tracking-wider uppercase">JADWAL & PETA EKSPEDISI 2027</span>
          </span>
        </div>
        <h2 className="font-adventure text-3xl sm:text-5xl text-[#fff8ea] font-black tracking-wide mb-3 drop-shadow-sm">
          LINIMASA EKSPEDISI ISFEST 2027
        </h2>
        <p className="text-[#cbdad0] font-medium text-sm sm:text-base leading-relaxed">
          Catat pos-pos penting dalam perjalanan penjelajahan teknologi Anda. Jangan sampai tim Anda tertinggal
          pada babak krusial kompetisi.
        </p>
      </div>

      {/* Timeline Steps */}
      <div className="relative max-w-4xl mx-auto">
        {/* Vertical Center Wooden Trail Line */}
        <div className="hidden md:block absolute left-1/2 top-4 bottom-4 -translate-x-1/2 w-1.5 bg-gradient-to-b from-[#be592e] via-[#8e3e1b] to-[#28150d] shadow-md rounded-full" />

        <div className="space-y-8">
          {FESTIVAL_TIMELINE.map((item, index) => {
            const isEven = index % 2 === 0;

            return (
              <div
                key={item.phase}
                className={`relative flex flex-col md:flex-row items-center gap-6 ${
                  isEven ? 'md:flex-row-reverse' : ''
                }`}
              >
                {/* Content Wooden Box */}
                <div className="w-full md:w-1/2">
                  <div
                    className={`relative p-5 rounded-2xl wanted-card transition-all duration-300 ${
                      item.highlight
                        ? 'border-[#be592e] shadow-2xl ring-2 ring-[#d99951]'
                        : 'border-[#be592e]'
                    }`}
                  >
                    <div className="brass-pin pin-tl" />
                    <div className="brass-pin pin-tr" />
                    <div className="brass-pin pin-bl" />
                    <div className="brass-pin pin-br" />

                    <div className="rope-border p-3.5 bg-[#f5ecdd] rounded-xl">
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="font-cowboy text-xs text-[#fdfaf4] px-2 py-0.5 rounded bg-[#be592e] border border-[#28150d]">
                          POS {item.phase}
                        </span>
                        <span className="font-cowboy text-[11px] text-[#28150d] font-bold flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-[#be592e]" />
                          <span>{item.date}</span>
                        </span>
                      </div>

                      <h3 className="font-cowboy text-base sm:text-lg text-[#28150d] mb-1.5 leading-snug">
                        {item.title}
                      </h3>
                      <p className="text-xs text-[#5c3a21] leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Central Pin Horseshoe / Badge with Sheriff Badge SVG */}
                <div className="hidden md:flex w-10 h-10 rounded-full bg-[#081c12] border-2 border-[#d49b28] items-center justify-center text-[#f5b324] shadow-xl z-10">
                  <AdventureBadgeIcon className="w-5 h-5" />
                </div>

                {/* Spacer */}
                <div className="hidden md:block w-1/2" />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
