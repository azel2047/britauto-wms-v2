import { useEffect, useRef, useState } from 'react';

const durations = [5133, 3600, 5333];

function PartBadge({ index }) {
  const labels = ['EAS', 'ECU', 'ZF8'];
  const colors = ['#e88b3b', '#4758aa', '#cd70ae'];
  return (
    <svg viewBox="0 0 100 100" aria-label="Kategori inspeksi">
      <rect width="100" height="100" fill={colors[index]} />
      <circle cx="50" cy="44" r="22" fill="rgba(255,255,255,0.22)" />
      <text x="50" y="51" textAnchor="middle" fill="#fff" fontSize="18" fontWeight="700" fontFamily="sans-serif">
        {labels[index]}
      </text>
      <rect x="20" y="76" width="60" height="8" rx="4" fill="rgba(255,255,255,0.35)" />
    </svg>
  );
}

function QR({ glow }) {
  const dots = [];
  for (let y = 0; y < 37; y++) {
    for (let x = 0; x < 37; x++) {
      if ((x < 8 && y < 8) || (x > 28 && y < 8) || (x < 8 && y > 28) || (x > 14 && x < 22 && y > 14 && y < 22)) continue;
      if ((x * 71 + y * 43 + x * y * 19) % 101 < 53) {
        dots.push(<circle key={`${x}-${y}`} cx={x * 4 + 8} cy={y * 4 + 8} r="1.55" fill={glow && x + y > 28 ? '#1677ff' : '#000'} />);
      }
    }
  }
  return (
    <svg viewBox="0 0 160 160">
      <rect width="160" height="160" rx="18" fill="white" />
      {dots}
      {[
        [6, 6],
        [119, 6],
        [6, 119],
      ].map(([x, y]) => (
        <g key={x + ',' + y}>
          <rect x={x} y={y} width="29" height="29" rx="7" fill="black" />
          <rect x={x + 3} y={y + 3} width="23" height="23" rx="4" fill="white" />
          <rect x={x + 7} y={y + 7} width="15" height="15" rx="3" fill="black" />
        </g>
      ))}
      <g fill={glow ? '#155ba7' : 'black'}>
        {[
          [70, 69],
          [80, 69],
          [70, 79],
          [80, 79],
        ].map(([x, y]) => (
          <rect key={x + ',' + y} x={x} y={y} width="12" height="12" rx="4" />
        ))}
      </g>
    </svg>
  );
}

function Status() {
  return (
    <div className="status">
      <span>9:41</span>
      <span>▴▴▴ ◔ ▰</span>
    </div>
  );
}

function Send({ phase }) {
  return (
    <>
      <Status />
      <div className="toolbar">
        <b>Terima Unit</b>
        <span>×</span>
      </div>
      <div className="recipient">
        Unit <strong>Range Rover L460</strong>
      </div>
      <div className="tabs">
        Jasa <span>Inspeksi</span>
        <i>☰</i>
      </div>
      <div className="collection">
        <span>◉ &nbsp; Checklist Bay</span>
        <span>{phase > 3 ? '3⌄' : 'Pilih Semua ⌄'}</span>
      </div>
      <div className="nfts">
        {[0, 1, 2].map((i) => (
          <div key={i}>
            <PartBadge index={i} />
            <span className={'tick ' + (phase > 1 && phase < 3 && i < 2 ? 'selected' : '')}>
              {phase > 1 && phase < 3 && i < 2 ? '✓' : ''}
            </span>
          </div>
        ))}
      </div>
    </>
  );
}

function Receive({ phase }) {
  return (
    <>
      <Status />
      <div className="qr">
        <QR glow={phase > 1 && phase < 3} />
      </div>
      <p className="qr-help">
        Pindai QR ini untuk memantau progres servis unit Anda secara langsung di layar ruang tunggu dengan plat nomor tersamar.
      </p>
      <div className="share">Buka Layar TV Publik</div>
      <div className="homebar" />
    </>
  );
}

