'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { ChevronDown, Menu, X } from 'lucide-react';

interface NavItem {
  label: string;
  href: string;
  color: string;
  rgb: string;
  roles: string[];
}

interface NavGroup {
  id: string;
  label: string;
  color: string;
  items: NavItem[];
}

const TOP_ITEMS: NavItem[] = [
  {
    label: 'Dashboard',
    href: '/admin',
    color: '#6ee7b7',
    rgb: '110,231,183',
    roles: ['bph', 'akademik', 'nonakademik', 'funding_anggota'],
  },
];

const NAV_GROUPS: NavGroup[] = [
  {
    id: 'bph',
    label: 'Divisi BPH',
    color: '#fde047',
    items: [
      {
        label: 'Oprec Panitia',
        href: '/admin/bph/oprecpanitia',
        color: '#f5d78e',
        rgb: '245,215,142',
        roles: ['bph'],
      },
      {
        label: 'Uang Kas',
        href: '/admin/bph/kas',
        color: '#fde047',
        rgb: '253,224,71',
        roles: ['bph'],
      },
      {
        label: 'Panitia',
        href: '/admin/bph/panitia',
        color: '#fbbf24',
        rgb: '251,191,36',
        roles: ['bph'],
      },
    ],
  },
  {
    id: 'divisi',
    label: 'Divisi Lainnya',
    color: '#6ee7b7',
    items: [
      {
        label: 'Akademik',
        href: '/admin/aka',
        color: '#a78bfa',
        rgb: '167,139,250',
        roles: ['bph', 'akademik'],
      },
      {
        label: 'Non-Akademik',
        href: '/admin/nonaka',
        color: '#f472b6',
        rgb: '244,114,182',
        roles: ['bph', 'nonakademik'],
      },
      {
        label: 'Sponsor & Funding',
        href: '/admin/sponsorfunding',
        color: '#38bdf8',
        rgb: '56,189,248',
        roles: ['bph', 'sponsorfunding', 'funding_anggota'],
      },
    ],
  },
  {
    id: 'regis',
    label: 'Registrasi',
    color: '#34d399',
    items: [
      {
        label: 'Dashboard',
        href: '/admin/loxregis/regis',
        color: '#34d399',
        rgb: '52,211,153',
        roles: ['bph', 'lo'],
      },
      {
        label: 'Semua Pendaftar',
        href: '/admin/loxregis/regis/peserta',
        color: '#6ee7b7',
        rgb: '110,231,183',
        roles: ['bph', 'lo'],
      },
    ],
  },
  {
    id: 'lo',
    label: 'LO Monitor',
    color: '#fde047',
    items: [
      {
        label: 'Pemantauan LO',
        href: '/admin/loxregis/lo/pemantauan',
        color: '#38bdf8',
        rgb: '56,189,248',
        roles: ['bph', 'lo'],
      },
      {
        label: 'Plotting Anggota',
        href: '/admin/loxregis/lo/plotting',
        color: '#fde047',
        rgb: '253,224,71',
        roles: ['bph', 'lo'],
      },
      {
        label: 'Approval Edit',
        href: '/admin/loxregis/lo/approval',
        color: '#fb923c',
        rgb: '251,146,60',
        roles: ['bph', 'lo'],
      },
      {
        label: 'Lihat Anggota',
        href: '/admin/loxregis/lo/anggota',
        color: '#a7f3d0',
        rgb: '167,243,208',
        roles: ['bph', 'lo', 'lo_anggota'],
      },
    ],
  },
];

const SPONSOR_FUNDING_ITEMS: NavItem[] = [
  {
    label: 'Ploting & Akun',
    href: '/admin/sponsorfunding?tab=plotting',
    color: '#a78bfa',
    rgb: '167,139,250',
    roles: ['sponsorfunding'],
  },
  {
    label: 'Rekap Divisi',
    href: '/admin/sponsorfunding?tab=rekap',
    color: '#38bdf8',
    rgb: '56,189,248',
    roles: ['sponsorfunding'],
  },
];

const BOTTOM_ITEMS: NavItem[] = [
  {
    label: 'Home',
    href: '/',
    color: '#94a3b8',
    rgb: '148,163,184',
    roles: ['bph', 'lo', 'akademik', 'nonakademik', 'sponsorfunding', 'funding_anggota'],
  },
];

