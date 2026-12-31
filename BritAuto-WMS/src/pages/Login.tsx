import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { apiFetch } from '../lib/api';
import { BritLogo } from '../components/domain/BritLogo';
import { HeroArtworkBackdrop } from '../components/domain/FamilyCharacters';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Field';
import type { Role } from '../../server/domain/src/auth';

const DEMO_PRESETS: { username: string; label: string; role: Role; desc: string }[] = [
  { username: 'sari', label: 'Sari Wulandari', role: 'SA', desc: 'Penerimaan, WO, Invoice' },
  { username: 'hasan', label: 'Hasan Basri', role: 'KR', desc: 'Penugasan & Jam Kerja' },
  { username: 'andi', label: 'Andi Pratama', role: 'TK', desc: 'Pekerjaan Saya' },
  { username: 'spare', label: 'Hendra Wijaya', role: 'SP', desc: 'Stok & Opname Part' },
  { username: 'admin', label: 'Rina Kartika', role: 'AD', desc: 'Master, Biaya, Audit' },
  { username: 'agus', label: 'Agus Darmawan', role: 'PM', desc: 'Dasbor Eksekutif' },
];

const IS_DEMO_MODE = import.meta.env.DEV || import.meta.env.VITE_DEMO_MODE === 'true';

export const LoginPage: React.FC = () => {
  const [username, setUsername] = useState(IS_DEMO_MODE ? 'sari' : '');
  const [password, setPassword] = useState(IS_DEMO_MODE ? (import.meta.env.VITE_DEMO_PASSWORD || 'Brit2026!') : '');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await apiFetch<{ token: string; user: any }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      });
      login(res.token, res.user);
      if (res.user.role === 'TK') {
        navigate('/my-jobs');
      } else if (res.user.role === 'PM' && window.innerWidth < 768) {
        navigate('/owner/mobile');
      } else {
        navigate('/dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'Login gagal');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectPreset = (u: string) => {
    if (!IS_DEMO_MODE) return;
    setUsername(u);
    setPassword(import.meta.env.VITE_DEMO_PASSWORD || 'Brit2026!');
  };

  return (
    <div className="min-h-screen bg-[#FFFFFF] flex flex-col justify-center items-center p-4 sm:p-6 relative overflow-hidden">
      <HeroArtworkBackdrop width={1520} className="opacity-95" />
      <div className="w-full max-w-[430px] space-y-6 relative z-10">
        <div className="text-center flex flex-col items-center">
          <div className="p-3 rounded-[18px] bg-white/95 border border-[#E6E8EC] shadow-[0_6px_20px_rgba(0,0,0,0.06)]">
            <BritLogo size={38} showText={false} />
          </div>
          <h1 className="font-display text-[32px] font-medium text-[var(--ba-ink)] mt-4 tracking-[-0.035em] bg-white/80 backdrop-blur-[2px] px-4 rounded-full">
            Brit Auto WMS
          </h1>
          <p className="text-[14px] text-[var(--ba-ink-secondary)] mt-1 bg-white/80 backdrop-blur-[2px] px-3 rounded-full">
            Masuk untuk mengelola operasional bengkel
          </p>
        </div>

        <div className="rounded-[28px] bg-white/95 backdrop-blur-md border border-[#E6E8EC] p-6 sm:p-7 shadow-[0_4px_12px_rgba(0,0,0,0.04),0_20px_48px_rgba(0,0,0,0.07)] space-y-5">
          {error && (
            <div className="p-3 rounded-[14px] bg-[var(--ba-error-bg)] border border-[var(--ba-error)]/40 text-[var(--ba-error)] text-[12.5px] font-medium text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <Input
              label="Username"
              name="username"
              value={username}
              onChange={e => setUsername(e.target.value)}
              placeholder="Username akun"
              required
            />

            <Input
              label="Kata Sandi"
              type="password"
              name="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />

            <div className="pt-1.5">
              <Button type="submit" variant="primary" className="w-full h-11 rounded-full text-[14px]" disabled={loading}>
                {loading ? 'Memeriksa...' : 'Masuk'}
              </Button>
            </div>
          </form>

          {IS_DEMO_MODE && (
          <div className="pt-3.5 border-t border-[var(--ba-border-subtle)]">
            <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--ba-ink-muted)] mb-2 text-center">
              Pilih Akun Demo
            </p>
            <div className="grid grid-cols-2 gap-2">
              {DEMO_PRESETS.map(preset => {
                const active = username === preset.username;
                return (
                  <button
                    key={preset.username}
                    type="button"
                    onClick={() => handleSelectPreset(preset.username)}
                    className={`p-2.5 rounded-[14px] text-left transition-all duration-150 active:scale-[0.98] cursor-pointer border ${
                      active
                        ? 'bg-[var(--ba-accent-soft)] border-[var(--ba-primary)] text-[var(--ba-ink)] shadow-[var(--shadow-xs)]'
                        : 'bg-[var(--ba-inset)]/60 border-[var(--ba-border-subtle)] text-[var(--ba-ink-secondary)] hover:border-[var(--ba-border)] hover:text-[var(--ba-ink)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-semibold text-[12px] truncate">
                        {preset.label.split(' ')[0]}
                      </span>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-[4px] bg-[var(--ba-surface)] border border-[var(--ba-border-subtle)] text-[var(--ba-ink)] leading-none">
                        {preset.role}
                      </span>
                    </div>
                    <div className="text-[11px] text-[var(--ba-ink-muted)] leading-snug mt-0.5">
                      {preset.desc}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
          )}
        </div>

        <div className="text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/90 border border-[#E6E8EC] text-[12.5px] font-semibold text-[var(--ba-ink-secondary)] hover:text-[var(--ba-ink)] shadow-[0_2px_8px_rgba(0,0,0,0.04)] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Kembali ke Halaman Utama</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