function Swap({ phase }) {
  return (
    <>
      <Status />
      {phase < 3 ? (
        <>
          <div className="toolbar">
            <b>Faktur</b>
            <span>×</span>
          </div>
          <div className="swap-top">
            <div className="token">
              <span className="coin eth">W</span>
              <div>
                Work Order<small>WO-20261102-002</small>
              </div>
              <em>Kunci</em>
            </div>
            <strong className="amount">{phase < 1 ? 'Rp 0' : phase < 2 ? 'Rp 4,5jt' : 'Rp 8,2jt'}</strong>
            <small className="convert">Tarif &amp; Part Terkunci ↕</small>
          </div>
          <div className="swap-down">⌄</div>
          <div className="token dai-row">
            <span className="coin dai">✓</span>
            <div>
              Garansi<small>30 Hari Kerja</small>
            </div>
            <span className="value">Snapshot</span>
          </div>
          <div className="keypad">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '⌫'].map((n) => (
              <span key={n}>{n}</span>
            ))}
          </div>
        </>
      ) : (
        <div className="confirm">
          <div className="toolbar">
            ‹ <span>ⓘ</span>
          </div>
          <div className="pair">
            W<span className="coin dai">✓</span>
          </div>
          <b>
            Terbitkan Faktur
            <br />
            Snapshot Permanen
          </b>
          <dl>
            <dt>Jasa Teknisi</dt>
            <dd>Rp 3.400.000</dd>
            <dt>Spare Part OEM</dt>
            <dd>Rp 4.800.000</dd>
            <dt>Service Advisor</dt>
            <dd>Budi Santoso</dd>
          </dl>
          <small>Lihat Rincian ⌄</small>
          <div className="fees">
            <span>
              Rp 8,2jt<small>Total Final ⓘ</small>
            </span>
            <span>
              Terkunci<small>Garansi 30h ◉</small>
            </span>
          </div>
        </div>
      )}
    </>
  );
}

function Phone({ index, phase }) {
  return (
    <div className="phone-wrap">
      <div className="phone">
        <img
          className="frame"
          src="https://assets.21st.dev/42nd/studio/be56b3652ed8b084de2b677890c0f5d9c7a97c516c9a3897b41b9897c214f96f/assets/phone.png"
          alt=""
        />
        <div className="screen">
          {index === 0 ? <Send phase={phase} /> : index === 1 ? <Receive phase={phase} /> : <Swap phase={phase} />}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const root = useRef(null);
  const [clock, setClock] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const o = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.2 });
    o.observe(root.current);
    return () => o.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    const start = performance.now() - clock;
    const t = setInterval(() => setClock(performance.now() - start), 80);
    return () => clearInterval(t);
  }, [visible]);

  const elapsed = clock % 14066;
  const active = elapsed < 5133 ? 0 : elapsed < 8733 ? 1 : 2;
  const phase = (elapsed - (active === 0 ? 0 : active === 1 ? 5133 : 8733)) / 1000;

  return (
    <main>
      <section ref={root} id="send-receive-swap">
        <h1>
          <span>Terima, kerjakan, tutup.</span>Semua di satu tempat.
        </h1>
        <div className="columns">
          {['Terima Unit', 'Layar TV QR', 'Faktur Snapshot'].map((name, i) => (
            <div className={'column col-' + i + (active === i ? ' active' : '')} key={name}>
              <div className="panel">
                <div className={i === 1 ? 'bottom-crop' : 'top-crop'}>
                  <Phone
                    index={i}
                    phase={active === i ? phase : clock > durations.slice(0, i + 1).reduce((a, b) => a + b, 0) ? 5 : i === 2 ? 2 : 0}
                  />
                </div>
              </div>
              <div className="label">
                <span className="badge">{['➤', '↓', '⟳'][i]}</span>
                {name}
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
