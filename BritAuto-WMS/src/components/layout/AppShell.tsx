import React, { useState, useRef, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Home,
  ClipboardList,
  Car,
  UserCheck,
  Wrench,
  Package,
  ClipboardCheck,
  FileText,
  ShieldAlert,
  BellRing,
  BarChart3,
  Hammer,
  Wallet,
  Settings,
  History,
  Tv,
  Bell,
  LogOut,
  Menu,
  X,
  WifiOff,
} from 'lucide-react';
import { useAuth } from '../../lib/auth';
import { apiFetch } from '../../lib/api';
import { ROLE_LABELS, formatDateTimeId } from '../../lib/format';
import { useRealtimeSse } from '../../lib/sse';
import { useOnlineStatus } from '../../lib/usePWAInstall';
import { BritLogo } from '../domain/BritLogo';
import { SearchPill } from '../ui/Field';
import type { Role } from '../../../server/domain/src/auth';

export interface RoleNavItem {
  to: string;
  label: string;
  icon: React.ElementType;
}

export const ROLE_NAVIGATION: Record<Role, RoleNavItem[]> = {
  SA: [
    { to: '/', label: 'Beranda', icon: Home },
    { to: '/work-orders', label: 'Work Order', icon: ClipboardList },
    { to: '/vehicles', label: 'Kendaraan', icon: Car },
    { to: '/invoices', label: 'Invoice', icon: FileText },
    { to: '/reminders', label: 'Pengingat', icon: BellRing },
    { to: '/complaints', label: 'Komplain', icon: ShieldAlert },
  ],
  KR: [
    { to: '/', label: 'Beranda', icon: Home },
    { to: '/assignments', label: 'Tugaskan', icon: UserCheck },
    { to: '/work-orders', label: 'Work Order', icon: ClipboardList },
    { to: '/tools', label: 'Alat', icon: Hammer },
  ],
  TK: [
    { to: '/my-jobs', label: 'Pekerjaan', icon: Wrench },
    { to: '/tools', label: 'Alat', icon: Hammer },
  ],
  SP: [
    { to: '/', label: 'Beranda', icon: Home },
    { to: '/work-orders', label: 'Pakai Part', icon: ClipboardList },
    { to: '/parts', label: 'Stok', icon: Package },
    { to: '/opnames', label: 'Opname', icon: ClipboardCheck },
  ],
  AD: [
    { to: '/', label: 'Beranda', icon: Home },
    { to: '/master', label: 'Pengguna', icon: Settings },
    { to: '/expenses', label: 'Pengeluaran', icon: Wallet },
    { to: '/reports', label: 'Laporan', icon: BarChart3 },
    { to: '/work-orders', label: 'Work Order', icon: ClipboardList },
    { to: '/audit-logs', label: 'Audit Log', icon: History },
  ],
  PM: [
    { to: '/', label: 'Ringkasan', icon: Home },
    { to: '/performance', label: 'Kinerja', icon: BarChart3 },
    { to: '/reports', label: 'Laporan', icon: FileText },
    { to: '/parts', label: 'Stok', icon: Package },
  ],
};

export function getHomeRouteForRole(role: Role): string {
  if (role === 'TK') return '/my-jobs';
  return '/';
}

