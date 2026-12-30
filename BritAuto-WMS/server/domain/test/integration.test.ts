import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';

process.env.DB_PATH = ':memory:';
process.env.JWT_SECRET = 'test-secret-for-integration-suite';

const express = (await import('express')).default;
const { db, initDatabase } = await import('../../db/connection.ts');
const { apiRouter } = await import('../../routes/api.ts');
const { errorHandler } = await import('../../middleware/errors.ts');
const { generateMonthlyReportCsv } = await import('../../services/reportService.ts');
const { calculateAndSyncReminders } = await import('../../services/reminderService.ts');

let server: Server;
let baseUrl = '';

async function req(path: string, opts: { method?: string; token?: string; body?: unknown } = {}) {
  const headers: Record<string, string> = {};
  if (opts.token) headers.Authorization = `Bearer ${opts.token}`;
  if (opts.body !== undefined) headers['Content-Type'] = 'application/json';
  const res = await fetch(`${baseUrl}${path}`, {
    method: opts.method || 'GET',
    headers,
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
  });
  const text = await res.text();
  let json: any = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = text;
  }
  return { status: res.status, data: json };
}

async function loginAs(username: string): Promise<string> {
  const r = await req('/api/auth/login', {
    method: 'POST',
    body: { username, password: 'Brit2026!' },
  });
  assert.equal(r.status, 200, `Login gagal untuk ${username}: ${JSON.stringify(r.data)}`);
  return r.data.token as string;
}

