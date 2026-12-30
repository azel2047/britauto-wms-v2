import { useEffect, useRef, useState } from 'react';
import frames from './logo-frames.json';
import rest from './logo-rest.json';

const groups = [
  [
    'Navigasi',
    [
      ['Fitur Utama', '#fitur'],
      ['Keamanan RBAC', '#keamanan'],
      ['Detail Real-Time', '#details'],
    ],
  ],
  [
    'Operasional',
    [
      ['Masuk Sistem', '/login'],
      ['Dasbor WMS', '/dashboard'],
      ['Layar TV Publik', '/waiting-room'],
    ],
  ],
  [
    'Informasi',
    [
      ['Detail Real-Time', '#details'],
      ['Pertanyaan Umum', '#faq'],
      ['Kembali ke Atas', '#top'],
    ],
  ],
];

function BritMark() {
  const [paths, setPaths] = useState(rest);
  const raf = useRef();
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  function animate() {
    cancelAnimationFrame(raf.current);
    const start = performance.now();
    function tick(now) {
      const elapsed = now - start;
      let f = frames[0];
      for (const frame of frames) {
        if (frame.t > elapsed) break;
        f = frame;
      }
      setPaths(f.paths);
      if (elapsed < frames.at(-1).t) raf.current = requestAnimationFrame(tick);
    }
    raf.current = requestAnimationFrame(tick);
  }

  function reset() {
    cancelAnimationFrame(raf.current);
    setPaths(rest);
  }

  return (
    <div className="family-mark" onMouseEnter={animate} onMouseLeave={reset} aria-label="Brit Auto WMS">
      <div>
        <svg viewBox="0 0 1080 1080" aria-hidden="true">
          <defs>
            <mask id="family-hole">
              <rect width="1080" height="1080" fill="white" />
              <path transform="translate(540 540) scale(.6)" d={paths[0]} fill="black" />
            </mask>
          </defs>
          <g mask="url(#family-hole)">
            <path transform="translate(540 540) scale(.6)" d={paths[1]} fill="#848281" />
          </g>
        </svg>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <main className="demo-root">
      <div className="section-container">
        <footer>
          <div className="footer-inner">
            <BritMark />
            <nav aria-label="Footer">
              <ul>
                {groups.map(([title, links]) => (
                  <li key={title}>
                    <h5>{title}</h5>
                    <ul>
                      {links.map(([label, href]) => (
                        <li key={label}>
                          <a href={href}>
                            <span>{label}</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
          <div className="footer-info">
            <p>© 2026 Brit Auto Workshop WMS · Jakarta Selatan</p>
          </div>
        </footer>
      </div>
    </main>
  );
}
