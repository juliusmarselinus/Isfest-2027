'use client';

import React from 'react';
import { COMPETITIONS_DATA, Competition } from '@/lib/competitions-data';
import CompetitionCard from './CompetitionCard';
import { Compass, Crosshair, MessageCircle } from 'lucide-react';

interface CompetitionSectionProps {
  onViewDetail: (comp: Competition) => void;
}

export default function CompetitionSection({ onViewDetail }: CompetitionSectionProps) {
  return (
    <section id="lomba" className="relative py-10 px-6 sm:px-8 lg:px-10 max-w-6xl mx-auto">
      {/* 2x2 Grid of 4 Competitions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-8 lg:gap-10 pt-4 sm:pt-0">
        {COMPETITIONS_DATA.map((comp, idx) => (
          <CompetitionCard
            key={comp.id}
            competition={comp}
            tagSide={idx % 2 === 0 ? 'left' : 'right'}
            onViewDetail={onViewDetail}
          />
        ))}
      </div>

      {/* Contact Person Section — Split by Sub-Category (Akademik vs Non-Akademik) */}
      <div className="mt-14 p-6 sm:p-8 rounded-xl border border-[#d49b28]/45 shadow-2xl relative overflow-hidden bg-[#0a120e]/88">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-right opacity-45 pointer-events-none"
          style={{ backgroundImage: 'url(/assets/admin/cabin-day.webp)' }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0a120e]/95 via-[#0a120e]/82 to-[#0a120e]/60 pointer-events-none"
        />

        <div className="relative z-10">
          <div className="mb-6">
            <div className="text-[10px] font-adventure font-bold text-[#f5b324] mb-1 uppercase tracking-[0.2em]">
              BUTUH BANTUAN?
            </div>
            <h4 className="font-adventure text-lg sm:text-xl text-[#fef3c7] mb-1">
              CONTACT PERSON TIAP KATEGORI
            </h4>
            <p className="text-xs text-[#d5e4da] font-medium">
              Ada pertanyaan seputar guidebook, aturan lomba, atau pendaftaran? Hubungi narahubung sesuai kategori lombamu.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* CP Akademik */}
            <div className="p-4 sm:p-5 rounded-xl bg-black/45 backdrop-blur-md border border-[#34d399]/35 flex flex-col justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#0f291c] border border-[#34d399]/40 text-[#86efac] text-[10px] font-bold tracking-wider mb-2">
                  <Compass className="w-3 h-3" />
                  <span>KATEGORI AKADEMIK</span>
                </div>
                <h5 className="font-adventure text-sm sm:text-base text-[#fff8ea] font-bold mb-1">
                  UI/UX &amp; Data Competition
                </h5>
                <p className="text-xs text-[#b7ccbe]">
                  Pertanyaan teknis case study, dataset, prototype, dan presentasi final.
                </p>
              </div>
              <a
                href="https://wa.me/6282110683255?text=Halo%20CP%20Akademik%20ISFEST%202027,%20saya%20ingin%20tanya%20seputar%20lomba%20UI/UX%20atau%20Data%20Competition"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-adventure font-black text-[#081c12] bg-[#f5b324] hover:bg-[#fcd34d] transition-colors shadow-md"
              >
                <MessageCircle className="w-4 h-4" />
                <span>HUBUNGI CP AKADEMIK</span>
              </a>
            </div>

            {/* CP Non-Akademik */}
            <div className="p-4 sm:p-5 rounded-xl bg-black/45 backdrop-blur-md border border-[#f59e0b]/40 flex flex-col justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#2c1b07] border border-[#f59e0b]/45 text-[#fcd34d] text-[10px] font-bold tracking-wider mb-2">
                  <Crosshair className="w-3 h-3" />
                  <span>KATEGORI NON-AKADEMIK</span>
                </div>
                <h5 className="font-adventure text-sm sm:text-base text-[#fff8ea] font-bold mb-1">
                  Mobile Legends &amp; Valorant
                </h5>
                <p className="text-xs text-[#b7ccbe]">
                  Pertanyaan seputar bracket, jadwal match, ID game, dan regulasi turnamen.
                </p>
              </div>
              <a
                href="https://wa.me/6282110683255?text=Halo%20CP%20Non-Akademik%20ISFEST%202027,%20saya%20ingin%20tanya%20seputar%20lomba%20Mobile%20Legends%20atau%20Valorant"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-adventure font-black text-[#081c12] bg-[#f5b324] hover:bg-[#fcd34d] transition-colors shadow-md"
              >
                <MessageCircle className="w-4 h-4" />
                <span>HUBUNGI CP NON-AKADEMIK</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
