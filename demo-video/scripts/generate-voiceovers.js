const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const audioDir = path.join(__dirname, '../public/audio');
if (!fs.existsSync(audioDir)) {
  fs.mkdirSync(audioDir, { recursive: true });
}

const scenes = [
  {
    id: 'scene-01-intro',
    title: 'Intro & Ringkasan Eksekutif',
    text: 'Selamat datang di Brit Auto Workshop Management System, solusi modern untuk digitalisasi bengkel spesialis mobil Inggris seperti Jaguar, Land Rover, Bentley, dan Rolls-Royce.'
  },
  {
    id: 'scene-02-problems',
    title: 'Latar Belakang & Masalah',
    text: 'Sebelum WMS, bengkel bergantung pada lebih dari empat ratus invoice Excel. Riwayat kendaraan hilang saat ganti plat nomor, stok suku cadang tidak akurat, dan perhitungan bonus memakan waktu berhari-hari.'
  },
  {
    id: 'scene-03-roles',
    title: 'Peran Pengguna & RBAC',
    text: 'Sistem dirancang dengan pembagian hak akses terintegrasi untuk enam peran: Service Advisor, Kepala Regu, Teknisi, Bagian Spare Part, Admin, dan Pemilik Bengkel.'
  },
  {
    id: 'scene-04-vehicles',
    title: 'Riwayat Kendaraan & Multi-Plat',
    text: 'Pencarian cepat di bawah tiga detik memudahkan pencarian riwayat lengkap kendaraan, bahkan saat plat nomor berganti dari plat lama ke plat baru tanpa kehilangan riwayat servis.'
  },
  {
    id: 'scene-05-workorders',
    title: 'Penerimaan & Work Order',
    text: 'Service Advisor menerima kendaraan melalui formulir tiga langkah yang ringkas. Work Order diterbitkan otomatis lengkap dengan estimasi tarif pekerjaan dari master data.'
  },
  {
    id: 'scene-06-assignments',
    title: 'Penugasan & Job Card',
    text: 'Kepala Regu menugaskan teknisi untuk setiap jenis pekerjaan, memastikan distribusi beban kerja merata, dan mencetak lembar kerja resmi untuk panduan pengerjaan.'
  },
  {
    id: 'scene-07-technician',
    title: 'Clock On/Off Teknisi',
    text: 'Teknisi menggunakan antarmuka sentuh di perangkat tablet atau ponsel untuk mencatat waktu kerja secara presisi, lengkap dengan jeda tunggu suku cadang.'
  },
  {
    id: 'scene-08-waitingroom',
    title: 'Layar TV Ruang Tunggu',
    text: 'Pelanggan dapat memantau status servis secara langsung di layar televisi ruang tunggu dengan pembaruan seketika dan nomor plat tersamar demi menjaga privasi.'
  },
  {
    id: 'scene-09-parts',
    title: 'Kontrol Spare Part & Anti-Negatif',
    text: 'Bagian Spare Part mengontrol pengeluaran suku cadang ke Work Order. Sistem mencegah stok negatif dan otomatis memberi peringatan saat persediaan menipis.'
  },
  {
    id: 'scene-10-opname',
    title: 'Stock Opname Bulanan',
    text: 'Proses stock opname bulanan mencatat stok fisik, mendeteksi selisih secara akurat, dan memerlukan persetujuan manajemen sebelum penyesuaian dibukukan.'
  },
  {
    id: 'scene-11-invoices',
    title: 'Review & Invoice Snapshot',
    text: 'Setelah pekerjaan diperiksa, invoice resmi terbit dengan harga suku cadang dan jasa yang terkunci secara permanen, siap dicetak untuk pelanggan.'
  },
  {
    id: 'scene-12-complaints',
    title: 'Klasifikasi Garansi & Komplain',
    text: 'Sistem mengklasifikasikan garansi dan komplain secara otomatis berdasarkan komponen dan masa berlaku, mencegah kerugian dan sengketa dengan pelanggan.'
  },
  {
    id: 'scene-13-reminders-tools',
    title: 'Pengingat Servis & Peminjaman Alat',
    text: 'Pengingat servis terjadwal otomatis mengingatkan jadwal servis berkala pelanggan, sementara pencatatan peminjaman alat mencegah kehilangan inventaris bengkel.'
  },
  {
    id: 'scene-14-kpi',
    title: 'Kinerja & Bonus Teknisi Objektif',
    text: 'Produktivitas dan efisiensi teknisi dihitung otomatis dari data waktu kerja nyata. Pemberian bonus kini sepenuhnya transparan tanpa hitungan manual.'
  },
  {
    id: 'scene-15-owner-reports',
    title: 'Dashboard Pemilik Mobile & Laporan',
    text: 'Pemilik bengkel dapat memantau pendapatan, status pekerjaan aktif, dan laporan keuangan komprehensif langsung dari ponsel pintar tanpa perlu membuka laptop.'
  },
  {
    id: 'scene-16-outro',
    title: 'Kesimpulan & Standar Kualitas',
    text: 'Brit Auto WMS sukses mendigitalkan seluruh operasional bengkel dengan arsitektur tangguh, seratus persen kriteria penerimaan terpenuhi, dan siap digunakan.'
  }
];

const results = [];
const FPS = 30;

for (const scene of scenes) {
  const aiffPath = `/tmp/${scene.id}.aiff`;
  const wavPath = path.join(audioDir, `${scene.id}.wav`);
  
  console.log(`Generating audio for ${scene.id}...`);
  // Use say -v Damayanti with custom rate for calm, professional pacing
  execSync(`say -v Damayanti -r 155 "${scene.text}" -o "${aiffPath}"`);
  execSync(`afconvert "${aiffPath}" "${wavPath}" -d LEI16 -f WAVE`);
  
  // Measure duration using afinfo
  const infoOutput = execSync(`afinfo "${wavPath}"`).toString();
  const match = infoOutput.match(/estimated duration:\s+([\d.]+)\s+sec/);
  const durationSec = match ? parseFloat(match[1]) : 7.0;
  
  // Calculate frames: audio duration + 2.0s buffer for calm pacing
  const bufferSec = 2.0;
  const totalSec = durationSec + bufferSec;
  const durationFrames = Math.ceil(totalSec * FPS);

  results.push({
    id: scene.id,
    title: scene.title,
    audioFile: `audio/${scene.id}.wav`,
    audioDurationSec: durationSec,
    durationFrames: durationFrames,
    durationSec: totalSec
  });
}

const outputPath = path.join(__dirname, '../src/voiceover-config.json');
fs.writeFileSync(outputPath, JSON.stringify(results, null, 2));
console.log('Voiceovers generated successfully!');
console.log(`Total duration: ${results.reduce((sum, r) => sum + r.durationSec, 0).toFixed(1)} seconds`);
