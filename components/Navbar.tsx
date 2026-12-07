'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  onRegisterClick?: () => void;
}

function JungleLeafMarker({ className = 'w-3.5 h-3.5', flip = false }: { className?: string; flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={`${className} ${flip ? '-scale-x-100' : ''}`}
      aria-hidden="true"
    >
      <path d="M19.5 3.5C13 3.5 7.5 6.5 5 12c-1 2.2-1.2 4.6-.8 6.8l-1.7 1.7a1 1 0 1 0 1.4 1.4l1.7-1.7c2.2.4 4.6.2 6.8-.8 5.5-2.5 8.5-8 8.5-14.5 0-.8-.6-1.4-1.4-1.4Zm-9 13.3c-1.5.7-3 .8-4.3.5.7-1.9 2.3-4.1 4.6-6 2.1-1.7 4.4-2.8 6.4-3.3-.6 3.7-2.8 7-6.7 8.8Z" />
    </svg>
  );
}

function CompassMarker({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" />
      <polygon points="15.8 8.2 13.8 13.8 8.2 15.8 10.2 10.2 15.8 8.2" fill="currentColor" stroke="none" />
    </svg>
  );
}

export default function Navbar({ onRegisterClick }: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'HOME', href: '/', isActive: pathname === '/' },
    { name: 'TENTANG', href: '/tentang', isActive: pathname === '/tentang' },
    { name: 'LOMBA', href: '/lomba', isActive: pathname.startsWith('/lomba') },
    { name: 'DIVISI', href: '/divisi', isActive: pathname === '/divisi' },
  ];

  return (
    <div className="fixed top-3 sm:top-4 inset-x-0 z-50 flex justify-center px-3 sm:px-6 pointer-events-none">
      <header
        className={`pointer-events-auto w-full max-w-6xl rounded-2xl md:rounded-full transition-all duration-300 border shadow-[0_12px_36px_rgba(4,16,9,0.75)] backdrop-blur-md ${
          isScrolled
            ? 'bg-[#06180f]/70 border-[#f5b324]/55 py-2 px-4 sm:px-6'
            : 'bg-[#082014]/60 border-[#d49b28]/40 py-2.5 px-4 sm:px-6'
        }`}
      >
        <div className="flex items-center justify-between gap-4">
          {/* Left: Cat Explorer Mascot Logo */}
          <Link href="/" className="flex items-center shrink-0 group" aria-label="ISFEST 2027 Home">
            <div className="relative w-10 h-10 flex items-center justify-center rounded-full bg-[#123d25]/70 border border-[#d49b28]/50 p-0.5 group-hover:scale-105 group-hover:border-[#fde047] transition-all">
              <Image
                src="/assets/adventure/cat-mascot.webp"
                alt="ISFEST 2027 Logo"
                width={36}
                height={36}
                className="object-contain drop-shadow-[0_2px_8px_rgba(245,179,36,0.35)]"
                priority
              />
            </div>
          </Link>

          {/* Center: Clean Uppercase Links (HOME, TENTANG, LOMBA, DIVISI) */}
          <nav className="hidden md:flex items-center gap-7 lg:gap-10">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className={`inline-flex items-center gap-2 text-xs tracking-[0.16em] uppercase transition-all whitespace-nowrap ${
                  link.isActive
                    ? 'text-[#fde047] font-extrabold drop-shadow-[0_0_10px_rgba(253,224,71,0.55)]'
                    : 'text-[#a6c2ab] hover:text-[#f4ede0] font-bold'
                }`}
              >
                {link.isActive && <JungleLeafMarker className="w-3.5 h-3.5 text-[#fde047] shrink-0" flip />}
                <span>{link.name}</span>
                {link.isActive && <JungleLeafMarker className="w-3.5 h-3.5 text-[#fde047] shrink-0" />}
              </Link>
            ))}
          </nav>

          {/* Right: MASUK & DAFTAR ✦ */}
          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              href="/admin/login"
              className="hidden sm:inline-flex items-center justify-center px-5 py-2 rounded-xl border border-[#d49b28]/45 hover:border-[#fde047] text-xs font-bold tracking-[0.14em] uppercase text-[#d8eadb] hover:text-[#fde047] hover:bg-[#164e2d]/40 transition-all whitespace-nowrap"
            >
              MASUK
            </Link>

            <button
              onClick={() => {
                if (onRegisterClick) {
                  onRegisterClick();
                } else {
                  window.location.href = '/daftar';
                }
              }}
              className="hidden md:inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded-xl bg-gradient-to-r from-[#fde047] to-[#f5b324] hover:from-[#fef08a] hover:to-[#facc15] text-[#06180e] text-xs font-black tracking-[0.14em] uppercase shadow-[0_0_20px_rgba(245,179,36,0.45)] hover:scale-105 transition-all cursor-pointer whitespace-nowrap"
            >
              <span>DAFTAR</span>
              <CompassMarker className="w-3.5 h-3.5 text-[#06180e] shrink-0" />
            </button>

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-xl bg-[#0e2e1d] border border-[#d49b28]/40 text-[#fde047] hover:bg-[#164e2d]"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-3 pt-3 border-t border-[#d49b28]/25 animate-in slide-in-from-top-2 duration-150">
            <nav className="flex flex-col gap-1.5 pb-1">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-between px-3.5 py-2.5 text-xs tracking-[0.14em] uppercase rounded-xl transition-colors ${
                    link.isActive
                      ? 'text-[#fde047] bg-[#164e2d] font-extrabold border border-[#d49b28]/50'
                      : 'text-[#d8eadb] hover:text-[#fde047] hover:bg-[#164e2d]/40 font-bold'
                  }`}
                >
                  <span>{link.name}</span>
                  {link.isActive && <JungleLeafMarker className="w-3.5 h-3.5 text-[#fde047]" />}
                </Link>
              ))}
              <div className="flex flex-col gap-2 mt-2 pt-2 border-t border-[#d49b28]/20">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    if (onRegisterClick) {
                      onRegisterClick();
                    } else {
                      window.location.href = '/daftar';
                    }
                  }}
                  className="flex items-center justify-center gap-1.5 px-3.5 py-2.5 text-xs font-black tracking-[0.14em] uppercase rounded-xl bg-gradient-to-r from-[#fde047] to-[#f5b324] text-[#06180e] shadow-[0_0_16px_rgba(245,179,36,0.35)] cursor-pointer"
                >
                  <span>DAFTAR</span>
                  <CompassMarker className="w-3.5 h-3.5 text-[#06180e] shrink-0" />
                </button>
                <Link
                  href="/admin/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="sm:hidden flex items-center justify-center px-3.5 py-2.5 text-xs font-bold tracking-[0.14em] uppercase rounded-xl border border-[#d49b28]/45 text-[#d8eadb] hover:text-[#fde047]"
                >
                  MASUK
                </Link>
              </div>
            </nav>
          </div>
        )}
      </header>
    </div>
  );
}
