'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { CompassIcon, AdventureBadgeIcon } from './AdventureSvg';
import { Compass, Sparkles, Trophy, Info, Users, Mail, MapPin, Globe } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="relative border-t-2 border-[#d49b28]/60 pt-16 pb-12 overflow-hidden text-xs bg-gradient-to-b from-[#0a2317] via-[#071810] to-[#040e08] text-[#cfdfd2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          {/* Brand Info */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="relative flex items-center justify-center w-11 h-11 rounded-full bg-gradient-to-br from-[#164e2d] to-[#081c12] border-2 border-[#d49b28] shadow-lg p-1 overflow-hidden">
                <Image
                  src="/assets/adventure/cat-mascot.png"
                  alt="ISFEST Mascot"
                  width={38}
                  height={38}
                  className="object-contain"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="font-adventure text-2xl font-black text-[#fff8ea] tracking-wider">
                  ISFEST
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#164e2d] text-[#fef08a] font-bold border border-[#d49b28]/50">
                  2027
                </span>
              </div>
            </div>

            <p className="text-[#cbdad0] max-w-sm leading-relaxed font-medium text-xs sm:text-sm">
              Information Systems Festival (ISFEST) 2027: The Great Digital Expedition. 
              Persembahan resmi tahunan Himpunan Mahasiswa Sistem Informasi (HIMSI) 
              Universitas Multimedia Nusantara, Gading Serpong, Tangerang.
            </p>

            <div className="text-[11px] text-[#a4baa9] flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#d49b28] shrink-0" />
              <span>Universitas Multimedia Nusantara, Jl. Scientia Boulevard, Gading Serpong, Tangerang</span>
            </div>
          </div>

          {/* Navigasi Utama */}
          <div className="space-y-3">
            <h5 className="font-adventure text-xs font-bold text-[#f5b324] uppercase tracking-wider border-b border-[#164e2d] pb-1.5">
              Jelajahi Ekspedisi
            </h5>
            <ul className="space-y-2 text-[#cfdfd2]">
              <li>
                <Link href="/" className="hover:text-[#f5b324] transition-colors flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5 text-[#d49b28]" />
                  <span>Home (Beranda Utama)</span>
                </Link>
              </li>
              <li>
                <Link href="/tentang" className="hover:text-[#f5b324] transition-colors flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-[#d49b28]" />
                  <span>Tentang ISFEST 2027</span>
                </Link>
              </li>
              <li>
                <Link href="/lomba" className="hover:text-[#f5b324] transition-colors flex items-center gap-1.5">
                  <Trophy className="w-3.5 h-3.5 text-[#d49b28]" />
                  <span>Arena Lomba (4 Cabang)</span>
                </Link>
              </li>
              <li>
                <Link href="/divisi" className="hover:text-[#f5b324] transition-colors flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-[#d49b28]" />
                  <span>Divisi Kepanitiaan</span>
                </Link>
              </li>
              <li>
                <Link href="/daftar" className="text-[#fef08a] font-bold hover:underline flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#f5b324]" />
                  <span>Daftar Ekspedisi</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Kontak & Media Partner */}
          <div className="space-y-3">
            <h5 className="font-adventure text-xs font-bold text-[#f5b324] uppercase tracking-wider border-b border-[#164e2d] pb-1.5">
              Pos Komunikasi
            </h5>
            <ul className="space-y-2.5 text-[#cfdfd2]">
              <li>
                <a
                  href="https://instagram.com/himsi_umn"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#f5b324] transition-colors flex items-center gap-2"
                >
                  <Globe className="w-3.5 h-3.5 text-[#d49b28]" />
                  <span>Instagram @himsi_umn</span>
                </a>
              </li>
              <li>
                <a
                  href="mailto:isfest@umn.ac.id"
                  className="hover:text-[#f5b324] transition-colors flex items-center gap-2"
                >
                  <Mail className="w-3.5 h-3.5 text-[#d49b28]" />
                  <span>Email: isfest@umn.ac.id</span>
                </a>
              </li>
              <li className="pt-2">
                <span className="text-[11px] text-[#8ea394] block mb-1 font-semibold">TEMA FESTIVAL:</span>
                <span className="px-2.5 py-1 rounded-md bg-[#164e2d]/60 border border-[#d49b28]/40 text-[#fef08a] text-[10px] font-bold">
                  The Great Digital Expedition
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Credits */}
        <div className="pt-8 border-t border-[#164e2d] flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-[#8ea394]">
          <div>
            © 2027 ISFEST UMN • Himpunan Mahasiswa Sistem Informasi UMN. All rights reserved.
          </div>
          <div className="text-[#fef08a] font-medium font-adventure">
            The Great Digital Expedition • Ekspedisi Nasional Mahasiswa & Pelajar
          </div>
        </div>
      </div>
    </footer>
  );
}
