'use client';

import React, { useState, useMemo } from 'react';
import { COMPETITIONS_DATA, Competition } from '@/lib/competitions-data';
import CompetitionCard from './CompetitionCard';
import { Search, Layers, Compass, Crosshair, Radio } from 'lucide-react';
import { AdventureBadgeIcon } from './AdventureSvg';

interface CompetitionSectionProps {
  onViewDetail: (comp: Competition) => void;
  onRegister: (comp: Competition) => void;
}

export default function CompetitionSection({ onViewDetail, onRegister }: CompetitionSectionProps) {
  const [activeTab, setActiveTab] = useState<'all' | 'academic' | 'esport'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredCompetitions = useMemo(() => {
    return COMPETITIONS_DATA.filter((comp) => {
      const matchesTab =
        activeTab === 'all'
          ? true
          : activeTab === 'academic'
          ? comp.categoryType === 'academic'
          : comp.categoryType === 'esport';

      const query = searchQuery.toLowerCase().trim();
      if (!query) return matchesTab;

      const matchesSearch =
        comp.title.toLowerCase().includes(query) ||
        comp.tagline.toLowerCase().includes(query) ||
        comp.subtitle.toLowerCase().includes(query) ||
        comp.overview.toLowerCase().includes(query);

      return matchesTab && matchesSearch;
    });
  }, [activeTab, searchQuery]);

  const academicCount = COMPETITIONS_DATA.filter((c) => c.categoryType === 'academic').length;
  const esportCount = COMPETITIONS_DATA.filter((c) => c.categoryType === 'esport').length;

  return (
    <section id="lomba" className="relative py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Category Bar & Search */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8 max-w-5xl mx-auto">
        {/* Category Tabs */}
        <div className="flex items-center gap-1.5 p-1.5 rounded-2xl border border-[#d49b28]/40 bg-[#0a120e]/80 backdrop-blur-md w-full md:w-auto overflow-x-auto hide-scrollbar shadow-xl">
          <button
            onClick={() => setActiveTab('all')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-adventure transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'all'
                ? 'bg-gradient-to-r from-[#fde047] to-[#f5b324] text-[#081c12] font-black shadow-[0_0_16px_rgba(245,179,36,0.35)]'
                : 'text-[#d5e4da] hover:text-[#fef3c7] hover:bg-white/5 font-bold'
            }`}
          >
            <Layers className={`w-3.5 h-3.5 ${activeTab === 'all' ? 'text-[#081c12]' : 'text-[#f5b324]'}`} />
            <span>Semua Trail ({COMPETITIONS_DATA.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('academic')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-adventure transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'academic'
                ? 'bg-gradient-to-r from-[#fde047] to-[#f5b324] text-[#081c12] font-black shadow-[0_0_16px_rgba(245,179,36,0.35)]'
                : 'text-[#c2dec7] hover:text-[#fef3c7] hover:bg-[#123d25]/60 font-bold'
            }`}
          >
            <Compass className={`w-3.5 h-3.5 ${activeTab === 'academic' ? 'text-[#081c12]' : 'text-[#f5b324]'}`} />
            <span>Akademik ({academicCount})</span>
          </button>

          <button
            onClick={() => setActiveTab('esport')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-adventure transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'esport'
                ? 'bg-gradient-to-r from-[#fde047] to-[#f5b324] text-[#081c12] font-black shadow-[0_0_16px_rgba(245,179,36,0.35)]'
                : 'text-[#c2dec7] hover:text-[#fef3c7] hover:bg-[#123d25]/60 font-bold'
            }`}
          >
            <Crosshair className={`w-3.5 h-3.5 ${activeTab === 'esport' ? 'text-[#081c12]' : 'text-[#f5b324]'}`} />
            <span>Non-Akademik ({esportCount})</span>
          </button>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-[#f5b324] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari cabang lomba..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-8 py-2.5 rounded-2xl text-xs text-[#f4ede0] placeholder-[#9ab3a3] border border-[#d49b28]/40 bg-[#0a120e]/80 backdrop-blur-md focus:outline-none focus:border-[#f5b324] focus:ring-2 focus:ring-[#f5b324]/30 shadow-xl font-medium"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#a4c8b2] hover:text-[#fde047]"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Grid Wanted Cards: 2x2 layout is balanced and handsome for 4 cards */}
      {filteredCompetitions.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
          {filteredCompetitions.map((comp) => (
            <CompetitionCard
              key={comp.id}
              competition={comp}
              onViewDetail={onViewDetail}
              onRegister={onRegister}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-14 px-6 rounded-2xl border border-[#d49b28]/45 bg-[#071a10]/90 backdrop-blur-md max-w-md mx-auto shadow-2xl">
          <Compass className="w-8 h-8 text-[#f5b324] mx-auto mb-2.5" />
          <p className="font-adventure font-bold text-[#fef3c7] text-sm mb-1">Tidak ada lomba yang sesuai pencarian.</p>
          <p className="text-xs text-[#a4c8b2] mb-4">Coba cari dengan kata kunci lain atau reset filter.</p>
          <button
            onClick={() => {
              setActiveTab('all');
              setSearchQuery('');
            }}
            className="px-5 py-2 rounded-xl text-xs font-adventure font-black text-[#081c12] bg-gradient-to-r from-[#fde047] to-[#f5b324] cursor-pointer shadow-md"
          >
            Tampilkan Semua Lomba
          </button>
        </div>
      )}

      {/* Contact Banner - Cabin Day Backdrop */}
      <div className="mt-14 max-w-5xl mx-auto p-6 sm:p-8 rounded-3xl border border-[#d49b28]/45 flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl relative overflow-hidden bg-[#0a120e]/85">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-right opacity-60 pointer-events-none"
          style={{ backgroundImage: 'url(/assets/admin/cabin-day.webp)' }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0a120e]/92 via-[#0a120e]/75 to-[#0a120e]/35 pointer-events-none"
        />
        <div className="relative z-10 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#12261b] border border-[#d49b28]/60 flex items-center justify-center shrink-0 shadow-inner">
            <Compass className="w-6 h-6 text-[#f5b324]" />
          </div>
          <div>
            <div className="text-[10px] font-adventure font-bold text-[#f5b324] mb-1 uppercase tracking-[0.2em]">
              BUTUH BANTUAN?
            </div>
            <h4 className="font-adventure text-base sm:text-lg text-[#fef3c7] mb-0.5">
              HUBUNGI PANITIA ISFEST 2027
            </h4>
            <p className="text-xs text-[#d5e4da] font-medium leading-relaxed">
              Ada pertanyaan seputar guidebook, aturan lomba, atau pendaftaran tim? Hubungi langsung narahubung kami.
            </p>
          </div>
        </div>

        <a
          href="https://wa.me/6282110683255?text=Halo%20Panitia%20ISFEST%202027,%20saya%20ingin%20tanya%20seputar%20lomba"
          target="_blank"
          rel="noopener noreferrer"
          className="relative z-10 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-xs font-adventure font-black text-[#081c12] bg-[#f5b324] hover:bg-[#fcd34d] transition-all shrink-0 cursor-pointer shadow-lg hover:scale-105"
        >
          <Radio className="w-4 h-4" />
          HUBUNGI VIA WHATSAPP
        </a>
      </div>
    </section>
  );
}