const DEMO_ACCOUNTS: { username: string; label: string; role: Role }[] = [
  { username: 'sari', label: 'Sari (SA)', role: 'SA' },
  { username: 'hasan', label: 'Hasan (KR)', role: 'KR' },
  { username: 'andi', label: 'Andi (TK)', role: 'TK' },
  { username: 'budi', label: 'Budi (TK)', role: 'TK' },
  { username: 'candra', label: 'Candra (TK)', role: 'TK' },
  { username: 'dedi', label: 'Dedi (TK)', role: 'TK' },
  { username: 'spare', label: 'Hendra (SP)', role: 'SP' },
  { username: 'admin', label: 'Rina (AD)', role: 'AD' },
  { username: 'agus', label: 'Agus (PM)', role: 'PM' },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, login, logout, showToast } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [topSearch, setTopSearch] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  useRealtimeSse();
  const isOnline = useOnlineStatus();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const { data: notifications = [] } = useQuery<any[]>({
    queryKey: ['notifications'],
    queryFn: () => apiFetch('/notifications'),
    enabled: !!user,
  });

  const markReadMutation = useMutation({
    mutationFn: (id: number) => apiFetch(`/notifications/${id}/read`, { method: 'PATCH' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });

  if (!user) return <>{children}</>;

  const visibleNav = ROLE_NAVIGATION[user.role] || ROLE_NAVIGATION.SA;
  const safeNotifications = Array.isArray(notifications) ? notifications : [];
  const unreadCount = safeNotifications.filter(n => !n.read_at).length;

  const isTechnician = user.role === 'TK';
  const isOwner = user.role === 'PM';
  const hasMobileBottomNav = isTechnician || isOwner;

  const handleQuickSwitch = async (username: string) => {
    try {
      const res = await apiFetch<{ token: string; user: any }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password: 'Brit2026!' }),
      });
      login(res.token, res.user);
      queryClient.clear();
      showToast(`Beralih ke ${res.user.name} (${ROLE_LABELS[res.user.role as Role]})`, 'info');
      navigate(getHomeRouteForRole(res.user.role as Role));
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleTopSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topSearch.trim()) return;
    setMobileMenuOpen(false);
    navigate(`/vehicles?q=${encodeURIComponent(topSearch.trim())}`);
  };

  const todayStr = new Date().toLocaleDateString('id-ID', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
  });

  return (
    <div className="min-h-screen flex bg-[#F4F3F1] text-[#111111]">
      {/* 88px Icon Rail Sidebar (desktop/tablet >=768px) */}
      <aside
        aria-label="Navigasi Utama"
        className="hidden md:flex flex-col w-[88px] shrink-0 bg-white border-r border-[#E7E5E2] sticky top-0 h-screen z-30 no-print select-none items-center py-5 justify-between"
      >
        <div className="flex flex-col items-center gap-6 w-full">
          <NavLink to="/" title="Brit Auto" aria-label="Beranda Brit Auto">
            <BritLogo size={36} showText={false} />
          </NavLink>

          <nav className="flex flex-col items-center gap-3 w-full px-2" aria-label="Menu Peran">
            {visibleNav.map(item => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  title={item.label}
                  aria-label={item.label}
                  className={({ isActive }) =>
                    `flex flex-col items-center justify-center gap-1 w-16 h-14 rounded-[16px] transition-all group ${
                      isActive
                        ? 'text-[#CC4317]'
                        : 'text-[#6B6B6B] hover:text-[#111111] hover:bg-[#F3F2F0]'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                          isActive
                            ? 'bg-[#F25C2A] text-white shadow-sm'
                            : 'bg-transparent text-inherit'
                        }`}
                      >
                        <Icon className="w-4 h-4 stroke-[2]" aria-hidden="true" />
                      </div>
                      <span className="text-[11px] font-semibold tracking-tight text-center truncate max-w-full leading-none">
                        {item.label}
                      </span>
                    </>
                  )}
                </NavLink>
              );
            })}

            {(user.role === 'SA' || user.role === 'KR' || user.role === 'AD' || user.role === 'PM') && (
              <NavLink
                to="/waiting-room"
                title="Layar Tunggu"
                aria-label="Layar Tunggu"
                className="flex flex-col items-center justify-center gap-1 w-16 h-14 rounded-[16px] text-[#6B6B6B] hover:text-[#111111] hover:bg-[#F3F2F0] transition-all"
              >
                <div className="w-9 h-9 rounded-full flex items-center justify-center">
                  <Tv className="w-4 h-4 stroke-[2]" aria-hidden="true" />
                </div>
                <span className="text-[11px] font-semibold tracking-tight text-center truncate max-w-full leading-none">
                  Layar
                </span>
              </NavLink>
            )}
          </nav>
        </div>

        {/* Bottom Rail Actions: Role Switch & Logout */}
        <div className="flex flex-col items-center gap-3 w-full px-2 pt-3 border-t border-[#E7E5E2]">
          <select
            id="sidebar-role-switch"
            aria-label="Ganti Peran Demo"
            value={user.username}
            onChange={e => handleQuickSwitch(e.target.value)}
            className="w-16 h-7 rounded-full bg-[#F3F2F0] text-[#111111] text-[11px] font-bold px-1 text-center border-none cursor-pointer"
          >
            {DEMO_ACCOUNTS.map(acc => (
              <option key={acc.username} value={acc.username}>
                {acc.role}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={async () => {
              await logout();
              navigate('/login');
            }}
            title="Keluar"
            aria-label="Keluar"
            className="w-10 h-10 rounded-full flex items-center justify-center text-[#6B6B6B] hover:text-[#B42318] hover:bg-[#FCE8E6] transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4 stroke-[2]" aria-hidden="true" />
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar: Logo (mobile) / Search Pill / Date Chip / Notif / Avatar */}
        <header className="h-16 bg-[#F4F3F1] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-20 no-print">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            {!isTechnician && (
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Buka menu"
                className="md:hidden w-10 h-10 rounded-full flex items-center justify-center text-[#111111] hover:bg-white shrink-0 cursor-pointer"
              >
                <Menu className="w-5 h-5 stroke-[2]" aria-hidden="true" />
              </button>
            )}

            <div className="md:hidden">
              <BritLogo size={30} showText={false} />
            </div>

            <div className="w-full max-w-md hidden sm:block">
              <SearchPill
                value={topSearch}
                onChange={setTopSearch}
                onSubmit={handleTopSearchSubmit}
                inputRef={searchInputRef}
              />
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {/* Date Chip */}
            <div className="hidden lg:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E7E5E2] text-[13px] font-semibold text-[#111111]">
              <span className="w-2 h-2 rounded-full bg-[#F25C2A]" />
              <span>{todayStr}</span>
            </div>

            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen(o => !o)}
                aria-label={`Notifikasi (${unreadCount} belum dibaca)`}
                aria-expanded={notifOpen}
                className="relative w-10 h-10 rounded-full bg-white border border-[#E7E5E2] flex items-center justify-center text-[#111111] hover:bg-[#F3F2F0] transition-colors cursor-pointer"
              >
                <Bell className="w-4 h-4 stroke-[2]" aria-hidden="true" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-[#F25C2A] ring-2 ring-white" />
                )}
              </button>

              {notifOpen && (
                <div
                  role="region"
                  aria-label="Notifikasi"
                  className="absolute right-0 mt-2 w-[calc(100vw-2rem)] max-w-sm bg-white border border-[#E7E5E2] rounded-[24px] shadow-[0_12px_32px_rgba(17,17,17,0.12)] z-50 overflow-hidden"
                >
                  <div className="px-5 py-3.5 border-b border-[#E7E5E2] flex items-center justify-between">
                    <span className="font-bold text-[14px] text-[#111111]">Notifikasi</span>
                    <span className="text-[12px] font-medium text-[#6B6B6B] tabular-nums">
                      {unreadCount} baru
                    </span>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-[#E7E5E2]">
                    {safeNotifications.length === 0 ? (
                      <div className="p-6 text-center text-[13px] text-[#6B6B6B]">
                        Tidak ada notifikasi.
                      </div>
                    ) : (
                      safeNotifications.map((n: any) => (
                        <div
                          key={n.id}
                          className={`p-3.5 text-[13px] flex items-start justify-between gap-3 ${
                            !n.read_at ? 'bg-[#FDE6DD]/40' : ''
                          }`}
                        >
                          <div className="space-y-1">
                            <p className="font-medium text-[#111111]">{n.message}</p>
                            <p className="text-[11px] text-[#6B6B6B] tabular-nums">
                              {formatDateTimeId(n.created_at)}
                            </p>
                          </div>
                          {!n.read_at && (
                            <button
                              type="button"
                              onClick={() => markReadMutation.mutate(n.id)}
                              className="text-[12px] font-semibold text-[#CC4317] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              Tandai
                            </button>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* User Pill / Avatar */}
            <div className="flex items-center gap-2 pl-2 border-l border-[#E7E5E2]">
              <div className="w-9 h-9 rounded-full bg-[#111111] text-white flex items-center justify-center font-bold text-[13px]">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="hidden sm:flex flex-col text-left">
                <span className="text-[13px] font-bold text-[#111111] leading-none truncate max-w-[120px]">
                  {user.name}
                </span>
                <span className="text-[11px] font-medium text-[#6B6B6B] mt-0.5 leading-none">
                  {ROLE_LABELS[user.role]}
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Content area: max-width 1440px */}
        <main
          className={`flex-1 w-full max-w-[1440px] mx-auto p-4 sm:p-6 lg:p-8 overflow-x-hidden ${
            hasMobileBottomNav ? 'pb-24 md:pb-8' : 'pb-10'
          }`}
        >
          {children}
        </main>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && !isTechnician && (
        <div
          className="fixed inset-0 z-50 md:hidden flex no-print"
          role="dialog"
          aria-modal="true"
          aria-label="Menu Navigasi"
        >
          <div className="fixed inset-0 bg-[#111111]/40 backdrop-blur-xs" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative w-72 max-w-[85vw] bg-white text-[#111111] flex flex-col h-full z-10 shadow-2xl">
            <div className="h-16 px-5 flex items-center justify-between border-b border-[#E7E5E2]">
              <BritLogo size={32} showText={true} />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Tutup menu"
                className="w-9 h-9 rounded-full flex items-center justify-center text-[#6B6B6B] hover:text-[#111111] hover:bg-[#F3F2F0] cursor-pointer"
              >
                <X className="w-5 h-5 stroke-[2]" aria-hidden="true" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto p-4 space-y-1.5" aria-label="Menu Mobile">
              {visibleNav.map(item => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3.5 h-11 px-4 rounded-full text-[14px] font-semibold transition-colors ${
                        isActive
                          ? 'bg-[#F25C2A] text-white shadow-sm'
                          : 'text-[#5B5B5B] hover:text-[#111111] hover:bg-[#F3F2F0]'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 stroke-[2] shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>

            <div className="p-4 border-t border-[#E7E5E2] space-y-3">
              <div className="px-1">
                <div className="text-[14px] font-bold text-[#111111]">{user.name}</div>
                <div className="text-[12px] font-medium text-[#6B6B6B]">{ROLE_LABELS[user.role]}</div>
              </div>
              <select
                aria-label="Ganti Peran Demo"
                value={user.username}
                onChange={e => {
                  setMobileMenuOpen(false);
                  handleQuickSwitch(e.target.value);
                }}
                className="w-full h-10 px-3 rounded-full bg-[#F3F2F0] text-[#111111] text-[13px] font-semibold border-none"
              >
                {DEMO_ACCOUNTS.map(acc => (
                  <option key={acc.username} value={acc.username}>
                    Peran: {acc.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={async () => {
                  setMobileMenuOpen(false);
                  await logout();
                  navigate('/login');
                }}
                className="w-full h-10 flex items-center justify-center gap-2 rounded-full text-[13px] font-semibold text-[#B42318] bg-[#FCE8E6] cursor-pointer"
              >
                <LogOut className="w-4 h-4 stroke-[2]" aria-hidden="true" />
                <span>Keluar</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation for Owner & Technician */}
      {hasMobileBottomNav && (
        <nav
          aria-label="Navigasi Bawah"
          className={`md:hidden fixed bottom-0 inset-x-0 h-16 bg-white border-t border-[#E7E5E2] grid z-40 no-print ${
            isTechnician ? 'grid-cols-3' : 'grid-cols-4'
          }`}
        >
          {visibleNav.map(item => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center gap-1 min-h-[44px] px-1 text-[11px] font-semibold transition-colors ${
                    isActive ? 'text-[#CC4317]' : 'text-[#6B6B6B]'
                  }`
                }
              >
                <Icon className="w-5 h-5 stroke-[2]" aria-hidden="true" />
                <span className="truncate max-w-full">{item.label}</span>
              </NavLink>
            );
          })}
          {isTechnician && (
            <button
              type="button"
              onClick={async () => {
                await logout();
                navigate('/login');
              }}
              className="flex flex-col items-center justify-center gap-1 min-h-[44px] px-1 text-[11px] font-semibold text-[#6B6B6B] cursor-pointer"
            >
              <LogOut className="w-5 h-5 stroke-[2]" aria-hidden="true" />
              <span>Keluar</span>
            </button>
          )}
        </nav>
      )}

      {/* Offline Alert */}
      {!isOnline && (
        <div
          role="status"
          className="fixed bottom-20 md:bottom-6 left-6 z-50 flex items-center gap-2 rounded-full bg-[#FBF0D9] text-[#854D0E] border border-[#E7E5E2] px-4 py-2 text-[12px] font-bold shadow-md no-print"
        >
          <WifiOff className="w-4 h-4 stroke-[2]" aria-hidden="true" />
          <span>Mode Offline</span>
        </div>
      )}
    </div>
  );
};