function getAdminBackground(pathname: string): string {
  if (pathname.startsWith('/admin/bph/oprecpanitia')) return '/assets/adventure/oprec-bg.webp';
  if (pathname.startsWith('/admin/bph/kas')) return '/assets/adventure/kas-bg.webp';
  if (pathname.startsWith('/admin/bph/panitia')) return '/assets/adventure/valley-camp-bg.webp';
  if (pathname.startsWith('/admin/aka')) return '/assets/adventure/oprec-siang.webp';
  if (pathname.startsWith('/admin/nonaka')) return '/assets/adventure/oprec-sore.webp';
  if (pathname.startsWith('/admin/loxregis/lo/pemantauan')) return '/assets/adventure/kas-bg.webp';
  if (pathname.startsWith('/admin/loxregis/lo/plotting')) return '/assets/adventure/oprec-siang.webp';
  if (pathname.startsWith('/admin/loxregis/lo/approval')) return '/assets/adventure/oprec-sore.webp';
  if (pathname.startsWith('/admin/loxregis/lo/anggota')) return '/assets/adventure/login-bg-1.webp';
  if (pathname.startsWith('/admin/loxregis/regis/peserta')) return '/assets/adventure/login-bg-2.webp';
  if (pathname.startsWith('/admin/loxregis')) return '/assets/admin/jungle-lanterns.webp';
  if (pathname.startsWith('/admin/sponsorfunding')) return '/assets/adventure/login-bg-2.webp';
  if (pathname === '/admin') return '/assets/admin/cabin-day.webp';
  return '/assets/adventure/login-bg-3.webp';
}

