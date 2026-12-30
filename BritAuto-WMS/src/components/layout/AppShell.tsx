import React, { useState, useRef, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Home,
  ClipboardList,
  Car,
  Users,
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
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { useAuth } from '../../lib/auth';
import { apiFetch } from '../../lib/api';
import { ROLE_LABELS, formatDateTimeId } from '../../lib/format';
import { useRealtimeSse } from '../../lib/sse';
import { useOnlineStatus } from '../../lib/usePWAInstall';
import { BritLogo } from '../domain/BritLogo';
import { SearchPill } from '../ui/Field';
import { CommandPalette } from '../ui/CommandPalette';
import type { Role } from '../../../server/domain/src/auth';

export interface RoleNavItem {
  to: string;
  label: string;
  icon: React.ElementType;
}

export const ROLE_NAVIGATION: Record<Role, RoleNavItem[]> = {
  SA: [
    { to: '/dashboard', label: 'Beranda', icon: Home },
    { to: '/work-orders', label: 'Work Order', icon: ClipboardList },
    { to: '/vehicles', label: 'Kendaraan', icon: Car },
    { to: '/customers', label: 'Pelanggan', icon: Users },
    { to: '/invoices', label: 'Invoice', icon: FileText },
    { to: '/reminders', label: 'Pengingat', icon: BellRing },
    { to: '/complaints', label: 'Komplain', icon: ShieldAlert },
  ],
  KR: [
    { to: '/dashboard', label: 'Beranda', icon: Home },
    { to: '/assignments', label: 'Tugaskan', icon: UserCheck },
    { to: '/work-orders', label: 'Work Order', icon: ClipboardList },
    { to: '/tools', label: 'Alat', icon: Hammer },
  ],
  TK: [
    { to: '/my-jobs', label: 'Pekerjaan', icon: Wrench },
    { to: '/tools', label: 'Alat', icon: Hammer },
  ],
  SP: [
    { to: '/dashboard', label: 'Beranda', icon: Home },
    { to: '/work-orders', label: 'Pakai Part', icon: ClipboardList },
    { to: '/parts', label: 'Stok', icon: Package },
    { to: '/opnames', label: 'Opname', icon: ClipboardCheck },
  ],
  AD: [
    { to: '/dashboard', label: 'Beranda', icon: Home },
    { to: '/work-orders', label: 'Work Order', icon: ClipboardList },
    { to: '/customers', label: 'Pelanggan', icon: Users },
    { to: '/invoices', label: 'Invoice', icon: FileText },
    { to: '/master', label: 'Pengguna', icon: Settings },
    { to: '/expenses', label: 'Pengeluaran', icon: Wallet },
    { to: '/reports', label: 'Laporan', icon: BarChart3 },
    { to: '/audit-logs', label: 'Audit Log', icon: History },
  ],
  PM: [
    { to: '/dashboard', label: 'Ringkasan', icon: Home },
    { to: '/work-orders', label: 'Work Order', icon: ClipboardList },
    { to: '/performance', label: 'Kinerja', icon: BarChart3 },
    { to: '/reports', label: 'Laporan', icon: FileText },
    { to: '/parts', label: 'Stok', icon: Package },
  ],
};

export function getHomeRouteForRole(role: Role): string {
  if (role === 'TK') return '/my-jobs';
  return '/dashboard';
}

const ROUTE_LABELS: Record<string, string> = {
  '/': 'Beranda',
  '/dashboard': 'Dashboard',
  '/owner/mobile': 'Ringkasan Pemilik',
  '/work-orders': 'Work Order',
  '/work-orders/new': 'WO Baru',
  '/assignments': 'Papan Penugasan',
  '/my-jobs': 'Pekerjaan Saya',
  '/vehicles': 'Kendaraan',
  '/customers': 'Pelanggan',
  '/parts': 'Suku Cadang',
  '/opnames': 'Stock Opname',
  '/invoices': 'Invoice',
  '/complaints': 'Komplain & Garansi',
  '/reminders': 'Pengingat Servis',
  '/performance': 'Kinerja Teknisi',
  '/reports': 'Laporan Bulanan',
  '/expenses': 'Pengeluaran',
  '/tools': 'Inventaris Alat',
  '/master': 'Master & Pengguna',
  '/audit-logs': 'Audit Log',
};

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

const SIDEBAR_STORAGE_KEY = 'brit_auto_sidebar_open';

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, login, logout, showToast } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  const [sidebarOpen, setSidebarOpen] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem(SIDEBAR_STORAGE_KEY);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [topSearch, setTopSearch] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  useRealtimeSse();
  const isOnline = useOnlineStatus();

  const toggleSidebar = () => {
    setSidebarOpen(prev => {
      const next = !prev;
      try {
        window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen(prev => !prev);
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
  const hasMobileBottomNav = true;
  const mobileBottomItems = visibleNav.slice(0, isTechnician ? 2 : 4);
  const canOpenWaitingRoom =
    user.role === 'SA' || user.role === 'KR' || user.role === 'AD' || user.role === 'PM';

  const currentCrumb =
    ROUTE_LABELS[location.pathname] ||
    (location.pathname.startsWith('/work-orders/')
      ? 'Detail Work Order'
      : location.pathname.startsWith('/invoices/')
      ? 'Detail Invoice'
      : 'Halaman');

  const isDemoMode = import.meta.env.DEV || import.meta.env.VITE_DEMO_MODE === 'true';

  const handleQuickSwitch = async (username: string) => {
    if (!isDemoMode) return;
    try {
      const demoPassword = import.meta.env.VITE_DEMO_PASSWORD || 'Brit2026!';
      const res = await apiFetch<{ token: string; user: any }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password: demoPassword }),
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
    <div className="min-h-screen flex bg-[var(--ba-canvas)] text-[var(--ba-ink)]">
      {/* Collapsible Sidebar (ala _ref, sunken plane) */}
      <aside
        aria-label="Navigasi Utama"
        className={`hidden md:flex flex-col shrink-0 bg-[var(--ba-sidebar)] border-r border-[var(--ba-border)] sticky top-0 h-screen z-30 no-print select-none transition-[width] duration-200 ${
          sidebarOpen ? 'w-[240px]' : 'w-[64px]'
        }`}
      >
        {/* Brand header */}
        <div
          className={`h-14 border-b border-[var(--ba-border-subtle)] flex items-center shrink-0 ${
            sidebarOpen ? 'px-4 justify-between' : 'px-2 justify-center'
          }`}
        >
          <NavLink
            to="/"
            title="Brit Auto WMS"
            aria-label="Beranda Brit Auto"
            className="min-w-0"
          >
            <BritLogo
              size={28}
              showText={sidebarOpen}
              subtitle={sidebarOpen ? 'Workshop WMS' : undefined}
            />
          </NavLink>
          {sidebarOpen && (
            <button
              type="button"
              onClick={toggleSidebar}
              title="Perkecil sidebar"
              aria-label="Perkecil sidebar"
              className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--ba-ink-muted)] hover:text-[var(--ba-ink)] hover:bg-black/5 cursor-pointer shrink-0 transition-colors"
            >
              <PanelLeftClose className="w-4 h-4 stroke-[1.8]" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Navigation links */}
        <nav
          className="flex-1 overflow-y-auto px-2 py-3 space-y-4"
          aria-label="Menu Peran"
        >
          <div className="space-y-0.5">
            {sidebarOpen && (
              <div className="px-2.5 pb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[var(--ba-ink-muted)]">
                Operasional
              </div>
            )}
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
                    `flex items-center gap-2.5 rounded-full text-[13.5px] font-medium transition-all duration-150 ${
                      sidebarOpen ? 'h-9.5 px-3.5' : 'h-9.5 w-9.5 mx-auto justify-center'
                    } ${
                      isActive
                        ? 'bg-[var(--ba-accent-soft)] text-[var(--ba-primary-text)] font-semibold shadow-[var(--shadow-xs)]'
                        : 'text-[var(--ba-ink-secondary)] hover:text-[var(--ba-ink)] hover:bg-black/[0.04]'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 stroke-[1.9] shrink-0" aria-hidden="true" />
                  {sidebarOpen && <span className="truncate">{item.label}</span>}
                </NavLink>
              );
            })}
          </div>

          {canOpenWaitingRoom && (
            <div className="space-y-0.5 pt-2 border-t border-[var(--ba-border-subtle)]">
              {sidebarOpen && (
                <div className="px-2.5 pb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[var(--ba-ink-muted)]">
                  Publik
                </div>
              )}
              <NavLink
                to="/waiting-room"
                title="Layar Ruang Tunggu"
                aria-label="Layar Ruang Tunggu"
                className={`flex items-center gap-2.5 rounded-full text-[13.5px] font-medium text-[var(--ba-ink-secondary)] hover:text-[var(--ba-ink)] hover:bg-black/[0.04] transition-colors ${
                  sidebarOpen ? 'h-9.5 px-3.5' : 'h-9.5 w-9.5 mx-auto justify-center'
                }`}
              >
                <Tv className="w-4 h-4 stroke-[1.9] shrink-0" aria-hidden="true" />
                {sidebarOpen && <span className="truncate">Layar Tunggu</span>}
              </NavLink>
            </div>
          )}
        </nav>

        {/* Bottom sidebar controls */}
        <div className="p-2 border-t border-[var(--ba-border-subtle)] space-y-1.5">
          {!sidebarOpen && (
            <button
              type="button"
              onClick={toggleSidebar}
              title="Perlebar sidebar"
              aria-label="Perlebar sidebar"
              className="w-9 h-8 mx-auto rounded-[10px] flex items-center justify-center text-[var(--ba-ink-muted)] hover:text-[var(--ba-ink)] hover:bg-black/5 cursor-pointer"
            >
              <PanelLeftOpen className="w-4 h-4 stroke-[1.8]" aria-hidden="true" />
            </button>
          )}

          <NavLink
            to="/"
            title="Halaman Utama"
            aria-label="Kembali ke Halaman Utama"
            className={`w-full rounded-full flex items-center gap-2.5 text-[13px] font-medium text-[var(--ba-ink-secondary)] hover:text-[var(--ba-ink)] hover:bg-black/[0.04] transition-colors ${
              sidebarOpen ? 'h-9 px-3.5' : 'h-9 w-9 mx-auto justify-center'
            }`}
          >
            <Home className="w-4 h-4 stroke-[1.9] shrink-0" aria-hidden="true" />
            {sidebarOpen && <span>Landing Page</span>}
          </NavLink>

          <button
            type="button"
            onClick={async () => {
              await logout();
              navigate('/login');
            }}
            title="Keluar"
            aria-label="Keluar"
            className={`w-full rounded-full flex items-center gap-2.5 text-[13px] font-medium text-[var(--ba-ink-secondary)] hover:text-[var(--ba-error)] hover:bg-[var(--ba-error-bg)] transition-colors cursor-pointer ${
              sidebarOpen ? 'h-9 px-3.5' : 'h-9 w-9 mx-auto justify-center'
            }`}
          >
            <LogOut className="w-4 h-4 stroke-[1.9] shrink-0" aria-hidden="true" />
            {sidebarOpen && <span>Keluar</span>}
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar (Family airy glass bar, Brit Auto colors) */}
        <header className="h-14 bg-[var(--ba-surface)]/92 backdrop-blur-md border-b border-[var(--ba-border)] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3 sticky top-0 z-20 no-print">
          <div className="flex items-center gap-2.5 min-w-0 shrink-0">
            {!isTechnician && (
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Buka menu"
                className="md:hidden w-8 h-8 rounded-[10px] flex items-center justify-center text-[var(--ba-ink)] hover:bg-[var(--ba-inset)] shrink-0 cursor-pointer"
              >
                <Menu className="w-4.5 h-4.5 stroke-[2]" aria-hidden="true" />
              </button>
            )}

            <div className="md:hidden">
              <BritLogo size={26} showText={false} />
            </div>

            {/* Breadcrumb context */}
            <div className="hidden lg:flex items-center gap-1.5 text-[12.5px] text-[var(--ba-ink-muted)] shrink-0">
              <span className="font-medium">Brit Auto</span>
              <span>/</span>
              <span className="font-semibold text-[var(--ba-ink)]">{currentCrumb}</span>
            </div>
          </div>

          {/* Centered Search Bar (clicks open global Command Palette) */}
          <div className="flex-1 flex justify-center min-w-0 px-2">
            <div className="w-full max-w-md hidden sm:block" onClick={() => setPaletteOpen(true)}>
              <SearchPill
                value={topSearch}
                onChange={setTopSearch}
                onSubmit={handleTopSearchSubmit}
                inputRef={searchInputRef}
                placeholder="Cari halaman atau plat nomor..."
              />
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Compact date */}
            <span className="hidden xl:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--ba-inset)] text-[12px] font-medium text-[var(--ba-ink-secondary)]">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--ba-accent)]" />
              {todayStr}
            </span>

            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen(o => !o)}
                aria-label={`Notifikasi (${unreadCount} belum dibaca)`}
                aria-expanded={notifOpen}
                className="relative w-9 h-9 rounded-full border border-transparent hover:border-[var(--ba-border)] hover:bg-[var(--ba-inset)] flex items-center justify-center text-[var(--ba-ink-secondary)] hover:text-[var(--ba-ink)] transition-colors cursor-pointer"
              >
                <Bell className="w-4 h-4 stroke-[1.9]" aria-hidden="true" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[var(--ba-accent)] ring-2 ring-[var(--ba-surface)]" />
                )}
              </button>

              {notifOpen && (
                <div
                  role="region"
                  aria-label="Notifikasi"
                  className="absolute right-0 mt-2 w-[calc(100vw-2rem)] max-w-sm bg-[var(--ba-surface)] border border-[var(--ba-border)] rounded-[20px] shadow-[var(--shadow-overlay)] z-50 overflow-hidden"
                >
                  <div className="px-4 py-2.5 border-b border-[var(--ba-border-subtle)] flex items-center justify-between">
                    <span className="font-semibold text-[13px] text-[var(--ba-ink)]">Notifikasi</span>
                    <span className="text-[11.5px] font-medium text-[var(--ba-ink-muted)] tabular-nums">
                      {unreadCount} baru
                    </span>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-[var(--ba-border-subtle)]">
                    {safeNotifications.length === 0 ? (
                      <div className="p-6 text-center text-[12.5px] text-[var(--ba-ink-muted)]">
                        Tidak ada notifikasi.
                      </div>
                    ) : (
                      safeNotifications.map((n: any) => (
                        <div
                          key={n.id}
                          className={`p-3 text-[12.5px] flex items-start justify-between gap-3 ${
                            !n.read_at ? 'bg-[var(--ba-accent-soft)]/45' : ''
                          }`}
                        >
                          <div className="space-y-0.5 min-w-0">
                            <p className="font-medium text-[var(--ba-ink)]">{n.message}</p>
                            <p className="text-[11px] text-[var(--ba-ink-muted)] tabular-nums">
                              {formatDateTimeId(n.created_at)}
                            </p>
                          </div>
                          {!n.read_at && (
                            <button
                              type="button"
                              onClick={() => markReadMutation.mutate(n.id)}
                              className="text-[11.5px] font-semibold text-[var(--ba-primary-text)] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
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

            {/* Demo Role Switcher (dev/demo only) + User Avatar (Top-Right) */}
            <div className="flex items-center gap-2 pl-2 border-l border-[var(--ba-border-subtle)]">
              {isDemoMode && (
                <select
                  id="topbar-role-switch"
                  aria-label="Ganti User Demo"
                  title="Ganti User Demo"
                  value={user.username}
                  onChange={e => handleQuickSwitch(e.target.value)}
                  className="hidden sm:block h-8.5 rounded-full bg-[var(--ba-inset)] border border-[var(--ba-border)] text-[var(--ba-ink)] text-[12px] font-medium px-3 cursor-pointer hover:border-[var(--ba-border-strong)]"
                >
                  {DEMO_ACCOUNTS.map(acc => (
                    <option key={acc.username} value={acc.username}>
                      {acc.label}
                    </option>
                  ))}
                </select>
              )}
              <div className="w-8 h-8 rounded-full bg-[var(--ba-ink)] text-[var(--ba-surface)] flex items-center justify-center font-bold text-[12px] shrink-0">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="hidden lg:flex flex-col text-left leading-tight">
                <span className="text-[12.5px] font-semibold text-[var(--ba-ink)] truncate max-w-[120px]">
                  {user.name}
                </span>
                <span className="text-[10.5px] text-[var(--ba-ink-muted)]">
                  {ROLE_LABELS[user.role]}
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Main Workspace Canvas (full width) */}
        <main
          className={`flex-1 w-full px-4 sm:px-5 lg:px-6 py-4 sm:py-5 overflow-x-hidden ${
            hasMobileBottomNav ? 'pb-24 md:pb-6' : 'pb-8'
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
          <div className="fixed inset-0 bg-black/35 backdrop-blur-[2px]" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative w-64 max-w-[82vw] bg-[var(--ba-sidebar)] text-[var(--ba-ink)] flex flex-col h-full z-10 border-r border-[var(--ba-border)] shadow-xl">
            <div className="h-12 px-4 flex items-center justify-between border-b border-[var(--ba-border-subtle)]">
              <BritLogo size={26} showText={true} subtitle="Workshop WMS" />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Tutup menu"
                className="w-8 h-8 rounded-[10px] flex items-center justify-center text-[var(--ba-ink-muted)] hover:text-[var(--ba-ink)] hover:bg-black/5 cursor-pointer"
              >
                <X className="w-4 h-4 stroke-[2]" aria-hidden="true" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto p-3 space-y-0.5" aria-label="Menu Mobile">
              {visibleNav.map(item => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 h-9 px-3 rounded-[14px] text-[13px] font-medium transition-colors ${
                        isActive
                          ? 'bg-[var(--ba-accent-soft)] text-[var(--ba-primary-text)] font-semibold'
                          : 'text-[var(--ba-ink-secondary)] hover:text-[var(--ba-ink)] hover:bg-black/[0.04]'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 stroke-[1.9] shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>

            <div className="p-3 border-t border-[var(--ba-border-subtle)] space-y-2.5">
              <div className="px-1">
                <div className="text-[13px] font-semibold text-[var(--ba-ink)]">{user.name}</div>
                <div className="text-[11.5px] text-[var(--ba-ink-muted)]">{ROLE_LABELS[user.role]}</div>
              </div>
              {isDemoMode && (
                <select
                  aria-label="Ganti Peran Demo"
                  value={user.username}
                  onChange={e => {
                    setMobileMenuOpen(false);
                    handleQuickSwitch(e.target.value);
                  }}
                  className="w-full h-9 px-2.5 rounded-[14px] bg-[var(--ba-surface)] border border-[var(--ba-border)] text-[var(--ba-ink)] text-[12.5px] font-medium"
                >
                  {DEMO_ACCOUNTS.map(acc => (
                    <option key={acc.username} value={acc.username}>
                      Peran: {acc.label}
                    </option>
                  ))}
                </select>
              )}
              <button
                type="button"
                onClick={async () => {
                  setMobileMenuOpen(false);
                  await logout();
                  navigate('/login');
                }}
                className="w-full h-9 flex items-center justify-center gap-2 rounded-[14px] text-[12.5px] font-semibold text-[var(--ba-error)] bg-[var(--ba-error-bg)] cursor-pointer"
              >
                <LogOut className="w-4 h-4 stroke-[2]" aria-hidden="true" />
                <span>Keluar</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Thumb-Zone Bottom Navigation (all roles, 44px+ tap targets, safe-area) */}
      {hasMobileBottomNav && (
        <nav
          aria-label="Navigasi Bawah"
          className={`md:hidden fixed bottom-0 inset-x-0 min-h-[60px] glass-nav border-t border-[var(--ba-border)] grid z-40 no-print thumb-bar pt-1 ${
            isTechnician ? 'grid-cols-3' : 'grid-cols-4'
          }`}
        >
          {mobileBottomItems.map(item => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center gap-0.5 min-h-[44px] px-1 text-[10.5px] font-semibold spring-press transition-colors ${
                    isActive ? 'text-[var(--ba-primary-text)]' : 'text-[var(--ba-ink-muted)]'
                  }`
                }
              >
                <Icon className="w-5 h-5 stroke-[1.9]" aria-hidden="true" />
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
              className="flex flex-col items-center justify-center gap-1 min-h-[44px] px-1 text-[11px] font-semibold text-[var(--ba-ink-muted)] cursor-pointer"
            >
              <LogOut className="w-5 h-5 stroke-[1.9]" aria-hidden="true" />
              <span>Keluar</span>
            </button>
          )}
        </nav>
      )}

      {/* Offline Alert */}
      {!isOnline && (
        <div
          role="status"
          className="fixed bottom-20 md:bottom-5 left-5 z-50 flex items-center gap-2 rounded-[14px] bg-[var(--ba-warning-bg)] text-[var(--ba-warning)] border border-[var(--ba-border)] px-3.5 py-2 text-[12px] font-semibold shadow-sm no-print"
        >
          <WifiOff className="w-3.5 h-3.5 stroke-[2]" aria-hidden="true" />
          <span>Mode Offline</span>
        </div>
      )}

      {/* Global Command Palette (Ctrl+K / ⌘K) */}
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        navItems={visibleNav}
        extraItems={[
          ...(canOpenWaitingRoom
            ? [{ to: '/waiting-room', label: 'Layar Ruang Tunggu', icon: Tv }]
            : []),
          { to: '/', label: 'Landing Page', icon: Home },
        ]}
      />
    </div>
  );
};
