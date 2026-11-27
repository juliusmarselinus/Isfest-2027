'use client';

import React, { useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import RegistrationModal from '@/components/RegistrationModal';
import { CompassIcon, AdventureBadgeIcon } from '@/components/AdventureSvg';
import { Sparkles, Trophy, ShieldCheck, ArrowRight } from 'lucide-react';

export default function DaftarPage() {
  const [modalOpen, setModalOpen] = useState(true);

  return (
    <div className="min-h-screen flex flex-col bg-[#081c12] text-[#f4ede0]">
      <Navbar onRegisterClick={() => setModalOpen(true)} />

      <main className="flex-1 pt-32 pb-16 px-4 max-w-4xl mx-auto w-full text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#164e2d]/60 border border-[#d49b28]/60 text-xs text-[#f5b324] font-semibold mb-4">
          <AdventureBadgeIcon className="w-4 h-4 text-[#f5b324]" />
          <span>PORTAL PENDAFTARAN EKSPEDISI</span>
        </div>

        <h1 className="font-adventure text-3xl sm:text-5xl font-black text-[#fff8ea] mb-4">
          FORMULIR REGISTRASI <span className="text-[#f5b324]">ISFEST 2027</span>
        </h1>

        <p className="max-w-xl mx-auto text-sm text-[#cbdad0] mb-8 leading-relaxed">
          Amankan tiket ekspedisi tim Anda untuk bertarung di panggung nasional ISFEST 2027. 
          Pilih arena lomba, isi data regu, dan unggah bukti pembayaran.
        </p>

        <div className="p-8 rounded-2xl border-2 border-[#d49b28] bg-gradient-to-b from-[#0e3321] to-[#081c12] shadow-2xl max-w-lg mx-auto">
          <div className="w-16 h-16 rounded-full bg-[#164e2d] border-2 border-[#f5b324] mx-auto flex items-center justify-center mb-4">
            <Trophy className="w-8 h-8 text-[#f5b324]" />
          </div>
          <h2 className="font-adventure text-xl font-bold text-[#fff8ea] mb-2">
            Pendaftaran Berbasis Multi-Step
          </h2>
          <p className="text-xs text-[#cfdfd2] mb-6">
            Klik tombol di bawah ini untuk membuka formulir pendaftaran interaktif dan terhubung langsung dengan basis data ekspedisi.
          </p>
          <button
            onClick={() => setModalOpen(true)}
            className="w-full py-3.5 px-6 rounded-full bg-gradient-to-r from-[#f5b324] to-[#d49b28] hover:from-[#fcd34d] hover:to-[#e5a72e] text-[#081c12] font-black font-adventure text-sm shadow-xl hover:scale-105 transition-all flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-[#081c12]" />
            <span>BUKA FORMULIR REGISTRASI</span>
            <ArrowRight className="w-4 h-4 text-[#081c12]" />
          </button>
        </div>
      </main>

      <Footer />
      <RegistrationModal isOpen={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
}