const ROLE_LABELS: Record<string, string> = {
  bph: 'BPH · Guiders',
  lo: 'LO x Regis',
  oprec: 'Oprec Panitia',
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
  const searchParams = useSearchParams();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    bph: true,
    divisi: true,
  });

  const isBph = role === 'bph';
  const isSponsorFunding = role === 'sponsorfunding';

  const visibleTop = isSponsorFunding
    ? SPONSOR_FUNDING_ITEMS
    : TOP_ITEMS.filter((item) => item.roles.includes(role));

  const visibleGroups = isBph
    ? NAV_GROUPS.map((group) => ({
        ...group,
        items: group.items.filter((item) => item.roles.includes(role)),
      })).filter((group) => group.items.length > 0)
    : [];

  const flatRoleItems =
    !isBph && !isSponsorFunding
      ? NAV_GROUPS.flatMap((g) => g.items).filter((item) => item.roles.includes(role))
      : [];

  const visibleBottom = BOTTOM_ITEMS.filter((item) => item.roles.includes(role));
  const roleLabel = ROLE_LABELS[role] ?? role;

  function toggleGroup(id: string) {
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function renderNavLink(item: NavItem, isSub = false) {
    let isActive = false;
    if (item.href.includes('?tab=')) {
      const [itemPath, itemQuery] = item.href.split('?');
      const itemTab = new URLSearchParams(itemQuery).get('tab');
      const currentTab = searchParams.get('tab') || 'rekap';
      isActive = pathname === itemPath && currentTab === itemTab;
    } else {
      isActive =
        item.href === '/admin' || item.href === '/' || item.href === '/admin/loxregis/regis'
          ? pathname === item.href
          : pathname.startsWith(item.href);
    }

    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={() => setMobileOpen(false)}
        style={
          isActive
            ? {
                color: item.color,
                backgroundColor: `rgba(${item.rgb}, 0.14)`,
                borderColor: `rgba(${item.rgb}, 0.35)`,
              }
            : undefined
        }
        className={`group flex items-center gap-2.5 ${
          isSub ? 'pl-3.5 pr-3 py-2' : 'px-3 py-2.5'
        } rounded-xl border text-[10px] font-bold uppercase tracking-[1.5px] transition-all ${
          isActive
            ? 'shadow-sm'
            : 'border-transparent text-[#fff8ea]/85 hover:text-[#fde047] hover:bg-white/10 hover:border-white/20'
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
  }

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
    <div className="flex flex-col h-full bg-[#04120a]/30 backdrop-blur-md border-r border-white/25 ring-1 ring-inset ring-white/10 shadow-[0_14px_40px_rgba(2,10,6,0.45)]">
      {/* Header */}
      <div className="px-5 pt-6 pb-4 border-b border-white/15">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-[#fde047] animate-pulse shrink-0" />
          <span
            className="text-[13px] font-bold tracking-[2px] uppercase text-[#fde047] drop-shadow"
            style={{ fontFamily: 'Cinzel, serif' }}
          >
            ISFEST 2027
          </span>
        </div>
        <p className="text-[9px] tracking-[3px] uppercase text-[#fff8ea]/80 pl-3.5 truncate drop-shadow">
          {roleLabel}
        </p>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 px-2.5 py-3 space-y-1.5 overflow-y-auto">
        {visibleTop.map((item) => renderNavLink(item))}
        {flatRoleItems.map((item) => renderNavLink(item))}

        {visibleGroups.map((group) => {
          const isOpen = openGroups[group.id] ?? true;
          const hasActiveChild = group.items.some((i) => pathname.startsWith(i.href));

          return (
            <div key={group.id} className="pt-1">
              <button
                type="button"
                onClick={() => toggleGroup(group.id)}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-[1.8px] transition-colors cursor-pointer ${
                  hasActiveChild
                    ? 'text-[#fde047]'
                    : 'text-[#fff8ea]/70 hover:text-[#fde047] hover:bg-white/5'
                }`}
                style={{ fontFamily: 'Cinzel, serif' }}
              >
                <span className="truncate">{group.label}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {isOpen && (
                <div className="mt-1 ml-2.5 pl-2 border-l border-white/15 space-y-0.5">
                  {group.items.map((item) => renderNavLink(item, true))}
                </div>
              )}
            </div>
          );
        })}

        {visibleBottom.length > 0 && (
          <div className="pt-1 border-t border-white/10">
            {visibleBottom.map((item) => renderNavLink(item))}
          </div>
        )}
      </nav>

      <div className="h-px bg-white/15 mx-2.5" />

      {/* Footer Logout */}
      <div className="px-2.5 pt-3 pb-5 space-y-2">
        <div className="px-3 py-1.5 text-[10px] font-mono text-[#fde047]/75 truncate">
          @{username}
        </div>
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          style={{ fontFamily: 'Cinzel, serif' }}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-[10px] border border-transparent text-[10px] font-bold uppercase tracking-[1.5px] text-red-300/80 hover:text-red-200 hover:bg-red-500/15 hover:border-red-400/30 transition-all cursor-pointer disabled:opacity-50"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-red-400 shrink-0" />
          <span>{loggingOut ? 'Keluar...' : 'Keluar'}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="relative min-h-screen flex bg-[#081c12] text-[#f4ede0]">
      {/* Scenic Adventure Jungle Background (distinct per admin route) */}
      <div aria-hidden="true" className="fixed inset-0 z-0 pointer-events-none">
        <div
          className="absolute inset-0 bg-cover md:bg-[length:100%_100%] bg-center bg-no-repeat transition-all duration-500"
          style={{ backgroundImage: `url(${getAdminBackground(pathname)})` }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(4,12,8,0.42) 0%, rgba(4,12,8,0.22) 45%, rgba(4,12,8,0.58) 100%)',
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
      <div className="relative flex-1 md:pl-[220px] flex flex-col min-w-0">
        {/* Mobile Header */}
        <header className="md:hidden sticky top-0 z-20 bg-[#04120a]/45 backdrop-blur-md border-b border-white/20 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="p-2 rounded-lg bg-white/10 border border-white/25 text-[#fde047] cursor-pointer"
              aria-label="Buka menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <span
              className="text-xs font-bold tracking-[3px] uppercase text-[#fde047] drop-shadow"
              style={{ fontFamily: 'Cinzel, serif' }}
            >
              ISFEST 2027
            </span>
          </div>
          <span className="text-[10px] font-mono text-[#fff8ea]/85">@{username}</span>
        </header>

        <main className="flex-1 px-5 py-8 sm:px-8 sm:py-10 w-full">{children}</main>
      </div>
    </div>
  );
}
