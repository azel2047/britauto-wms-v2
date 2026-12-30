import icons from './icons.json';

const media = 'https://assets.21st.dev/42nd/studio/8aa83d3d861eea60f1ed6e07b2cc77871e43c8c2d448abb93067811192b6ee95/media/';
const labels = ['Range Rover', 'Jaguar', 'Bentley', 'Rolls-Royce', 'Bongkar 3D', 'Scan DTC'];

export default function App() {
  return (
    <main>
      <section className="nft-section" aria-label="Inspeksi 3D armada Inggris">
        <div className="copy">
          <p className="eyebrow">Presisi 3D</p>
          <div className="intro">
            <h1>Inspeksi 3D untuk setiap armada Inggris.</h1>
            <p>
              Eksplorasi struktur bodi, air suspension, transmisi ZF, hingga blok mesin secara interaktif sebelum dan sesudah pengerjaan di bay.
            </p>
          </div>
          <ul className="formats">
            {labels.map((label, i) => (
              <li key={label}>
                <span className="format-icon" dangerouslySetInnerHTML={{ __html: icons[i] }} />
                <span>{label}</span>
              </li>
            ))}
          </ul>
          <a className="watch" href="/login" style={{ textDecoration: 'none' }}>
            <span className="thumbnail" style={{ background: '#f2f1ef' }}>
              <img
                src="/gallery/range-rover-studio.jpg"
                alt="Range Rover L460 SV"
                style={{ width: '100%', height: '100%', objectFit: 'contain', background: '#f2f1ef' }}
              />
            </span>
            <span className="watch-label">
              <span>Buka Bay 3D di Dasbor</span>
              <span>Otomatis sesuai merek unit WO</span>
            </span>
          </a>
        </div>
        <div className="panel">
          <div className="phone-wrap">
            <div className="phone">
              <img className="frame" src={media + 'phone.png'} alt="Pratinjau Inspeksi" />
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
                  <span style={{ fontSize: '13px', fontWeight: 700 }}>Inspeksi 3D Bay</span>
                  <span style={{ fontSize: '10px', fontWeight: 600, background: '#f3f4f6', padding: '3px 8px', borderRadius: '99px', color: '#555' }}>
                    L460 SV
                  </span>
                </div>
                <div style={{ borderRadius: '14px', overflow: 'hidden', background: '#eceae6', border: '1px solid rgba(0,0,0,0.06)' }}>
                  <img
                    src="/gallery/range-rover-studio.jpg"
                    alt="Range Rover L460 SV"
                    style={{ width: '100%', aspectRatio: '16 / 10', objectFit: 'cover', display: 'block' }}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
                  {[
                    ['Air Suspension EAS', 'Kalibrasi 4 sudut', '#00a859'],
                    ['Transmisi ZF 8HP', 'Oli & mekatronik', '#0084ff'],
                    ['Scan JLR Pathfinder', '0 fault aktif', '#d97706'],
                  ].map(([title, sub, dot]) => (
                    <div
                      key={title}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '9px 11px',
                        borderRadius: '11px',
                        background: '#f8f9fa',
                        border: '1px solid rgba(0,0,0,0.04)',
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '11px', fontWeight: 600, color: '#111' }}>{title}</div>
                        <div style={{ fontSize: '9.5px', color: '#6b7280', marginTop: '1px' }}>{sub}</div>
                      </div>
                      <span style={{ width: '8px', height: '8px', borderRadius: '99px', background: dot }} />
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
