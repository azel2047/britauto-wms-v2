import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { apiFetch } from '../lib/api';
import { BritLogo } from '../components/domain/BritLogo';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Field';
import type { Role } from '../../server/domain/src/auth';

const DEMO_PRESETS: { username: string; label: string; role: Role; desc: string }[] = [
  { username: 'sari', label: 'Sari Wulandari', role: 'SA', desc: 'Penerimaan, WO, Invoice, Garansi' },
  { username: 'hasan', label: 'Hasan Basri', role: 'KR', desc: 'Papan Penugasan & Jam Kerja' },
  { username: 'andi', label: 'Andi Pratama', role: 'TK', desc: 'Pekerjaan Saya (Clock On/Off)' },
  { username: 'spare', label: 'Hendra Wijaya', role: 'SP', desc: 'Katalog Suku Cadang & Opname' },
  { username: 'admin', label: 'Rina Kartika', role: 'AD', desc: 'Master Data, Biaya, Audit' },
  { username: 'agus', label: 'Agus Darmawan', role: 'PM', desc: 'Dasbor Eksekutif Pemilik' },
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
        navigate('/');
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
    <div className="min-h-screen bg-[#F4F3F1] flex flex-col justify-center items-center p-4 sm:p-6">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center flex flex-col items-center">
          <BritLogo size={48} showText={true} />
          <h1 className="text-[24px] font-bold text-[#111111] mt-3 tracking-tight">
            Masuk ke Sistem
          </h1>
          <p className="text-[13px] font-medium text-[#5B5B5B] mt-1">
            Workshop Management System mobil Inggris
          </p>
        </div>

        <div className="rounded-[24px] bg-white border border-[#E7E5E2] p-6 sm:p-8 shadow-[0_12px_32px_rgba(17,17,17,0.06)] space-y-5">
          {error && (
            <div className="p-3.5 rounded-[16px] bg-[#FCE8E6] border border-[#B42318] text-[#B42318] text-[13px] font-semibold text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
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

            <div className="pt-2">
              <Button type="submit" variant="primary" className="w-full h-11" disabled={loading}>
                {loading ? 'Memeriksa...' : 'Masuk'}
              </Button>
            </div>
          </form>

          <div className="pt-4 border-t border-[#E7E5E2]">
            <p className="text-[12px] font-semibold text-[#6B6B6B] mb-2.5 text-center">
              Pilih Akun Demo Cepat
            </p>
            <div className="grid grid-cols-2 gap-2">
              {DEMO_PRESETS.map(preset => (
                <button
                  key={preset.username}
                  type="button"
                  onClick={() => handleSelectPreset(preset.username)}
                  className={`p-2.5 rounded-[16px] text-left transition-all cursor-pointer border ${
                    username === preset.username
                      ? 'bg-[#FDE6DD] border-[#CC4317] text-[#111111]'
                      : 'bg-[#F3F2F0] border-transparent text-[#5B5B5B] hover:text-[#111111]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[12px]">{preset.label.split(' ')[0]}</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-white text-[#111111]">
                      {preset.role}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#6B6B6B] truncate mt-0.5">{preset.desc}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
