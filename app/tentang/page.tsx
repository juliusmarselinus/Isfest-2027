'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import RegistrationModal from '@/components/RegistrationModal';
import { CompassIcon, AdventureBadgeIcon, JungleLeafIcon, ScrollMapIcon } from '@/components/AdventureSvg';
import { Compass, Sparkles, MapPin, Award, Users, ChevronRight, Target } from 'lucide-react';

export default function TentangPage() {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#081c12] text-[#f4ede0]">
      <Navbar onRegisterClick={() => setModalOpen(true)} />

      <main className="flex-1 pt-28 pb-16 px-4 max-w-5xl mx-auto w-full">
        {/* Hero Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#164e2d]/60 border border-[#d49b28]/60 text-xs text-[#f5b324] font-semibold mb-4">
            <CompassIcon className="w-4 h-4 text-[#f5b324]" />
            <span>KABINET HIMSI UMN 2026/2027</span>
          </div>
          <h1 className="font-adventure text-3xl sm:text-5xl font-black text-[#fff8ea] tracking-tight mb-4 drop-shadow-md">
            TENTANG <span className="text-[#f5b324]">ISFEST 2027</span>
          </h1>
          <p className="max-w-2xl mx-auto text-sm sm:text-base text-[#cfdfd2] leading-relaxed">
            Information System Festival (ISFEST) 2027 adalah festival teknologi tahunan bergengsi 
            yang diselenggarakan oleh Program Studi Sistem Informasi Universitas Multimedia Nusantara, 
            mengusung tema besar ekspedisi rimba digital layaknya petualangan legendaris Jumanji.
          </p>
        </div>

        {/* Mascot & Theme Spotlight Card */}
        <div className="relative mb-14 rounded-3xl p-6 sm:p-10 border-2 border-[#d49b28]/70 bg-gradient-to-br from-[#0e3321] via-[#092216] to-[#06170f] shadow-2xl overflow-hidden">
          {/* Subtle background glow */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-[#23653b]/20 rounded-full blur-3xl pointer-events-none" />
          
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center relative z-10">
            {/* Mascot Image */}
            <div className="md:col-span-5 flex flex-col items-center text-center">
              <div className="relative w-52 h-64 sm:w-60 sm:h-72 drop-shadow-[0_20px_30px_rgba(0,0,0,0.8)] hover:scale-105 transition-transform duration-300">
                <Image
                  src="/assets/adventure/cat-mascot.webp"
                  alt="Maskot Ekspedisi ISFEST 2027"
                  fill
                  className="object-contain"
                  priority
                />
              </div>
              <div className="mt-4 px-4 py-1.5 rounded-full bg-[#164e2d] border border-[#f5b324] text-xs font-bold text-[#fef08a] flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-[#f5b324]" />
                <span>Maskot Resmi: Kiko sang Navigator Rimba</span>
              </div>
            </div>

            {/* Description */}
            <div className="md:col-span-7 space-y-4">
              <div className="inline-block px-3 py-1 rounded bg-[#f5b324]/20 border border-[#f5b324]/50 text-xs text-[#f5b324] font-bold">
                NARASI PETUALANGAN
              </div>
              <h2 className="font-adventure text-2xl sm:text-3xl font-black text-[#fff8ea]">
                The Great Digital Expedition
              </h2>
              <p className="text-xs sm:text-sm text-[#cbdad0] leading-relaxed">
                Di era digital yang lebat dan penuh misteri, setiap mahasiswa ditantang untuk menjadi 
                penjelajah tangguh. Dari memetakan desain antarmuka purba (UI/UX Cartographer), menambang 
                wawasan data berharga di gua analitik (Data Mining Prospector), hingga berjuang bersama regu 
                dalam arena e-sports bertegangan tinggi.
              </p>
              <p className="text-xs sm:text-sm text-[#cbdad0] leading-relaxed">
                Kiko, sang kucing penjelajah berkebaya petualang hijau lumut dan bros safir penunjuk arah, 
                siap memandu para kontingen melintasi rintangan dan menggapai kejayaan di panggung nasional!
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <div className="px-3 py-1.5 rounded-lg bg-[#0a2317] border border-[#1c5535] text-xs text-[#fef08a] font-semibold flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-[#f5b324]" />
                  <span>Total Hadiah Rp 21.000.000+</span>
                </div>
                <div className="px-3 py-1.5 rounded-lg bg-[#0a2317] border border-[#1c5535] text-xs text-[#fef08a] font-semibold flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-[#f5b324]" />
                  <span>Terbuka Mahasiswa & Siswa Nasional</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Visi & Misi */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-14">
          <div className="p-6 sm:p-8 rounded-2xl border-2 border-[#1c5535] bg-[#0a2618]/80 shadow-lg">
            <div className="w-12 h-12 rounded-xl bg-[#164e2d] border border-[#d49b28] flex items-center justify-center mb-4">
              <Target className="w-6 h-6 text-[#f5b324]" />
            </div>
            <h3 className="font-adventure text-xl font-bold text-[#fff8ea] mb-3">Visi Kegiatan</h3>
            <p className="text-xs sm:text-sm text-[#cfdfd2] leading-relaxed">
              Menjadi wadah eksplorasi teknologi dan inovasi sistem informasi terkemuka tingkat nasional 
              yang mengasah kreativitas, kecerdasan analitik, dan ketangguhan kolaboratif generasi muda Indonesia.
            </p>
          </div>

          <div className="p-6 sm:p-8 rounded-2xl border-2 border-[#1c5535] bg-[#0a2618]/80 shadow-lg">
            <div className="w-12 h-12 rounded-xl bg-[#164e2d] border border-[#d49b28] flex items-center justify-center mb-4">
              <ScrollMapIcon className="w-6 h-6 text-[#f5b324]" />
            </div>
            <h3 className="font-adventure text-xl font-bold text-[#fff8ea] mb-3">Misi Ekspedisi</h3>
            <ul className="text-xs sm:text-sm text-[#cfdfd2] space-y-2 leading-relaxed">
              <li className="flex items-start gap-2">
                <span className="text-[#f5b324] font-bold">•</span>
                <span>Menyelenggarakan kompetisi akademik berstandar industri dalam bidang UI/UX dan Data Science.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#f5b324] font-bold">•</span>
                <span>Membangun sportivitas dan strategi tim melalui turnamen E-Sports terstruktur.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#f5b324] font-bold">•</span>
                <span>Memperluas jejaring profesional antara akademisi kampus dan praktisi teknologi industri.</span>
              </li>
            </ul>
          </div>
        </div>

        {/* CTA to Join */}
        <div className="text-center p-8 rounded-2xl border-2 border-[#f5b324]/80 bg-gradient-to-r from-[#113a23] via-[#164e2d] to-[#113a23] shadow-xl">
          <h2 className="font-adventure text-2xl sm:text-3xl font-black text-[#fff8ea] mb-3">
            Siap Memulai Ekspedisi Anda?
          </h2>
          <p className="text-xs sm:text-sm text-[#e2ebd8] max-w-lg mx-auto mb-6">
            Pilihlah arena pertarungan Anda, siapkan regu terbaik, dan taklukkan rimba digital ISFEST 2027 sekarang juga!
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={() => setModalOpen(true)}
              className="px-6 py-3 rounded-full bg-[#f5b324] hover:bg-[#fcd34d] text-[#081c12] font-black font-adventure text-sm shadow-lg hover:scale-105 transition-all flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-[#081c12]" />
              <span>DAFTAR EKSPEDISI SEKARANG</span>
            </button>
            <Link
              href="/lomba"
              className="px-6 py-3 rounded-full bg-[#081c12]/80 hover:bg-[#081c12] text-[#fef08a] border border-[#d49b28] font-bold text-sm shadow-md transition-colors flex items-center gap-2"
            >
              <span>JELAJAHI 4 LOMBA</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </main>

      <Footer />
      <RegistrationModal isOpen={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
}
