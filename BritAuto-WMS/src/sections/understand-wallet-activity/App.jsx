export default function App() {
  return (
    <main>
      <section id="wallet-activity">
        <div className="copy">
          <p className="eyebrow">Terukur</p>
          <div className="intro">
            <h1>
              Aktivitas Work Order yang <span>mudah dibaca.</span>
            </h1>
            <p className="description">
              Setiap perpindahan status, jeda tunggu spare part, hingga koreksi waktu Kepala Regu tercatat rapi dalam log audit yang jelas dan mudah ditelusuri.
            </p>
          </div>
          <ul>
            {['Riwayat Status Jelas', 'Pantauan Jam Kerja Live', 'Filter Per Peran & Bay'].map((t) => (
              <li key={t}>
                <svg width="18" height="14" viewBox="0 0 18 14">
                  <path d="M1 6.76 6.33 12 17 1" fill="none" stroke="currentColor" strokeWidth="2.25" />
                </svg>
                <span>{t}</span>
              </li>
            ))}
          </ul>
          <a className="watch" href="/login" style={{ textDecoration: 'none' }}>
            <span className="thumbnail" style={{ background: '#f2f1ef' }}>
              <img
                src="/gallery/jaguar-studio.jpg"
                alt="Dasbor Operasional"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </span>
            <span className="watch-label">
              <strong>Buka Dasbor Operasional</strong>
              <small>Masuk ke Brit Auto WMS</small>
            </span>
          </a>
        </div>
        <div className="visual">
          <div className="panel">
            <div className="phone-padding">
              <div className="phone-wrap">
                <div className="phone">
                  <img
                    className="frame"
                    src="https://assets.21st.dev/42nd/studio/ed9bb5a2724fdc3975a58a0cd4873c663c5dcc5f73e35c49d2aafb6e4f1c1129/assets/phone.png"
                    alt="Pratinjau Aktivitas"
                  />
                  <div
                    className="screen"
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
                      <span style={{ fontSize: '13px', fontWeight: 700 }}>Log Aktivitas</span>
                      <span style={{ fontSize: '10px', fontWeight: 600, background: '#fff3ec', color: '#ea580c', padding: '3px 8px', borderRadius: '99px' }}>
                        Audit
                      </span>
                    </div>
                    <div style={{ borderRadius: '14px', overflow: 'hidden', background: '#eceae6', border: '1px solid rgba(0,0,0,0.06)' }}>
                      <img
                        src="/gallery/jaguar-studio.jpg"
                        alt="Jaguar F-Type R"
                        style={{ width: '100%', aspectRatio: '16 / 10', objectFit: 'cover', display: 'block' }}
                      />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
                      {[
                        ['Clock On Teknisi', 'Bay 02 · 09:15 WIB', '#ea580c'],
                        ['Spare Part OEM Keluar', 'Kampas Rem & Oli 5W-30', '#2563eb'],
                        ['Pemeriksaan QC SA', 'Lolos · Siap Faktur', '#16a34a'],
                      ].map(([title, time, color]) => (
                        <div
                          key={title}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '9px',
                            padding: '9px 10px',
                            borderRadius: '10px',
                            background: '#f8f9fa',
                            border: '1px solid rgba(0,0,0,0.04)',
                          }}
                        >
                          <span style={{ width: '8px', height: '8px', borderRadius: '99px', background: color, flexShrink: 0 }} />
                          <div>
                            <div style={{ fontSize: '10.5px', fontWeight: 600, color: '#111' }}>{title}</div>
                            <div style={{ fontSize: '9px', color: '#6b7280', marginTop: '1px' }}>{time}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
