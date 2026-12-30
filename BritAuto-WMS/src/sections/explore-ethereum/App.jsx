import { useEffect, useState } from 'react';
import easyMarkup from './easy.html?raw';

const emojis = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const colors = ['#9553f9', '#00c94d', '#008dff', '#008dff', '#ff4bb2', '#ffbf20', '#ff7212', '#ff4bb2', '#008dff'];

function Caption({ name, children }) {
  return (
    <div className="caption">
      <h5>{name}</h5>
      <p>{children}</p>
    </div>
  );
}

export default function App() {
  const [time, setTime] = useState(0);
  useEffect(() => {
    const start = performance.now();
    const id = setInterval(() => setTime((performance.now() - start) / 1000), 80);
    return () => clearInterval(id);
  }, []);

  const cycle = time % 9;
  const backup = cycle < 2.8 ? 0 : cycle < 6.8 ? 1 : 2;
  const speed = cycle < 3 ? 0 : cycle < 6 ? 1 : 2;
  const minutes = Math.max([45, 25, 10][speed], Math.round([50, 30, 15][speed] - (cycle % 3) * [2, 2, 1][speed]));
  const emoji = Math.floor(time / 1.1) % 9;
  const step = cycle < 2.8 ? 0 : cycle < 4 ? 1 : cycle < 5.1 ? 2 : cycle < 7.8 ? 3 : 0;

  return (
    <main>
      <section className="explore" id="fitur">
        <h1>
          Kelola bengkel <span>dengan cara baru.</span>
        </h1>
        <div className="grid">
          <article className="panel easy">
            <div className={'easy-art row-' + (Math.floor(time / 2) % 4)} dangerouslySetInnerHTML={{ __html: easyMarkup }} />
            <Caption name="Mudah">Dari Service Advisor hingga teknisi bay, semua alur kerja tersusun rapi.</Caption>
          </article>

          <article className="panel secure">
            <div className="secure-art">
              <div className={'backup state-' + backup}>
                <div>
                  {backup > 0 && <span className={backup === 1 ? 'spinner' : 'check'}>{backup === 2 ? '✓' : ''}</span>}
                  {['Audit RBAC', 'Memverifikasi', 'Tersimpan'][backup]}
                </div>
              </div>
            </div>
            <Caption name="Aman">
              6 peran RBAC dan audit log.
              <br />
              Kontrol akses ketat di setiap tahap.
            </Caption>
          </article>

          <article className="panel fast">
            <div className="fast-art">
              <div className="transaction">
                {['Diterima', 'Dikerjakan', 'Selesai'].map((label, i) => (
                  <div key={label} className={'transaction-row ' + (step > i ? 'done' : '')}>
                    <span className="node">{step > i ? '✓' : ''}</span>
                    <span>{label}</span>
                    <span className="date">{step > i ? 'Hari ini · 14:42' : ''}</span>
                  </div>
                ))}
              </div>
            </div>
            <Caption name="Cepat">
              Clock on dan clock off instan.
              <br />
              Progres Work Order terpantau tanpa jeda.
            </Caption>
          </article>

          <article className="panel powerful">
            <div className="power-art">
              <div className="speed-card">
                <div className="ghost">
                  SLA <span>ℹ</span>
                </div>
                <div className="speed-text" key={speed}>
                  <strong>{['Reguler', 'Prioritas', 'Ekspres'][speed]}</strong>
                  <span>~ {minutes} Mnt</span>
                </div>
                <div className="speed-icons">
                  {['◷', '●', '♨'].map((icon, i) => (
                    <span key={i} className={speed === i ? 'chosen' : ''}>
                      {icon}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <Caption name="Presisi">
              Inspeksi 3D, kontrol stok opname,
              <br />
              dan kalkulasi KPI teknisi otomatis.
            </Caption>
          </article>

          <article className="panel fun">
            <div className="fun-art">
              <div className="emoji-track" style={{ transform: `translateX(calc(50% - 36px - ${(emoji + 9) * 92}px))` }}>
                {[...emojis, ...emojis, ...emojis].map((n, i) => (
                  <div className={'emoji ' + (i === emoji + 9 ? 'active' : '')} key={i} style={{ background: colors[n - 1] }}>
                    <img
                      src={
                        'https://assets.21st.dev/42nd/studio/1aaf82099220a7571fc031ea2d9000b528951f6431813028af41bc02efbe7c70/assets/emoji-' +
                        n +
                        '.png'
                      }
                      alt=""
                    />
                    {n === 8 && (
                      <img
                        className="hat-bottom"
                        src="https://assets.21st.dev/42nd/studio/1aaf82099220a7571fc031ea2d9000b528951f6431813028af41bc02efbe7c70/assets/emoji-10.png"
                        alt=""
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
            <Caption name="Transparan">
              Layar TV ruang tunggu real-time.
              <br />
              Pelanggan tenang tanpa perlu bertanya.
            </Caption>
          </article>
        </div>
      </section>
    </main>
  );
}
