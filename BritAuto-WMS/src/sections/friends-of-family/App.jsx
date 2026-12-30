import rows from './testimonials.json';

function Card({ card }) {
  return (
    <article className="card" style={{ width: card.width, minWidth: card.width }}>
      <div className="card-content">
        <header className="card-header">
          <div className="identity">
            <span
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '999px',
                background: card.color || '#111',
                color: '#fff',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '13px',
                flexShrink: 0,
              }}
            >
              {card.badge}
            </span>
            <div>
              <div className="name">{card.name}</div>
              <div className="handle">{card.handle}</div>
            </div>
          </div>
        </header>
        <p className="quote">{card.text}</p>
      </div>
    </article>
  );
}

export default function App() {
  return (
    <main>
      <section className="friends" aria-labelledby="friends-title">
        <div className="inner">
          <header className="section-header">
            <div className="intro">
              <h1 id="friends-title">6 Peran &amp; Standar Bengkel</h1>
              <p>Dirancang khusus untuk alur kerja tim Brit Auto.</p>
            </div>
            <div className="follow-wrap">
              <a className="follow-link" href="/login">
                <span className="follow">
                  Masuk ke Sistem
                  <svg className="arrow" width="18" height="15" viewBox="0 0 18 15" aria-hidden="true">
                    <path
                      d="M9.94417 0.373474L17.2534 7.49997L9.94417 14.6265L8.7225 13.3735L13.8492 8.37497H0L0 6.62497L13.8492 6.62497L8.7225 1.62647L9.94417 0.373474Z"
                      fill="currentColor"
                    />
                  </svg>
                </span>
              </a>
            </div>
          </header>
        </div>
        <div className="testimonials">
          {rows.map((cards, i) => (
            <div className={`row row-${i}`} key={i}>
              {[...cards, ...cards].map((card, j) => (
                <Card key={j} card={card} />
              ))}
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
