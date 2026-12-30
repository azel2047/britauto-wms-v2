import { useEffect, useState } from 'react';

function TransactionBadge() {
  const [safe, setSafe] = useState(false);
  useEffect(() => {
    const timer = setInterval(() => setSafe((value) => !value), 2000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div
      role="status"
      aria-label={safe ? 'QC Unit Lolos' : 'Memeriksa QC Unit'}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '12px',
        height: '56px',
        padding: '0 22px 0 18px',
        borderRadius: '999px',
        background: safe ? 'rgba(68, 198, 127, 0.16)' : 'rgba(77, 175, 255, 0.14)',
        boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.03), 0 4px 16px rgba(0,0,0,0.04)',
        transition: 'background-color 0.35s ease, transform 0.35s ease',
        fontFamily: "'LFE Sans', Inter, sans-serif",
        fontSize: '19px',
        fontWeight: 600,
        letterSpacing: '-0.35px',
        color: safe ? '#1ea85a' : '#2d96f0',
        userSelect: 'none',
      }}
    >
      {safe ? (
        <span
          style={{
            width: '24px',
            height: '24px',
            borderRadius: '999px',
            background: '#22c55e',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <svg width="13" height="10" viewBox="0 0 13 10" fill="none" aria-hidden="true">
            <path d="M1.5 5.2L4.7 8.3L11.5 1.5" stroke="white" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      ) : (
        <svg
          width="22"
          height="22"
          viewBox="0 0 22 22"
          fill="none"
          aria-hidden="true"
          style={{ animation: 'protect-your-assets-rotate 1s linear infinite', flexShrink: 0 }}
        >
          <circle cx="11" cy="11" r="8.5" stroke="#2d96f0" strokeOpacity="0.28" strokeWidth="2.8" />
          <path d="M19.5 11A8.5 8.5 0 0 1 11 19.5" stroke="#2d96f0" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      )}
      <span>{safe ? 'QC Unit Lolos' : 'Memeriksa QC Unit'}</span>
    </div>
  );
}

export default function App() {
  return (
    <main className="section-canvas">
      <div className="content-grid">
        <article className="protect-assets" aria-labelledby="protect-title">
          <div className="demo-panel">
            <TransactionBadge />
          </div>
          <div className="copy">
            <p id="protect-title" className="eyebrow">
              Quality Control &amp; Garansi
            </p>
            <p className="description">
              Verifikasi setiap pekerjaan teknisi sebelum serah terima unit. Setiap faktur terkunci secara snapshot dan komplain dalam masa garansi otomatis terhubung ke riwayat servis terkait.
            </p>
          </div>
        </article>
      </div>
    </main>
  );
}
