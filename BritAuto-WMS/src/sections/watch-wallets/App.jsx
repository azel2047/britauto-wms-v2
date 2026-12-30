const A = 'https://assets.21st.dev/42nd/studio/9b7856316ee0a49038949b9698fe4bfe068ae12130b112d929b41e1b36cefa78/assets/';

export default function App() {
  return (
    <main>
      <section id="watch-wallets">
        <div className="copy">
          <p className="eyebrow">Transparan</p>
          <div className="intro">
            <h1>
              Pantau antrean bengkel <span>secara real-time.</span>
            </h1>
            <p className="description">
              Layar TV ruang tunggu menampilkan progres setiap kendaraan otomatis melalui Server-Sent Events dengan plat nomor tersamar tanpa data pribadi.
            </p>
          </div>
          <ul>
            {['Plat Tersamar UU PDP', 'Pembaruan SSE Otomatis', 'Mode Layar Penuh TV'].map((t) => (
              <li key={t}>
                <svg width="18" height="14" viewBox="0 0 18 14">
                  <path d="M1 6.76 6.33 12 17 1" stroke="currentColor" strokeWidth="2.25" fill="none" />
                </svg>
                <span>{t}</span>
              </li>
            ))}
          </ul>
          <a className="demo" href="/waiting-room" style={{ textDecoration: 'none' }}>
            <div className="thumbnail" style={{ background: '#f2f1ef' }}>
              <img
                src="/gallery/bentley-studio.jpg"
                alt="Layar TV Ruang Tunggu"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
            <div className="demo-label">
              <span>Layar TV Ruang Tunggu</span>
              <small>Buka tampilan publik</small>
            </div>
          </a>
        </div>
        <div className="panel">
          <div className="phone-wrap">
            <div className="phone">
              <img className="frame" src={A + 'phone.png'} alt="Pratinjau Antrean" />
              <div
                className="phone-content"
                style={{
                  background: '#ffffff',
                  padding: '44px 14px 16px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                  fontFamily: 'Inter, sans-serif',
                  color: '#111',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '13px', fontWeight: 700 }}>Antrean Live</span>
                  <span style={{ fontSize: '10px', fontWeight: 600, background: '#e8faef', color: '#00a859', padding: '3px 8px', borderRadius: '99px' }}>
                    ● SSE Aktif
                  </span>
                </div>
                <div style={{ borderRadius: '14px', overflow: 'hidden', background: '#eceae6', border: '1px solid rgba(0,0,0,0.06)' }}>
                  <img
                    src="/gallery/bentley-studio.jpg"
                    alt="Bentley Continental GT"
                    style={{ width: '100%', aspectRatio: '16 / 10', objectFit: 'cover', display: 'block' }}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {[
                    ['D 77** LR', 'Range Rover', 'Dikerjakan', '#e8faef', '#00994d'],
                    ['B 12** JAG', 'Jaguar XF', 'Menunggu', '#fef3c7', '#b45309'],
                    ['F 5* RR', 'RR Ghost', 'Diperiksa', '#e0f2fe', '#0369a1'],
                    ['B 88** BTY', 'Bentayga', 'Siap', '#dcfce7', '#15803d'],
                  ].map(([plate, car, status, bg, fg]) => (
                    <div
                      key={plate}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '8px 10px',
                        borderRadius: '10px',
                        background: '#f8f9fa',
                        border: '1px solid rgba(0,0,0,0.04)',
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '10.5px', fontWeight: 700, fontFamily: 'monospace' }}>{plate}</div>
                        <div style={{ fontSize: '9px', color: '#6b7280' }}>{car}</div>
                      </div>
                      <span style={{ fontSize: '9.5px', fontWeight: 600, background: bg, color: fg, padding: '3px 7px', borderRadius: '99px' }}>
                        {status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