before(async () => {
  initDatabase();
  const app = express();
  app.use(express.json());
  app.use('/api', apiRouter);
  app.use('/api', errorHandler);
  await new Promise<void>(resolve => {
    server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address() as AddressInfo;
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

after(async () => {
  await new Promise<void>(resolve => server.close(() => resolve()));
});

describe('Integration: RBAC, transaksi, dan integritas bisnis', () => {
  it('RBAC: TK ditolak mengakses invoice, kendaraan, opname, dan query ?token=', async () => {
    const tkToken = await loginAs('andi');
    const pmToken = await loginAs('agus');

    assert.equal((await req('/api/invoices', { token: tkToken })).status, 403);
    assert.equal((await req('/api/vehicles/search', { token: tkToken })).status, 403);
    assert.equal((await req('/api/stock-opnames', { token: tkToken })).status, 403);
    assert.equal((await req('/api/reminders/calculate', { method: 'POST', token: tkToken })).status, 403);

    // Query token must be rejected
    assert.equal((await req(`/api/auth/me?token=${encodeURIComponent(tkToken)}`)).status, 401);

    // Dashboard summary hides revenueMonth from TK, shows to PM
    const tkDash = await req('/api/dashboard/summary', { token: tkToken });
    const pmDash = await req('/api/dashboard/summary', { token: pmToken });
    assert.equal(tkDash.data.revenueMonth, null);
    assert.equal(typeof pmDash.data.revenueMonth, 'number');
  });

  it('WO Cancel: mengembalikan stok part dan menutup time_log aktif teknisi', async () => {
    const saToken = await loginAs('sari');
    const krToken = await loginAs('hasan');
    const spToken = await loginAs('spare');
    const tkToken = await loginAs('candra');

    const candra = db.prepare(`SELECT id FROM users WHERE username = 'candra'`).get() as { id: number };
    db.prepare(`UPDATE time_logs SET clock_off = datetime('now'), duration_minutes = 10 WHERE technician_id = ? AND clock_off IS NULL`).run(candra.id);
    const vehicle = db.prepare('SELECT id, brand FROM vehicles LIMIT 1').get() as { id: number; brand: string };
    const jobType = db
      .prepare('SELECT job_type_id as id FROM job_rates WHERE brand = ? LIMIT 1')
      .get(vehicle.brand) as { id: string };
    const partBefore = db.prepare('SELECT id, stock_qty FROM parts WHERE stock_qty >= 5 LIMIT 1').get() as {
      id: number;
      stock_qty: number;
    };

    // Create WO -> assign candra -> clock on -> issue part -> cancel WO
    const created = await req('/api/work-orders', {
      method: 'POST',
      token: saToken,
      body: { vehicleId: vehicle.id, odometerIn: 50000, issues: ['Test cancel'], jobTypeIds: [jobType.id] },
    });
    assert.equal(created.status, 201);
    const woId = created.data.id as number;
    const woJobId = created.data.jobs[0].id as number;

    assert.equal(
      (
        await req(`/api/work-orders/${woId}/assignments`, {
          method: 'POST',
          token: krToken,
          body: { assignments: [{ woJobId, technicianId: candra.id }] },
        })
      ).status,
      200
    );

    assert.equal((await req(`/api/wo-jobs/${woJobId}/clock-on`, { method: 'POST', token: tkToken })).status, 200);
    assert.equal(
      (
        await req(`/api/work-orders/${woId}/parts`, {
          method: 'POST',
          token: spToken,
          body: { partId: partBefore.id, qty: 2, woJobId },
        })
      ).status,
      201
    );

    const stockDuring = (db.prepare('SELECT stock_qty FROM parts WHERE id = ?').get(partBefore.id) as { stock_qty: number }).stock_qty;
    assert.equal(stockDuring, partBefore.stock_qty - 2);

    assert.equal(
      (await req(`/api/work-orders/${woId}/cancel`, { method: 'POST', token: saToken, body: { reason: 'Batal uji' } })).status,
      200
    );

    const stockAfter = (db.prepare('SELECT stock_qty FROM parts WHERE id = ?').get(partBefore.id) as { stock_qty: number }).stock_qty;
    assert.equal(stockAfter, partBefore.stock_qty);

    const openLogs = db
      .prepare('SELECT COUNT(*) as c FROM time_logs WHERE technician_id = ? AND clock_off IS NULL')
      .get(candra.id) as { c: number };
    assert.equal(openLogs.c, 0);
  });

  it('Stock Opname: approve menerapkan delta sehingga stock-in di tengah tidak hilang', async () => {
    const spToken = await loginAs('spare');
    const pmToken = await loginAs('agus');

    const part = db.prepare('SELECT id, stock_qty FROM parts WHERE stock_qty >= 5 LIMIT 1').get() as {
      id: number;
      stock_qty: number;
    };

    // SP creates opname with diff = -1
    const op = await req('/api/stock-opnames', {
      method: 'POST',
      token: spToken,
      body: {
        period: '2026-12',
        submitImmediately: true,
        items: [{ partId: part.id, physicalQty: part.stock_qty - 1, reason: 'Rusak 1 unit' }],
      },
    });
    assert.equal(op.status, 201);

    // Meanwhile stock-in +4 happens before PM approves
    assert.equal(
      (await req(`/api/parts/${part.id}/stock-in`, { method: 'POST', token: spToken, body: { qty: 4 } })).status,
      200
    );

    // PM approves opname -> stock must be (initial + 4) - 1 = initial + 3
    assert.equal(
      (await req(`/api/stock-opnames/${op.data.id}/approve`, { method: 'POST', token: pmToken, body: { approved: true } })).status,
      200
    );

    const after = (db.prepare('SELECT stock_qty FROM parts WHERE id = ?').get(part.id) as { stock_qty: number }).stock_qty;
    assert.equal(after, part.stock_qty + 3);
  });

  it('Invoice payment menolak overpay dan double-pay setelah LUNAS + retur part WO DITUTUP ditolak', async () => {
    const saToken = await loginAs('sari');
    const spToken = await loginAs('spare');
    let inv = db
      .prepare(`SELECT id, total FROM invoices WHERE status != 'LUNAS' AND total > 0 LIMIT 1`)
      .get() as { id: number; total: number } | undefined;
    if (!inv) {
      const anyInv = db.prepare(`SELECT id, total FROM invoices WHERE total > 0 LIMIT 1`).get() as { id: number; total: number };
      db.prepare(`DELETE FROM payments WHERE invoice_id = ?`).run(anyInv.id);
      db.prepare(`UPDATE invoices SET status = 'BELUM_BAYAR' WHERE id = ?`).run(anyInv.id);
      inv = anyInv;
    }
    const paid = (
      db.prepare('SELECT COALESCE(SUM(amount), 0) as s FROM payments WHERE invoice_id = ?').get(inv.id) as { s: number }
    ).s;
    const remaining = inv.total - paid;

    // Overpay rejected
    const over = await req(`/api/invoices/${inv.id}/payments`, {
      method: 'POST',
      token: saToken,
      body: { method: 'Transfer', amount: remaining + 1000 },
    });
    assert.equal(over.status, 422);

    // Exact remaining succeeds
    const exact = await req(`/api/invoices/${inv.id}/payments`, {
      method: 'POST',
      token: saToken,
      body: { method: 'Transfer', amount: remaining },
    });
    assert.equal(exact.status, 201);

    // Paying again after LUNAS rejected
    const again = await req(`/api/invoices/${inv.id}/payments`, {
      method: 'POST',
      token: saToken,
      body: { method: 'Tunai', amount: 1000 },
    });
    assert.equal(again.status, 422);

    // Returning a part from a closed WO must be rejected (422)
    const closedWoPart = db
      .prepare(`
        SELECT wp.id FROM wo_parts wp
        JOIN work_orders wo ON wo.id = wp.work_order_id
        WHERE wo.status = 'DITUTUP' AND (wp.qty - wp.returned_qty) > 0
        LIMIT 1
      `)
      .get() as { id: number } | undefined;
    if (closedWoPart) {
      const ret = await req(`/api/wo-parts/${closedWoPart.id}/return`, {
        method: 'POST',
        token: spToken,
        body: { qty: 1 },
      });
      assert.equal(ret.status, 422);
    }
  });

  it('KR koreksi waktu mengubah productiveMinutes & clock-on ulang job SELESAI ditolak', async () => {
    const krToken = await loginAs('hasan');
    const tkToken = await loginAs('dedi');
    const dedi = db.prepare(`SELECT id FROM users WHERE username = 'dedi'`).get() as { id: number };
    const log = db
      .prepare(
        `SELECT id, substr(clock_on, 1, 7) as period FROM time_logs WHERE technician_id = ? AND clock_off IS NOT NULL AND waiting_part = 0 LIMIT 1`
      )
      .get(dedi.id) as { id: number; period: string } | undefined;

    if (log) {
      const beforePerf = await req(`/api/performance?period=${log.period}`, { token: tkToken });
      const beforeMin = beforePerf.data.technicians[0].productiveMinutes as number;

      assert.equal(
        (await req(`/api/time-logs/${log.id}`, { method: 'PATCH', token: krToken, body: { durationMinutes: 300 } })).status,
        200
      );

      const afterPerf = await req(`/api/performance?period=${log.period}`, { token: tkToken });
      const afterMin = afterPerf.data.technicians[0].productiveMinutes as number;
      assert.notEqual(afterMin, beforeMin);
    }

    const doneJob = db.prepare(`SELECT id, technician_id FROM wo_jobs WHERE status = 'SELESAI' AND technician_id IS NOT NULL LIMIT 1`).get() as {
      id: number;
    };
    const reclock = await req(`/api/wo-jobs/${doneJob.id}/clock-on`, { method: 'POST', token: krToken });
    assert.equal(reclock.status, 422);
  });

  it('Komplain mengabaikan garansi palsu dari client, menolak WO dobel, dan validasi Zod aktif', async () => {
    const saToken = await loginAs('sari');
    const vehicle = db.prepare('SELECT id FROM vehicles LIMIT 1').get() as { id: number };

    // Send fake future serviceDate/warrantyDays for a component without warranty in DB
    const cmp = await req('/api/complaints', {
      method: 'POST',
      token: saToken,
      body: {
        vehicleId: vehicle.id,
        description: 'Klaim garansi palsu',
        prevComponentKey: 'NON_EXISTENT_COMP',
        faultyComponentKey: 'NON_EXISTENT_COMP',
        serviceDate: '2026-12-29',
        warrantyDays: 365,
      },
    });
    assert.equal(cmp.status, 201);
    assert.equal(cmp.data.type, 'NON_GARANSI');

    // Invalid status on PATCH must return 400 (Zod), not 500
    const badPatch = await req(`/api/complaints/${cmp.data.id}`, {
      method: 'PATCH',
      token: saToken,
      body: { status: 'INVALID_STATUS' },
    });
    assert.equal(badPatch.status, 400);

    // Duplicate create-wo must return 409
    assert.equal((await req(`/api/complaints/${cmp.data.id}/create-wo`, { method: 'POST', token: saToken })).status, 201);
    assert.equal((await req(`/api/complaints/${cmp.data.id}/create-wo`, { method: 'POST', token: saToken })).status, 409);
  });

  it('Reminder tidak duplikat setelah CONTACTED & CSV mensterilkan formula injection', async () => {
    calculateAndSyncReminders('2030-01-01');
    db.prepare(`UPDATE service_followups SET status = 'CONTACTED', updated_at = '2030-01-01' WHERE status = 'PENDING'`).run();
    const res = calculateAndSyncReminders('2030-01-02');
    assert.equal(res.newlyCreated, 0);

    // CSV formula neutralization
    const part = db.prepare('SELECT id FROM parts LIMIT 1').get() as { id: number };
    db.prepare(`UPDATE parts SET name = '=CMD("calc")' WHERE id = ?`).run(part.id);
    const wo = db.prepare('SELECT id FROM work_orders LIMIT 1').get() as { id: number };
    const user = db.prepare('SELECT id FROM users LIMIT 1').get() as { id: number };
    db.prepare(`INSERT INTO wo_parts (work_order_id, part_id, qty, unit_price, issued_by, issued_at) VALUES (?, ?, 1, 1000, ?, '2026-12-15')`).run(
      wo.id,
      part.id,
      user.id
    );
    const csv = generateMonthlyReportCsv('2026-12');
    assert.ok(csv.includes(`"'=CMD(""calc"")"`), 'CSV harus menetralkan formula Excel');
  });
});
