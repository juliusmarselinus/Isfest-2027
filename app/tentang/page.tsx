import type { Metadata } from 'next';
import React from 'react';
import Image from 'next/image';
import Navbar from '@/app/components/layout/Navbar';
import Footer from '@/app/components/layout/Footer';
import { CompassIcon, ScrollMapIcon } from '@/app/components/shared/AdventureSvg';
import { Compass, Target } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Tentang Kami',
  description:
    'ISFEST adalah program kerja tahunan Himpunan Mahasiswa Sistem Informasi (HIMSI) Universitas Multimedia Nusantara. Kenali lebih dekat visi, misi, dan tema ISFEST UMN 2027.',
};

export default function TentangPage() {
  return (
    <div className="relative min-h-screen flex flex-col bg-[#081c12] text-[#f4ede0]">
      {/* Scenic Full-Size Jungle Valley Background */}
      <div aria-hidden="true" className="fixed inset-0 z-0 pointer-events-none">
        <div
          className="absolute inset-0 bg-cover md:bg-[length:100%_100%] bg-center bg-no-repeat"
          style={{ backgroundImage: 'url(/assets/adventure/login-bg-3.webp)' }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(4,12,8,0.42) 0%, rgba(4,12,8,0.22) 45%, rgba(4,12,8,0.58) 100%)',
          }}
        />
      </div>

      <Navbar />

      <main className="relative z-10 flex-1 pt-32 sm:pt-36 pb-16 px-4 max-w-5xl mx-auto w-full space-y-8">
        {/* Hero Header */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#05140c]/60 border border-[#d49b28]/55 text-[11px] text-[#fde047] font-bold tracking-[0.18em] uppercase shadow-md">
            <CompassIcon className="w-3.5 h-3.5 text-[#f5b324]" />
            <span>HIMSI UMN · UNIVERSITAS MULTIMEDIA NUSANTARA</span>
          </div>

          <h1
            className="text-3xl sm:text-5xl font-black text-[#fff8ea] tracking-wider drop-shadow-[0_4px_16px_rgba(0,0,0,0.85)]"
            style={{ fontFamily: 'Cinzel, serif' }}
          >
            TENTANG <span className="text-[#fde047]">ISFEST 2027</span>
          </h1>
        </div>

        {/* 1. Apa Itu ISFEST */}
        <div className="rounded-3xl border border-white/25 ring-1 ring-inset ring-white/10 bg-[#04120a]/30 p-6 sm:p-8 shadow-xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#fde047]/20 pb-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#fde047] block">
                Mengenal Lebih Dekat
              </span>
              <h2
                className="text-xl sm:text-2xl font-black text-[#fff8ea] tracking-wide"
                style={{ fontFamily: 'Cinzel, serif' }}
              >
                APA ITU <span className="text-[#fde047]">ISFEST?</span>
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {['Seminar', 'Kompetisi Akademik', 'Kompetisi Non-Akademik'].map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 rounded-full bg-[#164e2d]/65 border border-[#fde047]/35 text-[11px] font-semibold text-[#fde047]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <p className="text-xs sm:text-sm text-[#e6f2e8] leading-relaxed">
            <strong className="text-[#fff8ea]">ISFEST</strong> adalah program kerja tahunan{' '}
            <strong className="text-[#fde047]">
              Himpunan Mahasiswa Sistem Informasi Universitas Multimedia Nusantara (HIMSI UMN)
            </strong>{' '}
            sebagai wadah pengembangan kompetensi, kreativitas, dan karakter generasi muda di bidang teknologi informasi.
            Dirancang sebagai ruang pembelajaran, kolaborasi, dan pengembangan diri melalui rangkaian kegiatan
            edukatif dan kompetitif: seminar, kompetisi akademik, hingga kompetisi non-akademik.
          </p>
        </div>

        {/* 2. Mascot & Theme Spotlight */}
        <div className="relative rounded-3xl p-6 sm:p-10 border border-white/30 ring-1 ring-inset ring-white/15 bg-[#04120a]/30 shadow-[0_20px_60px_rgba(0,0,0,0.5)] overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center relative z-10">
            <div className="md:col-span-5 flex flex-col items-center text-center">
              <div className="relative w-52 h-64 sm:w-60 sm:h-72 drop-shadow-[0_20px_30px_rgba(0,0,0,0.85)] hover:scale-105 transition-transform duration-300">
                <Image
                  src="/assets/adventure/cat-mascot.webp"
                  alt="Maskot Petualangan ISFEST 2027"
                  fill
                  className="object-contain"
                  priority
                />
              </div>
              <div className="mt-4 px-4 py-1.5 rounded-full bg-[#05150c]/75 border border-[#fde047]/60 text-xs font-bold text-[#fde047] flex items-center gap-2 shadow-md">
                <Compass className="w-3.5 h-3.5 text-[#f5b324]" />
                <span>Maskot Resmi: Kiko sang Navigator Rimba</span>
              </div>
            </div>

            <div className="md:col-span-7 space-y-4">
              <div className="inline-block px-3 py-1 rounded-full bg-[#fde047]/15 border border-[#fde047]/45 text-[11px] text-[#fde047] font-bold uppercase tracking-wider">
                Maskot &amp; Tema 2027
              </div>
              <h2
                className="text-2xl sm:text-3xl font-black text-[#fff8ea] tracking-wide drop-shadow"
                style={{ fontFamily: 'Cinzel, serif' }}
              >
                The Nine Trails <span className="text-[#fde047]">Adventure</span>
              </h2>
              <p className="text-xs sm:text-sm text-[#e6f2e8] leading-relaxed drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]">
                Di era digital yang lebat dan penuh tantangan, setiap peserta diajak menjadi penjelajah
                tangguh. Mulai dari memetakan desain antarmuka (UI/UX Competition), menambang wawasan
                data berharga (Data Competition), hingga berjuang bersama regu di arena e-sports
                (Mobile Legends &amp; Valorant).
              </p>
              <p className="text-xs sm:text-sm text-[#e6f2e8] leading-relaxed drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]">
                Kiko, sang kucing penjelajah berkebaya hijau lumut dan bros safir penunjuk arah, siap
                memandu para kontingen melintasi rintangan dan meraih prestasi di panggung nasional.
              </p>
            </div>
          </div>
        </div>

        {/* 3. Visi & Misi */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 sm:p-8 rounded-3xl border border-white/25 ring-1 ring-inset ring-white/10 bg-[#04120a]/30 shadow-xl">
            <div className="w-11 h-11 rounded-xl bg-[#164e2d]/70 border border-[#fde047]/45 flex items-center justify-center mb-4">
              <Target className="w-5 h-5 text-[#fde047]" />
            </div>
            <h3
              className="text-xl font-bold text-[#fde047] mb-3 tracking-wide"
              style={{ fontFamily: 'Cinzel, serif' }}
            >
              Visi Kegiatan
            </h3>
            <p className="text-xs sm:text-sm text-[#e6f2e8] leading-relaxed">
              Menjadi wadah eksplorasi teknologi dan inovasi sistem informasi terkemuka tingkat nasional
              yang mengasah kreativitas, kecerdasan analitik, dan ketangguhan kolaboratif generasi muda Indonesia.
            </p>
          </div>

          <div className="p-6 sm:p-8 rounded-3xl border border-white/25 ring-1 ring-inset ring-white/10 bg-[#04120a]/30 shadow-xl">
            <div className="w-11 h-11 rounded-xl bg-[#164e2d]/70 border border-[#fde047]/45 flex items-center justify-center mb-4">
              <ScrollMapIcon className="w-5 h-5 text-[#fde047]" />
            </div>
            <h3
              className="text-xl font-bold text-[#fde047] mb-3 tracking-wide"
              style={{ fontFamily: 'Cinzel, serif' }}
            >
              Misi Petualangan
            </h3>
            <ul className="text-xs sm:text-sm text-[#e6f2e8] space-y-2.5 leading-relaxed">
              <li className="flex items-start gap-2">
                <span className="text-[#fde047] font-bold">•</span>
                <span>Menyelenggarakan kompetisi akademik berstandar industri dalam bidang UI/UX dan Data Science.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#fde047] font-bold">•</span>
                <span>Membangun sportivitas dan strategi tim melalui turnamen E-Sports terstruktur.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#fde047] font-bold">•</span>
                <span>Memperluas jejaring profesional antara akademisi kampus dan praktisi teknologi industri.</span>
              </li>
            </ul>
          </div>
        </div>
      </main>

      <div className="relative z-10">
        <Footer />
      </div>
    </div>
  );
}
