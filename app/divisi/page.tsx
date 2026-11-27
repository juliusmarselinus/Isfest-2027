'use client';

import React, { useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import RegistrationModal from '@/components/RegistrationModal';
import { CompassIcon, AdventureBadgeIcon, JungleLeafIcon } from '@/components/AdventureSvg';
import { Shield, Sparkles, Palette, Megaphone, Package, Coins, HeartHandshake, Eye, Trophy, Compass } from 'lucide-react';

export default function DivisiPage() {
  const [modalOpen, setModalOpen] = useState(false);

  const divisions = [
    {
      title: 'Badan Pengurus Harian (BPH)',
      tag: 'Grand Expeditioner Council',
      icon: Shield,
      description: 'Pemimpin induk ekspedisi yang bertanggung jawab mengoordinasikan seluruh rute, strategi organisasi, dan integrasi antar pos pengawas ISFEST 2027.',
      roles: ['Ketua Ekspedisi', 'Wakil Ketua Ekspedisi', 'Sekretaris Jenderal', 'Bendahara Utama'],
      accent: 'border-[#f5b324] bg-gradient-to-br from-[#164e2d] to-[#0a2317]'
    },
    {
      title: 'Divisi Acara',
      tag: 'Event Pathfinders',
      icon: Compass,
      description: 'Merancang alur penjelajahan, opening ceremony, webinar pembekalan, panggung penghargaan, hingga gladi resik bagi seluruh kontingen ekspedisi.',
      roles: ['Penyusun Narasi Petualangan', 'Koordinator Panggung', 'Timekeeper Ekspedisi', 'Liaison Officer Tamu'],
      accent: 'border-[#1c5535] bg-[#0a2618]'
    },
    {
      title: 'Divisi Lomba',
      tag: 'Competition Overseers',
      icon: Trophy,
      description: 'Mengawal jalannya 4 arena sayembara (UI/UX, Data Mining, Mobile Legends, Valorant), mengelola juri profesional, serta menjamin keadilan penilaian.',
      roles: ['Penanggung Jawab UI/UX', 'Penanggung Jawab Data Mining', 'Wasit E-Sports MLBB & Valorant'],
      accent: 'border-[#1c5535] bg-[#0a2618]'
    },
    {
      title: 'Divisi Media & Kreatif',
      tag: 'Visual Chroniclers',
      icon: Palette,
      description: 'Menghidupkan estetika visual rimba digital ISFEST 2027 melalui ilustrasi, desain poster ekspedisi, visual feed, motion graphic, dan video recap dokumentasi.',
      roles: ['Ilustrator & UI Designer', 'Videografer & Editor', 'Dokumentasi Lapangan'],
      accent: 'border-[#1c5535] bg-[#0a2618]'
    },
    {
      title: 'Divisi Hubungan Masyarakat (Humas)',
      tag: 'Communication Outpost',
      icon: Megaphone,
      description: 'Menjangkau kontingen dari universitas dan sekolah seluruh Nusantara, menjalin media partner ternama, dan menyampaikan warta terbaru seputar festival.',
      roles: ['Koordinator Media Partner', 'Liaison Officer Kampus', 'Customer Support Kontingen'],
      accent: 'border-[#1c5535] bg-[#0a2618]'
    },
    {
      title: 'Divisi Perlengkapan & Logistik',
      tag: 'Supply & Camp Keepers',
      icon: Package,
      description: 'Memastikan seluruh perbekalan logistik fisik, inventaris panggung, perangkat keras lab, jaringan internet, dan kenyamanan lokasi ekspedisi tersedia sempurna.',
      roles: ['Master Logistik & Aset', 'Pengawas Jaringan & Rigging', 'Distribusi Perlengkapan'],
      accent: 'border-[#1c5535] bg-[#0a2618]'
    },
    {
      title: 'Divisi Dana Usaha & Konsumsi',
      tag: 'Provisions & Treasury Guild',
      icon: Coins,
      description: 'Menjamin ketersediaan pundi-pundi dana pendukung, mengelola kemitraan sponsorship industri, serta mengamankan perbekalan energi bagi para pejuang.',
      roles: ['Sponsorship Executive', 'Merchandise Manager', 'Logistik Konsumsi'],
      accent: 'border-[#1c5535] bg-[#0a2618]'
    },
    {
      title: 'Divisi Keamanan & Medis',
      tag: 'Jungle Sentinels',
      icon: HeartHandshake,
      description: 'Menjaga ketertiban, keamanan venue kampus UMN, protokol pertolongan pertama, dan kenyamanan seluruh hadirin selama festival berlangsung.',
      roles: ['Koordinator Keamanan Venue', 'Tim Medis & First Aid', 'Pemeriksa Akses Kontingen'],
      accent: 'border-[#1c5535] bg-[#0a2618]'
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#081c12] text-[#f4ede0]">
      <Navbar onRegisterClick={() => setModalOpen(true)} />

      <main className="flex-1 pt-28 pb-16 px-4 max-w-6xl mx-auto w-full">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#164e2d]/60 border border-[#d49b28]/60 text-xs text-[#f5b324] font-semibold mb-4">
            <AdventureBadgeIcon className="w-4 h-4 text-[#f5b324]" />
            <span>KORPS PENJELAJAH RESMI</span>
          </div>
          <h1 className="font-adventure text-3xl sm:text-5xl font-black text-[#fff8ea] tracking-tight mb-4 drop-shadow-md">
            DIVISI KEPANITIAAN <span className="text-[#f5b324]">ISFEST 2027</span>
          </h1>
          <p className="max-w-2xl mx-auto text-sm sm:text-base text-[#cfdfd2] leading-relaxed">
            Di balik megahnya perhelatan festival sistem informasi terbesar ini, terdapat 8 divisi panitia 
            yang berdedikasi tinggi merajut setiap jengkal pengalaman ekspedisi digital yang tak terlupakan.
          </p>
        </div>

        {/* Division Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6 mb-14">
          {divisions.map((div, idx) => {
            const Icon = div.icon;
            return (
              <div
                key={div.title}
                className={`p-6 sm:p-7 rounded-2xl border-2 transition-all duration-300 hover:scale-[1.02] shadow-xl ${div.accent}`}
              >
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-[#081c12] border border-[#d49b28] flex items-center justify-center shrink-0">
                      <Icon className="w-6 h-6 text-[#f5b324]" />
                    </div>
                    <div>
                      <span className="text-[10px] uppercase tracking-wider font-bold text-[#f5b324] block">
                        {div.tag}
                      </span>
                      <h3 className="font-adventure text-lg sm:text-xl font-bold text-[#fff8ea]">
                        {div.title}
                      </h3>
                    </div>
                  </div>
                  <span className="text-xs font-mono px-2 py-0.5 rounded bg-[#081c12] text-[#f5b324] border border-[#d49b28]/40 shrink-0">
                    #{idx + 1}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-[#cbdad0] leading-relaxed mb-4">
                  {div.description}
                </p>

                <div className="pt-3 border-t border-[#164e2d]/80">
                  <span className="text-[11px] font-bold text-[#d49b28] block mb-2 uppercase tracking-wide">
                    Lingkup Penugasan:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {div.roles.map((r) => (
                      <span
                        key={r}
                        className="text-[11px] px-2.5 py-1 rounded-md bg-[#081c12]/90 border border-[#1c5535] text-[#e2ebd8]"
                      >
                        {r}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Callout Footer */}
        <div className="text-center p-8 rounded-2xl border border-[#d49b28]/50 bg-[#0a2317]/90 shadow-lg max-w-3xl mx-auto">
          <p className="text-xs sm:text-sm text-[#cbdad0] mb-4">
            Ingin bermitra, menjadi sponsor, atau mengajukan kerja sama media dengan kepanitiaan ISFEST 2027?
          </p>
          <a
            href="mailto:isfest@umn.ac.id"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#164e2d] hover:bg-[#1f6b3e] text-[#fef08a] border border-[#d49b28] text-xs sm:text-sm font-bold shadow-md transition-all"
          >
            <Sparkles className="w-4 h-4 text-[#f5b324]" />
            <span>Hubungi Divisi Humas & Kemitraan (isfest@umn.ac.id)</span>
          </a>
        </div>
      </main>

      <Footer />
      <RegistrationModal isOpen={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
}
