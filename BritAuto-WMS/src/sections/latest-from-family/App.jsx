const posts = [
  {
    slug: 'range-rover-jaguar',
    date: 'Range Rover · Jaguar',
    image: '/gallery/range-rover-studio.jpg',
    href: '/login',
    title: 'Inspeksi Presisi JLR Pathfinder & Kalibrasi Air Suspension',
    description:
      'Penanganan khusus untuk Range Rover L460, L405, Defender, dan Jaguar F-Type. Mencakup kalibrasi Electronic Air Suspension, pemeriksaan kebocoran pipa pendingin AJ133/Ingenium, serta pemindaian modul kelistrikan terintegrasi langsung ke Work Order.',
  },
  {
    slug: 'bentley-rolls-royce',
    date: 'Bentley · Rolls-Royce',
    image: '/gallery/rolls-royce-studio.jpg',
    href: '/login',
    title: 'Perawatan W12 & V12 dengan Faktur Snapshot Bergaransi',
    description:
      'Standar pengerjaan untuk Bentley Continental GT, Bentayga, Rolls-Royce Ghost, dan Cullinan. Seluruh penggunaan suku cadang OEM, jam kerja teknisi, dan pemeriksaan QC tercatat rapi hingga faktur snapshot terkunci permanen.',
  },
];

export default function App() {
  return (
    <main className="section-frame">
      <div className="container">
        <section className="latest" aria-labelledby="latest-title">
          <h1 id="latest-title">Armada spesialis Brit Auto</h1>
          <ul className="posts">
            {posts.map((post) => (
              <li key={post.slug}>
                <article className="post">
                  <a href={post.href}>
                    <div className="post-content">
                      <div className="post-media">
                        <div className="image-container">
                          <img src={post.image} alt={post.title} width="2160" height="1140" />
                        </div>
                        <p className="date">{post.date}</p>
                      </div>
                      <div className="post-copy">
                        <h2>{post.title}</h2>
                        <p className="description">{post.description}</p>
                      </div>
                    </div>
                  </a>
                </article>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
