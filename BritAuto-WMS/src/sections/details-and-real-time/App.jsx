import { useEffect, useRef } from 'react';

const workOrders = [
  {
    badge: 'RR',
    color: '#1f2937',
    status: 'Sedang Dikerjakan',
    statusColor: '#0088ff',
    title: 'Range Rover L460 SV',
    code: 'WO-20261102-001',
    rightTop: 'Bay 01 · Teknisi',
    rightBottom: '45 mnt aktif',
    rightBottomColor: '#0088ff',
  },
  {
    badge: 'JG',
    color: '#0e5a43',
    status: 'Pemeriksaan QC',
    statusColor: '#d97706',
    title: 'Jaguar F-Type R',
    code: 'WO-20261102-002',
    rightTop: 'Service Advisor',
    rightBottom: 'Checklist 12/12',
    rightBottomColor: '#d97706',
  },
  {
    badge: 'BT',
    color: '#6b4f35',
    status: 'Siap Diserahkan',
    statusColor: '#16a34a',
    title: 'Bentley Continental GT',
    code: 'WO-20261102-003',
    rightTop: 'Faktur Snapshot',
    rightBottom: 'Garansi 30 Hari',
    rightBottomColor: '#16a34a',
  },
];

function Monitor() {
  const container = useRef(null);
  useEffect(() => {
    let frame;
    const start = performance.now();
    const tick = (now) => {
      const elapsed = (now - start) / 1000;
      const turn = Math.floor(elapsed / 2);
      const t = elapsed % 2;
      const current = (3 - (turn % 3)) % 3;
      [...container.current.children].forEach((el, i) => {
        const rank = (current - i + 3) % 3;
        let y = rank * 10;
        let scale = [1.01, 0.94, 0.88][rank];
        el.style.zIndex = String(3 - rank);
        if (t > 1.2) {
          const p = (t - 1.2) / 0.8;
          if (rank === 0) {
            if (p < 0.5) {
              const ease = (1 - Math.cos((Math.PI * p) / 0.5)) / 2;
              y = -80 * ease;
              scale = 1.01 - 0.07 * ease;
            } else {
              const ease = (1 - Math.cos((Math.PI * (p - 0.5)) / 0.5)) / 2;
              y = -80 + 100 * ease;
              scale = 0.94 - 0.06 * ease;
              if (p > 0.65) el.style.zIndex = '1';
            }
          } else {
            const ease = 1 - Math.exp(-9 * p) * Math.cos(10 * p);
            y = rank * 10 - 10 * ease;
            scale = [1.01, 0.94, 0.88][rank] + ([1.01, 0.94, 0.88][rank - 1] - [1.01, 0.94, 0.88][rank]) * ease;
          }
        }
        el.style.transform = `translateY(${y}px) scale(${scale})`;
      });
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div className="monitor" ref={container} aria-label="Animasi status Work Order real-time Brit Auto">
      {workOrders.map((wo) => (
        <div className="transaction" key={wo.code}>
          <div
            className="transaction-card"
            style={{
              width: '360px',
              maxWidth: '90%',
              background: '#ffffff',
              borderRadius: '18px',
              padding: '12px 16px',
              boxShadow: '0 8px 24px rgba(0,0,0,0.08), 0 0 0 1px rgba(0,0,0,0.04)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              fontFamily: 'Inter, sans-serif',
            }}
          >
            <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
              <span
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '999px',
                  background: wo.color,
                  color: '#fff',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '13px',
                  fontWeight: 700,
                  flexShrink: 0,
                }}
              >
                {wo.badge}
              </span>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: '12px', fontWeight: 600, color: wo.statusColor }}>{wo.status}</div>
                <div style={{ fontSize: '14px', fontWeight: 600, color: '#111', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {wo.title}
                </div>
              </div>
            </div>
            <div style={{ position: 'relative', zIndex: 1, textAlign: 'right', flexShrink: 0 }}>
              <div style={{ fontSize: '11px', color: '#8b929a', fontWeight: 500 }}>{wo.rightTop}</div>
              <div style={{ fontSize: '12.5px', fontWeight: 600, color: wo.rightBottomColor }}>{wo.rightBottom}</div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function App() {
  return (
    <main>
      <section className="details" id="details">
        <div className="intro">
          <h1>Detail yang menentukan.</h1>
          <p>Ketelitian operasional dijaga hingga setiap menit kerja.</p>
        </div>
        <div className="feature">
          <div className="panel">
            <Monitor />
          </div>
          <div className="description">
            <h2>Pantau Secara Real-Time</h2>
            <p>
              Lacak status seluruh Work Order secara langsung dengan pembaruan otomatis, catatan teknisi, notifikasi tahap QC, dan transisi status yang jelas tanpa perlu bolak-balik ke bay.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
