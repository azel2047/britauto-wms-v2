import { useEffect, useState } from 'react';

const bays = [
  ['01', 'Range Rover', 'Dikerjakan', '#994aff'],
  ['02', 'Jaguar XF', 'Menunggu', '#1c1c1a'],
  ['03', 'RR Ghost', 'Diperiksa', '#00bbca'],
  ['04', 'Defender 110', 'Ditugaskan', '#00b9ee'],
  ['05', 'Bentley GT', 'Siap', '#ff9e00'],
  ['06', 'F-Type R', 'Dikerjakan', '#00bc87'],
  ['07', 'Bentayga', 'QC Akhir', '#1c1c1a'],
  ['08', 'Cullinan', 'Selesai', '#ff3156'],
];

const parts = [
  ['BR', 'Kampas Rem OEM', 'Stok 14 pcs', 'Rp 2,4jt', 'Aman', '#050a09'],
  ['OL', 'Oli 5W-30 JLR', 'Stok 32 ltr', 'Rp 380rb', 'Aman', '#759fd5'],
  ['AS', 'Air Strut L460', 'Stok 4 pcs', 'Rp 14,5jt', 'Min 2', '#00ae89'],
  ['FL', 'Filter Oli OEM', 'Stok 26 pcs', 'Rp 420rb', 'Aman', '#0087d9'],
  ['BS', 'Busi Iridium V8', 'Stok 16 pcs', 'Rp 310rb', 'Aman', '#ffd300'],
  ['SN', 'Sensor ABS RR', 'Stok 6 pcs', 'Rp 1,9jt', 'Aman', '#0084ff'],
];

function Phone({ children }) {
  return (
    <div className="phone">
      <img
        className="frame"
        src="https://assets.21st.dev/42nd/studio/2777743a4ba180922f777b6cce11f4cd89297a18eee40ea76a0a2c437c3fc0de/assets/phone.png"
        alt=""
      />
      <div className="screen">
        <div className="status">
          <span>9:41</span>
          <span>▥ ᴖ ▰</span>
        </div>
        <div className="island" />
        {children}
      </div>
    </div>
  );
}

function Onboarding({ active, elapsed }) {
  const importing = active && elapsed > 0.7 && elapsed < 2.5;
  return (
    <>
      <div className="toolbar">
        <span>{importing ? '‹' : '×'}</span>
        <span>ⓘ</span>
      </div>
      <div className={'wallet-stack ' + (importing ? 'importing' : '')}>
        <i />
        <i />
        <i>
          <b />
          <em />
        </i>
        {importing && <div className="import-arrow">↓</div>}
      </div>
      <div className="sheet">
        <h3>Registrasi Unit Masuk</h3>
        <p>{importing ? 'Hubungkan plat baru dengan riwayat kendaraan lama.' : 'Catat penerimaan unit dan keluhan pelanggan dalam hitungan detik.'}</p>
        <div className="import-option">
          <b>{importing ? '▦' : '↓'}</b>
          <div>
            {importing ? 'Riwayat Plat Lama' : 'Buat Work Order'}
            <small>{importing ? 'Satukan seluruh catatan servis dan klaim garansi.' : 'Pilih unit, keluhan awal, dan estimasi waktu.'}</small>
          </div>
          <span>⋮</span>
        </div>
        <div className="import-option">
          <b>◉</b>
          <div>{importing ? 'Cek Odometer' : 'Antrean Layar TV'}</div>
        </div>
      </div>
      {active && <div className="touch onboarding-touch" />}
    </>
  );
}

function Mission({ active, elapsed }) {
  return (
    <>
      <div className="toolbar">
        <span>⚙</span>
        <strong>Papan Bay</strong>
        <span>ⓘ</span>
      </div>
      <div className="wallet-heading">
        Bay Aktif <span>♧　＋</span>
      </div>
      <div className="wallet-grid">
        {bays.map(([code, name, status, color], i) => (
          <div
            key={name}
            className={'wallet ' + (i === 0 ? 'selected' : '') + (active && elapsed > 2 && elapsed < 3 && i === 4 ? ' lifted' : '')}
            style={{ background: color }}
          >
            <b>{code}</b>
            <span className="dots">•••</span>
            <div>
              {name}
              <small>{status}</small>
            </div>
          </div>
        ))}
      </div>
      {active && <div className="touch mission-touch" />}
    </>
  );
}

function TokenList({ active, elapsed }) {
  const editing = active && elapsed > 1.1 && elapsed < 5;
  const order = editing && elapsed > 3 ? [2, 0, 3, 1, 4, 5] : [0, 1, 2, 3, 4, 5];
  return (
    <>
      <div className={'token-title ' + (editing ? 'faded' : '')}>
        <b>SP</b>
        <strong>Gudang Part</strong>
        <span>⛶</span>
      </div>
      <div className="token-tabs">
        {editing ? (
          <>
            <span>⇵ Urutkan</span>
            <b>Selesai</b>
          </>
        ) : (
          <>
            <span>
              Katalog　<span className="muted">Opname</span>
            </span>
            <strong>142 SKU ⋮</strong>
          </>
        )}
      </div>
      <div className="tokens">
        {parts.map(([icon, name, amount, value, status, color], i) => (
          <div
            key={name}
            className={'token ' + (editing && i < 3 ? 'highlight' : '')}
            style={{ transform: `translateY(${(order.indexOf(i) - i) * 32}px)` }}
          >
            <b className="coin" style={{ background: color }}>
              {icon}
            </b>
            <div>
              {name}
              <small>{amount}</small>
            </div>
            <div className="value">
              {value}
              <small className={i < 2 ? 'positive' : ''}>{status}</small>
            </div>
            {editing && <span className={'check ' + (i < 3 ? 'checked' : '')}>{i < 3 ? '✓' : ''}</span>}
          </div>
        ))}
      </div>
      {active && <div className="touch token-touch" />}
    </>
  );
}

function Icon({ index }) {
  return (
    <span className="label-icon">
      {index === 0 ? (
        '★'
      ) : index === 1 ? (
        <span className="grid-icon">
          ▪▪
          <br />
          ▪▪
          <br />▪
        </span>
      ) : (
        <span className="stack-icon">▱</span>
      )}
    </span>
  );
}

export default function App() {
  const [clock, setClock] = useState(0);
  useEffect(() => {
    const start = performance.now();
    const id = setInterval(() => setClock((performance.now() - start) / 1000), 50);
    return () => clearInterval(id);
  }, []);
  const t = clock % 13.15;
  const index = t < 3.4 ? 0 : t < 7.216667 ? 1 : 2;
  const elapsed = t - (index === 0 ? 0 : index === 1 ? 3.4 : 7.216667);

  return (
    <main>
      <section id="onboarding">
        <h1>
          <span>Penerimaan cepat.</span>Manajemen bay presisi.
        </h1>
        <div className="columns">
          {['Penerimaan', 'Papan Bay', 'Katalog Part'].map((name, i) => (
            <div className={'demo ' + (index === i ? 'active' : '')} key={name} style={{ '--accent': ['#00c842', '#ffb719', '#ff4c06'][i] }}>
              <div className="panel">
                <div className="phone-crop">
                  <Phone>
                    {i === 0 ? (
                      <Onboarding active={index === i} elapsed={elapsed} />
                    ) : i === 1 ? (
                      <Mission active={index === i} elapsed={elapsed} />
                    ) : (
                      <TokenList active={index === i} elapsed={elapsed} />
                    )}
                  </Phone>
                </div>
              </div>
              <div className="label">
                <Icon index={i} />
                <span>{name}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
