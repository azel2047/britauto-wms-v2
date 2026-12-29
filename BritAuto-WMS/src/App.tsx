import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from './lib/auth';
import { AppShell } from './components/layout/AppShell';
import { LandingPage } from './pages/Landing';
import { LoginPage } from './pages/Login';

// Route-level code splitting for faster initial load
const DashboardPage = lazy(() =>
  import('./pages/Dashboard').then(m => ({ default: m.DashboardPage }))
);
const OwnerMobileHomePage = lazy(() =>
  import('./pages/owner/MobileHome').then(m => ({ default: m.OwnerMobileHomePage }))
);
const VehiclesPage = lazy(() =>
  import('./pages/customers/VehiclesAndCustomers').then(m => ({ default: m.VehiclesPage }))
);
const CustomersPage = lazy(() =>
  import('./pages/customers/VehiclesAndCustomers').then(m => ({ default: m.CustomersPage }))
);
const WorkOrderListPage = lazy(() =>
  import('./pages/workorders/WorkOrders').then(m => ({ default: m.WorkOrderListPage }))
);
const WorkOrderNewPage = lazy(() =>
  import('./pages/workorders/WorkOrders').then(m => ({ default: m.WorkOrderNewPage }))
);
const WorkOrderDetailPage = lazy(() =>
  import('./pages/workorders/WorkOrders').then(m => ({ default: m.WorkOrderDetailPage }))
);
const AssignmentBoardPage = lazy(() =>
  import('./pages/technician/AssignmentAndClock').then(m => ({ default: m.AssignmentBoardPage }))
);
const TechnicianJobsPage = lazy(() =>
  import('./pages/technician/AssignmentAndClock').then(m => ({ default: m.TechnicianJobsPage }))
);
const WaitingRoomDisplayPage = lazy(() =>
  import('./pages/waiting-room/WaitingRoomDisplay').then(m => ({ default: m.WaitingRoomDisplayPage }))
);
const PartsListPage = lazy(() =>
  import('./pages/parts/PartsAndOpname').then(m => ({ default: m.PartsListPage }))
);
const StockOpnamePage = lazy(() =>
  import('./pages/parts/PartsAndOpname').then(m => ({ default: m.StockOpnamePage }))
);
const InvoicesListPage = lazy(() =>
  import('./pages/invoices/InvoicesAndWarranty').then(m => ({ default: m.InvoicesListPage }))
);
const InvoiceDetailPage = lazy(() =>
  import('./pages/invoices/InvoicesAndWarranty').then(m => ({ default: m.InvoiceDetailPage }))
);
const ComplaintsPage = lazy(() =>
  import('./pages/invoices/InvoicesAndWarranty').then(m => ({ default: m.ComplaintsPage }))
);
const RemindersPage = lazy(() =>
  import('./pages/reports/PerformanceAndReports').then(m => ({ default: m.RemindersPage }))
);
const TechnicianPerformancePage = lazy(() =>
  import('./pages/reports/PerformanceAndReports').then(m => ({ default: m.TechnicianPerformancePage }))
);
const MonthlyReportPage = lazy(() =>
  import('./pages/reports/PerformanceAndReports').then(m => ({ default: m.MonthlyReportPage }))
);
const ExpensesPage = lazy(() =>
  import('./pages/admin/ToolsExpensesMasterAudit').then(m => ({ default: m.ExpensesPage }))
);
const ToolsPage = lazy(() =>
  import('./pages/admin/ToolsExpensesMasterAudit').then(m => ({ default: m.ToolsPage }))
);
const MasterAdminPage = lazy(() =>
  import('./pages/admin/ToolsExpensesMasterAudit').then(m => ({ default: m.MasterAdminPage }))
);
const AuditLogsPage = lazy(() =>
  import('./pages/admin/ToolsExpensesMasterAudit').then(m => ({ default: m.AuditLogsPage }))
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function RouteFallback() {
  return (
    <div className="min-h-[240px] flex items-center justify-center text-[13px] font-medium text-[var(--ba-ink-muted)]">
      Memuat halaman...
    </div>
  );
}

function ProtectedLayout() {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--ba-canvas)] text-[var(--ba-ink)] text-[13px] font-medium">
        Memuat sesi Brit Auto WMS...
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return (
    <AppShell>
      <Suspense fallback={<RouteFallback />}>
        <Outlet />
      </Suspense>
    </AppShell>
  );
}

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname, hash]);
  return null;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <ScrollManager />
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/waiting-room" element={<WaitingRoomDisplayPage />} />

              <Route element={<ProtectedLayout />}>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/owner/mobile" element={<OwnerMobileHomePage />} />

                <Route path="/work-orders" element={<WorkOrderListPage />} />
                <Route path="/work-orders/new" element={<WorkOrderNewPage />} />
                <Route path="/work-orders/:id" element={<WorkOrderDetailPage />} />

                <Route path="/assignments" element={<AssignmentBoardPage />} />
                <Route path="/my-jobs" element={<TechnicianJobsPage />} />

                <Route path="/vehicles" element={<VehiclesPage />} />
                <Route path="/customers" element={<CustomersPage />} />

                <Route path="/parts" element={<PartsListPage />} />
                <Route path="/opnames" element={<StockOpnamePage />} />

                <Route path="/invoices" element={<InvoicesListPage />} />
                <Route path="/invoices/:id" element={<InvoiceDetailPage />} />
                <Route path="/complaints" element={<ComplaintsPage />} />
                <Route path="/reminders" element={<RemindersPage />} />

                <Route path="/performance" element={<TechnicianPerformancePage />} />
                <Route path="/reports" element={<MonthlyReportPage />} />

                <Route path="/expenses" element={<ExpensesPage />} />
                <Route path="/tools" element={<ToolsPage />} />
                <Route path="/master" element={<MasterAdminPage />} />
                <Route path="/audit-logs" element={<AuditLogsPage />} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}
