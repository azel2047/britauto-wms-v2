import WalletArt from './WalletArt';

export default function App() {
  return (
    <main id="section">
      <section className="detail" aria-labelledby="section-title">
        <div className="panel">
          <WalletArt />
        </div>
        <div className="copy">
          <h1 id="section-title">Pantau Semua Bay dengan Jelas</h1>
          <p>
            Hilangkan kebingungan saat antrean bengkel padat. Baik menangani dua maupun dua puluh kendaraan sekaligus, Brit Auto WMS memberikan pandangan menyeluruh atas status bay, jam kerja teknisi, dan KPI bulanan.
          </p>
        </div>
      </section>
    </main>
  );
}
