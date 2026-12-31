import { useEffect, useRef, useState } from 'react';
import art from './source-art.json';
import platform from './platform.html?raw';
import { FamilyCharacter } from '../../components/domain/FamilyCharacters';
import './source-colors.css';
import './platform.css';

function Artwork() {
  const ref = useRef();
  useEffect(() => {
    const animations = [...ref.current.querySelectorAll('g[class*=GroupContainer]')].map((g, i) => {
      g.style.transformBox = 'fill-box';
      g.style.transformOrigin = 'center';
      return g.animate(
        [
          { transform: 'translateY(-1.5px) rotate(-.8deg)' },
          { transform: 'translateY(2px) rotate(1deg)' },
          { transform: 'translateY(-1.5px) rotate(-.8deg)' },
        ],
        { duration: 3200 + (i % 7) * 230, delay: -i * 137, iterations: Infinity, easing: 'ease-in-out' }
      );
    });
    return () => animations.forEach((a) => a.cancel());
  }, []);
  return <div className="art" ref={ref} aria-hidden="true" dangerouslySetInnerHTML={{ __html: art.svg }} />;
}

const britPlatformHtml = platform
  .replace('href="/download"', 'href="/waiting-room"')
  .replace('target="_blank" rel="noopener noreferrer"', '')
  .replace('href="https://app.family.co"', 'href="/login"')
  .replace('>Mobile<', '>Layar TV<')
  .replace('>iOS<', '>Publik<')
  .replace('Get the full experience on iOS.', 'Pantau antrean servis real-time dengan plat tersamar.')
  .replace('>Web<', '>Dasbor WMS<')
  .replace('>Browser<', '>6 Peran<')
  .replace('Access Family on the web.', 'Kelola Work Order, jam kerja teknisi, stok, dan faktur.');

export default function App() {
  const [modal, setModal] = useState(null);
  const [menu, setMenu] = useState(null);

  useEffect(() => {
    function key(e) {
      if (e.key === 'Escape') {
        setModal(null);
        setMenu(null);
      }
    }
    window.addEventListener('keydown', key);
    document.body.style.overflow = modal ? 'hidden' : '';
    return () => {
      window.removeEventListener('keydown', key);
      document.body.style.overflow = '';
    };
  }, [modal]);

  return (
    <>
      <div id="section-root">
        <header>
          <a
            className="logo"
            href="#top"
            aria-label="Brit Auto WMS"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '10px',
              width: 'auto',
              flexShrink: 0,
              textDecoration: 'none',
              color: '#121212',
              fontFamily: "Family, 'Plus Jakarta Sans', sans-serif",
              fontWeight: 500,
              fontSize: '18px',
              letterSpacing: '-0.03em',
              whiteSpace: 'nowrap',
            }}
          >
            <img
              src="/brit-favicon.png"
              alt="Brit Auto"
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '7px',
                objectFit: 'cover',
                flexShrink: 0,
                display: 'block',
              }}
            />
            <span style={{ whiteSpace: 'nowrap' }}>Brit Auto</span>
          </a>
          <nav>
            <div className="navitems">
              {['Operasional', 'Modul'].map((name, i) => (
                <div
                  className="navitem"
                  key={name}
                  onMouseEnter={() => setMenu(name)}
                  onMouseLeave={() => setMenu(null)}
                >
                  <a href={i ? '#fitur' : '/login'} onFocus={() => setMenu(name)} aria-expanded={menu === name}>
                    {name}
                    <span className="chevron" />
                  </a>
                  <div className={'dropdown ' + (i ? 'resources' : 'developers') + (menu === name ? ' open' : '')}>
                    {i ? (
                      [
                        ['Fitur Utama', '#fitur'],
                        ['Keamanan RBAC', '#keamanan'],
                        ['Detail Real-Time', '#details'],
                        ['FAQ', '#faq'],
                      ].map(([label, href]) => (
                        <a key={label} href={href} onClick={() => setMenu(null)}>
                          {label}
                        </a>
                      ))
                    ) : (
                      <>
                        <a href="/login" onClick={() => setMenu(null)}>
                          <span className="menu-icon">◉</span>
                          <div>
                            <strong>Dasbor &amp; Bay 3D</strong>
                            <p>Inspeksi 3D per merek langsung di Work Order.</p>
                          </div>
                        </a>
                        <a href="/waiting-room" onClick={() => setMenu(null)}>
                          <span className="menu-icon family-icon">▦</span>
                          <div>
                            <strong>Layar TV Ruang Tunggu</strong>
                            <p>Antrean publik real-time plat tersamar.</p>
                          </div>
                        </a>
                      </>
                    )}
                  </div>
                </div>
              ))}
              <a href="/waiting-room">Layar TV</a>
            </div>
            <div className="nav-actions">
              <a className="small light" href="/login">
                Masuk
              </a>
              <button
                className="small dark"
                onClick={() => {
                  setMenu(null);
                  setModal('platform');
                }}
              >
                Mulai
              </button>
            </div>
          </nav>
        </header>

        <section id="join">
          <Artwork />
          <div className="hero-copy">
            <div className="mobile-hero-chars" aria-hidden="true">
              <span className="mchar mchar-1"><FamilyCharacter kind="blue" className="w-12 h-12" /></span>
              <span className="mchar mchar-2"><FamilyCharacter kind="green" className="w-11 h-11" /></span>
              <span className="mchar mchar-3"><FamilyCharacter kind="yellow" className="w-11 h-11" /></span>
              <span className="mchar mchar-4"><FamilyCharacter kind="red" className="w-12 h-12" /></span>
            </div>
            <h1>
              <span>Bengkel</span> <span>spesialis</span>
              <br />
              <span>mobil</span> <span>Inggris.</span>
            </h1>
            <p>
              Operasional Work Order, teknisi, stok spare part, dan faktur snapshot{' '}
              <br />
              untuk Range Rover, Jaguar, Bentley, dan Rolls-Royce.
            </p>
            <div className="hero-actions">
              <a className="pill dark" href="/login">
                Masuk ke Sistem
              </a>
              <a className="pill light" href="/waiting-room">
                Layar TV Publik
              </a>
            </div>
          </div>
        </section>
      </div>

      {modal && (
        <div className={'overlay ' + modal} onClick={() => setModal(null)}>
          <div
            className="platform-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Pilih Akses Brit Auto WMS"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-title">
              Pilih Akses Brit Auto
              <button aria-label="Tutup jendela" onClick={() => setModal(null)}>
                ×
              </button>
            </div>
            <div dangerouslySetInnerHTML={{ __html: britPlatformHtml }} />
          </div>
        </div>
      )}
    </>
  );
}
