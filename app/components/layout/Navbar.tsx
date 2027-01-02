'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { ChevronDown, LayoutDashboard, LogOut, Menu, X } from 'lucide-react';
import { useRealtimeSync } from '@/lib/useRealtimeSync';

interface NavbarProps {
  onRegisterClick?: () => void;
}

interface AuthUser {
  id: string;
  username: string;
  role: string;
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

// Module-level cache so navigating between pages renders Navbar state instantaneously
let cachedOprecOpen: boolean | null = null;
let cachedAuthUser: AuthUser | null | undefined = undefined;
let oprecFetchPromise: Promise<boolean> | null = null;

function fetchOprecStatusCached(): Promise<boolean> {
  if (!oprecFetchPromise) {
    oprecFetchPromise = fetch('/api/oprecpanitia/status', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const enabled = Boolean(data && typeof data.enabled === 'boolean' ? data.enabled : false);
        cachedOprecOpen = enabled;
        try {
          sessionStorage.setItem('isfest_oprec_open', String(enabled));
        } catch {}
        return enabled;
      })
      .catch(() => cachedOprecOpen ?? false)
      .finally(() => {
        oprecFetchPromise = null;
      });
  }
  return oprecFetchPromise;
}

export default function Navbar({ onRegisterClick }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [portalOpen, setPortalOpen] = useState(false);
  const [oprecOpen, setOprecOpen] = useState<boolean>(() => cachedOprecOpen ?? false);
  const [oprecLoading, setOprecLoading] = useState<boolean>(() => cachedOprecOpen === null);
  const [user, setUser] = useState<AuthUser | null>(() => cachedAuthUser ?? null);
  const [loggingOut, setLoggingOut] = useState(false);

  const portalRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const router = useRouter();

  useRealtimeSync(
    () => {
      fetch('/api/oprecpanitia/status', { cache: 'no-store' })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data && typeof data.enabled === 'boolean') {
            cachedOprecOpen = data.enabled;
            setOprecOpen(data.enabled);
          }
        })
        .catch(() => {});
    },
    { topic: 'oprec', intervalMs: 10000 }
  );

  useEffect(() => {
    let active = true;
    try {
      const saved = sessionStorage.getItem('isfest_oprec_open');
      if (saved === 'true' || saved === 'false') {
        const enabled = saved === 'true';
        cachedOprecOpen = enabled;
        setOprecOpen(enabled);
        setOprecLoading(false);
      }
    } catch {}

    fetchOprecStatusCached()
      .then((enabled) => {
        if (active) setOprecOpen(enabled);
      })
      .finally(() => {
        if (active) setOprecLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useRealtimeSync(
    () => {
      fetch('/api/oprecpanitia/status', { cache: 'no-store' })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data && typeof data.enabled === 'boolean') {
            cachedOprecOpen = data.enabled;
            setOprecOpen(data.enabled);
          }
        })
        .catch(() => {});
    },
    { topic: 'oprec', intervalMs: 10000 }
  );

  useEffect(() => {
    let active = true;
    fetch('/api/auth/me', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const nextUser = data?.user ?? null;
        cachedAuthUser = nextUser;
        if (active) {
          setUser(nextUser);
        }
      })
      .catch(() => {});
    setPortalOpen(false);
    setMobileMenuOpen(false);
    return () => {
      active = false;
    };
  }, [pathname]);

  useRealtimeSync(
    () => {
      fetch('/api/oprecpanitia/status', { cache: 'no-store' })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data && typeof data.enabled === 'boolean') {
            cachedOprecOpen = data.enabled;
            setOprecOpen(data.enabled);
          }
        })
        .catch(() => {});
    },
    { topic: 'oprec', intervalMs: 10000 }
  );

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (portalRef.current && !portalRef.current.contains(e.target as Node)) {
        setPortalOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      setUser(null);
      setPortalOpen(false);
      setMobileMenuOpen(false);
      router.push('/login');
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  const isPeserta = user?.role === 'peserta';
  const isOprec = user?.role === 'oprec';
  const isFundingAnggota = user?.role === 'funding_anggota';
  const portalLabel = isPeserta
    ? 'PORTAL PESERTA'
    : isOprec
      ? 'PORTAL OPREC'
      : isFundingAnggota
        ? 'PORTAL FUNDING'
        : 'PORTAL ADMIN';
  const portalEnterLabel = isPeserta
    ? 'Masuk Portal Peserta'
    : isOprec
      ? 'Data Oprec Panitia'
      : isFundingAnggota
        ? 'Kelola Denda Divisi'
        : 'Masuk Portal Admin';
  const portalHref = isPeserta
    ? '/peserta'
    : isOprec
      ? '/admin/bph/oprecpanitia'
      : isFundingAnggota
        ? '/admin/sponsorfunding'
        : '/admin';

  const navLinks = [
    { name: 'HOME', href: '/', isActive: pathname === '/' },
    { name: 'TENTANG', href: '/tentang', isActive: pathname === '/tentang' },
    { name: 'LOMBA', href: '/lomba', isActive: pathname.startsWith('/lomba') },
    { name: 'DIVISI', href: '/divisi', isActive: pathname === '/divisi' },
    ...(oprecOpen ? [{ name: 'OPREC', href: '/oprecpanitia', isActive: pathname === '/oprecpanitia' }] : []),
  ];

  return (
    <div className="fixed top-3 sm:top-4 inset-x-0 z-50 flex justify-center px-3 sm:px-6 pointer-events-none">
      <header className="pointer-events-auto w-full max-w-[1020px] rounded-3xl border border-[#d49b28]/45 bg-[#05140c]/92 py-2 px-4 sm:px-6 ring-1 ring-inset ring-[#fde047]/10 shadow-[0_14px_40px_rgba(2,10,6,0.82)] backdrop-blur-sm">
        <div className="flex items-center justify-between gap-4">
          {/* Left: Official ISFEST 2027 Logo */}
          <Link href="/" className="flex items-center shrink-0 group" aria-label="ISFEST 2027 Home">
            <div className="relative w-14 h-11 sm:w-[70px] sm:h-13 -my-1 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Image
                src="/logo isfest/logo-isfest.png"
                alt="ISFEST 2027 Logo"
                fill
                sizes="(max-width: 640px) 56px, 70px"
                className="object-contain scale-115"
                priority
              />
            </div>
          </Link>

          {/* Center: Clean Uppercase Links */}
          <nav className="hidden md:flex items-center gap-6 lg:gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className={`inline-flex items-center gap-2 text-xs tracking-[0.16em] uppercase transition-all whitespace-nowrap ${
                  link.isActive
                    ? 'text-[#fde047] font-extrabold drop-shadow-[0_0_12px_rgba(253,224,71,0.65)]'
                    : 'text-[#c2dec7] hover:text-[#fef3c7] font-bold'
                }`}
              >
                {link.isActive && <JungleLeafMarker className="w-3.5 h-3.5 text-[#fde047] shrink-0" flip />}
                <span>{link.name}</span>
                {link.isActive && <JungleLeafMarker className="w-3.5 h-3.5 text-[#fde047] shrink-0" />}
              </Link>
            ))}
            {oprecLoading && (
              <span
                aria-hidden="true"
                className="inline-block w-12 h-3.5 rounded-md bg-[#164e2d]/80 border border-[#d49b28]/25 animate-pulse"
              />
            )}
          </nav>

          {/* Right: Portal Dropdown (if logged in) OR MASUK & DAFTAR */}
          <div className="flex items-center gap-2.5 shrink-0">
            {user ? (
              <div ref={portalRef} className="relative hidden md:block">
                <button
                  type="button"
                  onClick={() => setPortalOpen((o) => !o)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#fde047] via-[#facc15] to-[#f5b324] hover:brightness-105 text-[#06180e] text-xs font-black tracking-[0.12em] uppercase shadow-[0_0_20px_rgba(250,204,21,0.35)] transition-all cursor-pointer whitespace-nowrap"
                >
                  <span>{portalLabel}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      portalOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {portalOpen && (
                  <div className="absolute right-0 mt-2.5 w-52 rounded-2xl border border-[#d49b28]/55 bg-[#06180f]/95 backdrop-blur-md shadow-[0_18px_45px_rgba(0,0,0,0.85)] py-1.5 overflow-hidden">
                    <Link
                      href={portalHref}
                      onClick={() => setPortalOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-[#fde047] hover:bg-[#164e2d]/65 transition-colors"
                    >
                      <LayoutDashboard className="w-3.5 h-3.5 shrink-0" />
                      <span>{portalEnterLabel}</span>
                    </Link>
                    <div className="my-1 border-t border-[#d49b28]/20" />
                    <button
                      type="button"
                      disabled={loggingOut}
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-red-300 hover:bg-red-950/50 hover:text-red-200 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <LogOut className="w-3.5 h-3.5 shrink-0" />
                      <span>{loggingOut ? 'Keluar...' : 'Keluar'}</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden sm:inline-flex items-center justify-center px-5 py-2 rounded-xl bg-[#071b11]/65 border border-[#d49b28]/50 hover:border-[#fde047] text-xs font-bold tracking-[0.14em] uppercase text-[#e6f2e8] hover:text-[#fde047] hover:bg-[#103822]/70 transition-all whitespace-nowrap"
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
                  className="hidden md:inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded-xl bg-gradient-to-r from-[#fde047] via-[#facc15] to-[#f5b324] hover:from-[#fef08a] hover:to-[#fde047] text-[#06180e] text-xs font-black tracking-[0.14em] uppercase shadow-[0_0_22px_rgba(250,204,21,0.45)] hover:scale-105 transition-all cursor-pointer whitespace-nowrap"
                >
                  <span>DAFTAR</span>
                  <CompassMarker className="w-3.5 h-3.5 text-[#06180e] shrink-0" />
                </button>
              </>
            )}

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
              {oprecLoading && (
                <div
                  aria-hidden="true"
                  className="h-9 w-full rounded-xl bg-[#164e2d]/45 border border-[#d49b28]/20 px-3.5 flex items-center animate-pulse"
                >
                  <div className="w-14 h-3 rounded bg-[#2a6e3f]/75" />
                </div>
              )}

              <div className="flex flex-col gap-2 mt-2 pt-2 border-t border-[#d49b28]/20">
                {user ? (
                  <>
                    <Link
                      href={portalHref}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-center gap-2 px-3.5 py-2.5 text-xs font-black tracking-[0.12em] uppercase rounded-xl bg-gradient-to-r from-[#fde047] to-[#f5b324] text-[#06180e]"
                    >
                      <LayoutDashboard className="w-3.5 h-3.5" />
                      <span>{portalLabel}</span>
                    </Link>
                    <button
                      type="button"
                      disabled={loggingOut}
                      onClick={handleLogout}
                      className="flex items-center justify-center gap-2 px-3.5 py-2.5 text-xs font-bold tracking-[0.12em] uppercase rounded-xl border border-red-500/45 text-red-300 hover:bg-red-950/40 cursor-pointer disabled:opacity-50"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>{loggingOut ? 'Keluar...' : 'Keluar'}</span>
                    </button>
                  </>
                ) : (
                  <>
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
                      href="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="sm:hidden flex items-center justify-center px-3.5 py-2.5 text-xs font-bold tracking-[0.14em] uppercase rounded-xl border border-[#d49b28]/45 text-[#d8eadb] hover:text-[#fde047]"
                    >
                      MASUK
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </div>
        )}
      </header>
    </div>
  );
}
