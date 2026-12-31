function BayOverviewArt() {
  return (
    <div className="art" aria-hidden="true">
      <svg viewBox="0 0 417 204" fill="none" xmlns="http://www.w3.org/2000/svg">
        <g className="row-one">
          <rect x="46" y="42" width="325" height="52" rx="14" fill="#FFFFFF" />
          <circle cx="76" cy="68" r="16" fill="#EBF5FF" />
          <rect x="69" y="61" width="14" height="14" rx="4" fill="#0088FF" />
          <text x="104" y="64" fill="#121212" fontSize="14" fontWeight="600" fontFamily="Inter, sans-serif">
            Bay Servis Aktif
          </text>
          <text x="104" y="81" fill="#848281" fontSize="12" fontWeight="500" fontFamily="Inter, sans-serif">
            5 Unit · Range Rover, Jaguar, Bentley
          </text>
          <g className="check check-one">
            <circle cx="357" cy="68" r="10" fill="#0088FF" />
            <path d="M352.5 68.2L355.5 71.2L361.5 65.2" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
        <g className="row-two">
          <rect x="46" y="110" width="325" height="52" rx="14" fill="#FFFFFF" />
          <circle cx="76" cy="136" r="16" fill="#E8FAEF" />
          <circle cx="76" cy="136" r="7" fill="#00C46B" />
          <text x="104" y="132" fill="#121212" fontSize="14" fontWeight="600" fontFamily="Inter, sans-serif">
            KPI &amp; Jam Teknisi
          </text>
          <text x="104" y="149" fill="#848281" fontSize="12" fontWeight="500" fontFamily="Inter, sans-serif">
            Efisiensi 82.5% · 4 Teknisi Aktif
          </text>
          <g className="check check-two">
            <circle cx="357" cy="136" r="10" fill="#00C46B" />
            <path d="M352.5 136.2L355.5 139.2L361.5 133.2" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
      </svg>
    </div>
  );
}

export default function App() {
  return (
    <main id="section">
      <section className="detail" aria-labelledby="section-title">
        <div className="panel">
          <BayOverviewArt />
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
