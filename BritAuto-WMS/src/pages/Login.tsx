import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { apiFetch } from '../lib/api';
import { BritLogo } from '../components/domain/BritLogo';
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

export const LoginPage: React.FC = () => {
  const [username, setUsername] = useState('sari');
  const [password, setPassword] = useState('Brit2026!');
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
    setUsername(u);
    setPassword('Brit2026!');
  };

  return (
    <div className="min-h-screen bg-[var(--ba-canvas)] flex flex-col justify-center items-center p-4 sm:p-6">
      <div className="w-full max-w-[400px] space-y-5">
        <div className="text-center flex flex-col items-center">
          <BritLogo size={38} showText={false} />
          <h1 className="text-[20px] font-bold text-[var(--ba-ink)] mt-3 tracking-tight">
            Brit Auto WMS
          </h1>
          <p className="text-[13px] text-[var(--ba-ink-secondary)] mt-0.5">
            Masuk untuk mengelola operasional bengkel
          </p>
        </div>

        <div className="rounded-[12px] bg-[var(--ba-surface)] border border-[var(--ba-border)] p-5 sm:p-6 shadow-[var(--shadow-xs)] space-y-4">
          {error && (
            <div className="p-3 rounded-[8px] bg-[var(--ba-error-bg)] border border-[var(--ba-error)]/40 text-[var(--ba-error)] text-[12.5px] font-medium text-center">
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

            <div className="pt-1">
              <Button type="submit" variant="primary" className="w-full h-9.5" disabled={loading}>
                {loading ? 'Memeriksa...' : 'Masuk'}
              </Button>
            </div>
          </form>

          <div className="pt-3.5 border-t border-[var(--ba-border-subtle)]">
            <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--ba-ink-muted)] mb-2 text-center">
              Pilih Akun Demo
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {DEMO_PRESETS.map(preset => {
                const active = username === preset.username;
                return (
                  <button
                    key={preset.username}
                    type="button"
                    onClick={() => handleSelectPreset(preset.username)}
                    className={`p-2 rounded-[8px] text-left transition-colors cursor-pointer border ${
                      active
                        ? 'bg-[var(--ba-accent-soft)] border-[var(--ba-primary)] text-[var(--ba-ink)]'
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
                    <div className="text-[11px] text-[var(--ba-ink-muted)] truncate mt-0.5">
                      {preset.desc}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--ba-ink-secondary)] hover:text-[var(--ba-ink)] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Kembali ke Halaman Utama</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
