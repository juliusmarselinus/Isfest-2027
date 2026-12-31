'use client';

import { useState, useEffect, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Compass, Eye, EyeOff, AlertCircle, Loader2 } from 'lucide-react';
import Navbar from '@/app/components/layout/Navbar';

const LOGIN_BACKGROUNDS = [
  '/assets/adventure/login-bg-1.webp',
  '/assets/adventure/login-bg-2.webp',
  '/assets/adventure/login-bg-3.webp',
];

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [bgIndex, setBgIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setBgIndex((prev) => (prev + 1) % LOGIN_BACKGROUNDS.length);
    }, 8000);
    return () => clearInterval(timer);
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Login gagal');
        return;
      }

      router.push(
        data.role === 'peserta'
          ? '/peserta'
          : data.role === 'oprec'
            ? '/admin/bph/oprecpanitia'
            : '/admin'
      );
      router.refresh();
    } catch {
      setError('Terjadi kesalahan. Coba lagi.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-screen flex flex-col bg-[#081c12] text-[#f4ede0]">
      {/* Full-size Scenic Jungle Backgrounds (smooth cross-fade) */}
      <div aria-hidden="true" className="fixed inset-0 z-0 pointer-events-none">
        {LOGIN_BACKGROUNDS.map((src, idx) => (
          <div
            key={src}
            className={`absolute inset-0 bg-cover md:bg-[length:100%_100%] bg-center bg-no-repeat transition-opacity duration-1000 ease-in-out ${
              idx === bgIndex ? 'opacity-100' : 'opacity-0'
            }`}
            style={{ backgroundImage: `url(${src})` }}
          />
        ))}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(4,12,8,0.28) 0%, rgba(4,12,8,0.12) 50%, rgba(4,12,8,0.40) 100%)',
          }}
        />
      </div>

      <Navbar />

      <main className="relative z-10 flex-1 flex items-center justify-center pt-28 pb-12 px-4">
        <div className="w-full max-w-md rounded-3xl border border-white/30 ring-1 ring-inset ring-white/15 bg-[#04120a]/15 p-7 sm:p-9 shadow-[0_20px_60px_rgba(0,0,0,0.45)] space-y-6">
          {/* Header inside Clear Glass Frame */}
          <div className="text-center space-y-1.5">
            <p className="text-[11px] font-bold tracking-[0.25em] uppercase text-[#fde047] drop-shadow">
              ISFEST 2027
            </p>
            <div className="w-12 h-px bg-[#fde047]/60 mx-auto" />
            <h1
              className="text-2xl sm:text-3xl font-black text-[#fff8ea] tracking-wider pt-1 drop-shadow-[0_3px_12px_rgba(0,0,0,0.85)]"
              style={{ fontFamily: 'Cinzel, serif' }}
            >
              MASUK <span className="text-[#fde047]">BASECAMP</span>
            </h1>
            <p className="text-[11px] font-medium tracking-[0.18em] uppercase text-[#e6f2e8] drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
              PORTAL PESERTA &amp; PANITIA · THE NINE TRAILS ADVENTURE
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Username */}
            <label className="block space-y-1.5">
              <span className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#e6f2e8] drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)]">
                Username <span className="text-[#fde047]">*</span>
              </span>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Masukkan username..."
                required
                autoComplete="username"
                className="w-full rounded-xl bg-[#05150c]/72 border border-[#d49b28]/35 px-4 py-2.5 text-sm text-[#fff8ea] placeholder-[#8fb599]/65 focus:outline-none focus:border-[#fde047] focus:bg-[#05150c]/88 transition-colors"
              />
            </label>

            {/* Password */}
            <label className="block space-y-1.5">
              <span className="block text-[11px] font-bold uppercase tracking-[0.12em] text-[#e6f2e8] drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)]">
                Password <span className="text-[#fde047]">*</span>
              </span>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  required
                  autoComplete="current-password"
                  className="w-full rounded-xl bg-[#05150c]/72 border border-[#d49b28]/35 px-4 py-2.5 pr-11 text-sm text-[#fff8ea] placeholder-[#8fb599]/65 focus:outline-none focus:border-[#fde047] focus:bg-[#05150c]/88 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#a6c7ae] hover:text-[#fde047] transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </label>

            {/* Error */}
            {error && (
              <div className="p-3 rounded-xl bg-red-950/75 border border-red-400/55 text-red-100 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-300 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-[#fde047] via-[#facc15] to-[#f5b324] hover:brightness-105 text-[#06180e] text-xs font-black uppercase tracking-[0.14em] shadow-[0_0_24px_rgba(250,204,21,0.4)] hover:scale-[1.01] transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Memverifikasi...
                </>
              ) : (
                <>
                  <Compass className="w-4 h-4" />
                  Masuk ke Basecamp
                </>
              )}
            </button>
          </form>

          {/* Subtle scene indicator dots */}
          <div className="flex items-center justify-center gap-2 pt-1">
            {LOGIN_BACKGROUNDS.map((src, idx) => (
              <button
                key={src}
                type="button"
                onClick={() => setBgIndex(idx)}
                aria-label={`Latar ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  idx === bgIndex ? 'w-6 bg-[#fde047]' : 'w-2 bg-white/35 hover:bg-white/60'
                }`}
              />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
