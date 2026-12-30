import { useState } from 'react';

const questions = [
  'Apakah riwayat kendaraan tetap tersimpan jika plat nomor berganti?',
  'Apakah layar ruang tunggu menampilkan data pribadi pelanggan?',
  'Bisakah model 3D diganti antar merek dan dibongkar manual?',
  'Apakah invoice yang sudah terbit berubah jika tarif master diperbarui?',
];

const answers = [
  <>
    Ya. Sistem menyimpan relasi plat lama dan plat baru pada satu ID kendaraan sehingga seluruh riwayat Work Order, faktur, odometer, dan masa garansi tetap utuh saat dicari.
  </>,
  <>
    Tidak. Layar TV ruang tunggu di <a href="/waiting-room">/waiting-room</a> otomatis menyamarkan nomor polisi sesuai prinsip UU PDP dan tidak menampilkan nama, nomor telepon, atau alamat pelanggan.
  </>,
  <>
    Ya. Di halaman Detail Work Order setelah <a href="/login">masuk ke dasbor</a>, model 3D otomatis menyesuaikan merek kendaraan (Range Rover, Jaguar, Bentley, atau Rolls-Royce) dan dapat dibongkar per lapisan komponen.
  </>,
  <>
    Tidak. Setiap faktur menggunakan mekanisme snapshot sehingga tarif jasa dan harga spare part terkunci permanen pada saat faktur diterbitkan.
  </>,
];

export default function App() {
  const [open, setOpen] = useState(0);
  const toggle = (i) => setOpen((v) => (v === i ? null : i));

  return (
    <main className="demo-root">
      <div className="inner">
        <section className="faq" id="faq" aria-labelledby="faq-title">
          <h1 id="faq-title">Pertanyaan Umum</h1>
          <div className="right">
            <div className="accordion">
              {questions.map((q, i) => (
                <div className={`item ${open === i ? 'open' : ''}`} key={q}>
                  <button
                    className="toggle"
                    aria-label={q}
                    aria-expanded={open === i}
                    aria-controls={`answer-${i}`}
                    onClick={() => toggle(i)}
                  >
                    <span className="horizontal" />
                    <span className="vertical" />
                  </button>
                  <div className="content">
                    <h4 onClick={() => toggle(i)}>{q}</h4>
                    <div id={`answer-${i}`} className="answer-collapse" inert={open !== i ? true : undefined}>
                      <div className="answer">
                        <p>{answers[i]}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <a className="more" href="/login">
              <span>
                Masuk ke Brit Auto WMS{' '}
                <svg width="18" height="15" viewBox="0 0 18 15" fill="none">
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M9.94417 0.373474L17.2534 7.49997L9.94417 14.6265L8.7225 13.3735L13.8492 8.37497H0L0 6.62497L13.8492 6.62497L8.7225 1.62647L9.94417 0.373474Z"
                    fill="currentColor"
                  />
                </svg>
              </span>
            </a>
          </div>
        </section>
      </div>
    </main>
  );
}
