'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Menu, X } from 'lucide-react';

interface NavItem {
  label: string;
  href: string;
  color: string;
  rgb: string;
  roles: string[];
}

const NAV_ITEMS: NavItem[] = [
  {
    label: 'Dashboard',
    href: '/admin',
    color: '#6ee7b7',
    rgb: '110,231,183',
    roles: ['bph', 'lo', 'akademik', 'nonakademik', 'sponsorfunding', 'funding_anggota'],
  },
  {
    label: 'Oprec Panitia',
    href: '/admin/bph/oprec',
    color: '#f5d78e',
    rgb: '245,215,142',
    roles: ['bph', 'lo'],
  },
  {
    label: 'Uang Kas',
    href: '/admin/bph/kas',
    color: '#fde047',
    rgb: '253,224,71',
    roles: ['bph'],
  },
  {
    label: 'Akademik',
    href: '/admin/aka',
    color: '#a78bfa',
    rgb: '167,139,250',
    roles: ['bph', 'lo', 'akademik'],
  },
  {
    label: 'Non-Akademik',
    href: '/admin/nonaka',
    color: '#f472b6',
    rgb: '244,114,182',
    roles: ['bph', 'lo', 'nonakademik'],
  },
  {
    label: 'LO x Regis',
    href: '/admin/loxregis',
    color: '#34d399',
    rgb: '52,211,153',
    roles: ['bph', 'lo'],
  },
  {
    label: 'Sponsor & Funding',
    href: '/admin/sponsorfunding',
    color: '#38bdf8',
    rgb: '56,189,248',
    roles: ['bph', 'sponsorfunding', 'funding_anggota'],
  },
  {
    label: 'Panitia',
    href: '/admin/bph/panitia',
    color: '#fbbf24',
    rgb: '251,191,36',
    roles: ['bph', 'lo', 'akademik', 'nonakademik', 'sponsorfunding'],
  },
  {
    label: 'Home',
    href: '/',
    color: '#94a3b8',
    rgb: '148,163,184',
    roles: ['bph', 'lo', 'akademik', 'nonakademik', 'sponsorfunding', 'funding_anggota'],
  },
];

const ROLE_LABELS: Record<string, string> = {
  bph: 'BPH · Guiders',
  lo: 'LO x Regis',
  akademik: 'Akademik',
  nonakademik: 'Non-Akademik',
  sponsorfunding: 'Sponsor & Funding',
  funding_anggota: 'Anggota Funding',
};

export default function AdminSidebar({
  username,
  role,
  children,
}: {
  username: string;
  role: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname() || '';
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const visibleItems = NAV_ITEMS.filter((item) => item.roles.includes(role));
  const roleLabel = ROLE_LABELS[role] ?? role;

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/login');
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  const sidebarBody = (
    <div className="flex flex-col h-full bg-[#060e09] border-r border-[#6ee7b7]/12">
      {/* Header */}
      <div className="px-5 pt-6 pb-4 border-b border-white/6">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-[#6ee7b7] animate-pulse shrink-0" />
          <span
            className="text-[13px] font-bold tracking-[2px] uppercase text-[#6ee7b7]"
            style={{ fontFamily: 'Cinzel, serif' }}
          >
            ISFEST 2027
          </span>
        </div>
        <p className="text-[9px] tracking-[3px] uppercase text-[#6ee7b7]/40 pl-3.5 truncate">
          {roleLabel}
        </p>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 px-2.5 py-3 space-y-0.5 overflow-y-auto">
        {visibleItems.map((item) => {
          const isActive =
            item.href === '/admin' || item.href === '/'
              ? pathname === item.href
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              style={
                isActive
                  ? {
                      color: item.color,
                      backgroundColor: `rgba(${item.rgb}, 0.12)`,
                      borderColor: `rgba(${item.rgb}, 0.25)`,
                    }
                  : undefined
              }
              className={`group flex items-center gap-2.5 px-3 py-2.5 rounded-[10px] border text-[10px] font-bold uppercase tracking-[1.5px] transition-all ${
                isActive
                  ? ''
                  : 'border-transparent text-white/35 hover:text-[#6ee7b7] hover:bg-[#6ee7b7]/8 hover:border-[#6ee7b7]/18'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full shrink-0 transition-opacity ${
                  isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                }`}
                style={{ backgroundColor: item.color }}
              />
              <span style={{ fontFamily: 'Cinzel, serif' }} className="truncate">
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>

      <div className="h-px bg-white/6 mx-2.5" />

      {/* Footer Logout */}
      <div className="px-2.5 pt-3 pb-5 space-y-2">
        <div className="px-3 py-1.5 text-[10px] font-mono text-[#6ee7b7]/55 truncate">
          @{username}
        </div>
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          style={{ fontFamily: 'Cinzel, serif' }}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-[10px] border border-transparent text-[10px] font-bold uppercase tracking-[1.5px] text-red-400/55 hover:text-red-300 hover:bg-red-500/10 hover:border-red-400/20 transition-all cursor-pointer disabled:opacity-50"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-red-400 shrink-0" />
          <span>{loggingOut ? 'Keluar...' : 'Keluar'}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="relative min-h-screen flex bg-[#050806] text-[#f5e6c8]">
      {/* Global Scenic Admin Background */}
      <div aria-hidden="true" className="fixed inset-0 z-0 pointer-events-none">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: 'url(/assets/admin/cabin-night.webp)' }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(135deg, rgba(2,8,20,0.88) 0%, rgba(4,12,8,0.82) 100%)',
          }}
        />
      </div>

      {/* Desktop Fixed Sidebar (220px matching 2026) */}
      <aside className="hidden md:flex md:w-[220px] md:flex-col md:fixed md:inset-y-0 z-30">
        {sidebarBody}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-50 bg-black/75 md:hidden flex"
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="w-[230px] h-full flex flex-col relative"
          >
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute top-3 right-3 z-10 p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/10 cursor-pointer"
              aria-label="Tutup menu"
            >
              <X className="w-4 h-4" />
            </button>
            {sidebarBody}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="relative z-10 flex-1 md:pl-[220px] flex flex-col min-w-0">
        {/* Mobile Header */}
        <header className="md:hidden sticky top-0 z-20 bg-[#060e09]/95 border-b border-[#6ee7b7]/12 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="p-2 rounded-lg bg-[#0d1a12] border border-[#6ee7b7]/20 text-[#6ee7b7] cursor-pointer"
              aria-label="Buka menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <span
              className="text-xs font-bold tracking-[3px] uppercase text-[#6ee7b7]"
              style={{ fontFamily: 'Cinzel, serif' }}
            >
              ISFEST 2027
            </span>
          </div>
          <span className="text-[10px] font-mono text-[#6ee7b7]/60">@{username}</span>
        </header>

        <main className="flex-1 px-5 py-8 sm:px-8 sm:py-10 w-full">{children}</main>
      </div>
    </div>
  );
}
