const stockRows = [
  {
    code: 'AS',
    color: '#1f2937',
    name: 'Air Strut L460 OEM',
    qty: 'Stok 4 pcs · Min 2',
    price: 'Rp 14.500.000',
    tag: 'Prioritas',
    tagBg: '#fef3c7',
    tagColor: '#b45309',
  },
  {
    code: 'BR',
    color: '#0084ff',
    name: 'Kampas Rem Ceramic JLR',
    qty: 'Stok 14 pcs · Aman',
    price: 'Rp 2.400.000',
    tag: 'Tersedia',
    tagBg: '#e8faef',
    tagColor: '#00994d',
  },
];

function WalletIllustration() {
  return (
    <div className="panel" aria-label="Ilustrasi manajemen stok suku cadang OEM Brit Auto">
      <div
        className="wallet"
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: '10px',
          padding: '14px',
          width: '371px',
          maxWidth: '92%',
          height: 'auto',
        }}
      >
        {stockRows.map((row) => (
          <div
            key={row.name}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              padding: '10px 12px',
              borderRadius: '12px',
              background: '#f8f9fa',
              border: '1px solid rgba(0,0,0,0.04)',
              fontFamily: 'Inter, sans-serif',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
              <span
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '999px',
                  background: row.color,
                  color: '#fff',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '11.5px',
                  fontWeight: 700,
                  flexShrink: 0,
                }}
              >
                {row.code}
              </span>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#111', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {row.name}
                </div>
                <div style={{ fontSize: '11px', color: '#6b7280' }}>{row.qty}</div>
              </div>
            </div>
            <div style={{ textAlign: 'right', flexShrink: 0 }}>
              <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#111' }}>{row.price}</div>
              <span
                style={{
                  display: 'inline-block',
                  marginTop: '2px',
                  fontSize: '10px',
                  fontWeight: 600,
                  background: row.tagBg,
                  color: row.tagColor,
                  padding: '2px 7px',
                  borderRadius: '99px',
                }}
              >
                {row.tag}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <main className="section-layout">
      <section id="wallet-section" aria-labelledby="wallet-heading">
        <WalletIllustration />
        <div className="copy">
          <h1 id="wallet-heading">Kelola Stok Spare Part</h1>
          <p>
            Kendalikan katalog suku cadang OEM dengan akurat. Setiap pengeluaran part ke Work Order langsung memotong stok, memicu peringatan batas minimum, dan mencatat selisih stock opname secara transparan.
          </p>
        </div>
      </section>
    </main>
  );
}
