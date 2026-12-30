const capabilities = [
  [
    'Riwayat Plat Nomor Utuh',
    'Cari kendaraan menggunakan plat lama maupun plat baru tanpa kehilangan riwayat Work Order, faktur, odometer, dan masa garansi.',
  ],
  [
    'Work Order Terstruktur',
    'Alur status yang jelas mulai dari penerimaan unit, penugasan teknisi, pengerjaan bay, pemeriksaan QC Service Advisor, hingga siap diambil.',
  ],
  [
    'Clock On / Off Teknisi',
    'Pencatatan jam kerja aktual langsung dari perangkat bengkel lengkap dengan jeda tunggu spare part dan koreksi waktu Kepala Regu.',
  ],
  [
    'Kontrol Stok & Opname',
    'Pengeluaran spare part otomatis memotong stok, memberi peringatan batas minimum, serta mewajibkan persetujuan penyesuaian opname.',
  ],
  [
    'Faktur Snapshot & Garansi',
    'Tarif jasa dan harga suku cadang terkunci permanen saat faktur terbit. Komplain dalam masa garansi terklasifikasi otomatis oleh sistem.',
  ],
  [
    'KPI Teknisi & Laporan',
    'Hitung produktivitas, efisiensi waktu standar, kelayakan bonus teknisi, dan ekspor laporan bulanan bengkel secara real-time.',
  ],
];

export default function App() {
  return (
    <main>
      <section className="wallet-capabilities" aria-label="Kapabilitas Brit Auto WMS">
        <div className="section-container">
          <div className="capabilities-grid">
            {capabilities.map(([title, description]) => (
              <div className="capability" key={title}>
                <h5>{title}</h5>
                <p>{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
