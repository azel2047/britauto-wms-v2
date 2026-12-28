/* kredit-maliki: Template oleh Maliki Saputra (@malikisaputra) — https://malikisaputra.biz.id. Lisensi MIT + wajib atribusi (lihat LICENSE). */
/* Bay servis 3D: model kendaraan prosedural (Three.js), putar 360°, bongkar pasang luar → dalam, scan diagnostik.
   app.js memanggil window.Bay3D.pasang(el). el membawa data-jenis, data-zona (JSON [[id, nama]]), data-label, data-scan.
   Bila WebGL/CDN gagal, gambar SVG bawaan di dalam el tetap tampil. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const kurangGerak = matchMedia('(prefers-reduced-motion: reduce)').matches;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const jepit = (x) => Math.min(1, Math.max(0, x));
const halus = (t) => t * t * (3 - 2 * t);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* Urutan bongkar: bodi dulu, lalu roda & rangka, lalu blok mesin, terakhir isi mesin. */
const TAHAP = { bodi: [0, .38], roda: [.3, .66], rangka: [.36, .7], mesin: [.55, .85], dalam: [.72, 1] };
const NAMA_LAPIS = { bodi: 'Bodi', roda: 'Roda & rem', rangka: 'Rangka', mesin: 'Mesin', dalam: 'Isi mesin' };
let kini = null;

/* ---------- Warna diambil dari token CSS supaya ikut tema & mode ---------- */
const kanvasWarna = document.createElement('canvas'); kanvasWarna.width = kanvasWarna.height = 1;
const ctxWarna = kanvasWarna.getContext('2d', { willReadFrequently: true });
function warnaCss(nama) {
  const i = document.createElement('i');
  i.style.cssText = 'position:absolute;visibility:hidden;color:var(' + nama + ')';
  document.body.appendChild(i); const c = getComputedStyle(i).color; i.remove();
  ctxWarna.clearRect(0, 0, 1, 1); ctxWarna.fillStyle = '#888'; ctxWarna.fillStyle = c; ctxWarna.fillRect(0, 0, 1, 1);
  const d = ctxWarna.getImageData(0, 0, 1, 1).data;
  return new THREE.Color().setRGB(d[0] / 255, d[1] / 255, d[2] / 255, THREE.SRGBColorSpace);
}
function palet() {
  const p = { permukaan: warnaCss('--permukaan'), teks: warnaCss('--teks'), gambar: warnaCss('--gambar'), garis: warnaCss('--garis-kuat'), utama: warnaCss('--tema-utama'), aksen: warnaCss('--aksen-garis') };
  p.logam = p.permukaan.clone().lerp(p.teks, .28);
  p.karet = p.teks.clone().lerp(p.permukaan, .2);
  p.zona = p.permukaan.clone().lerp(p.aksen, .62);
  return p;
}
const WARNA = { bodi: 'permukaan', logam: 'logam', karet: 'karet', kaca: 'utama', zona: 'zona', garis: 'gambar', garisZona: 'aksen', garisPilih: 'utama' };

/* ---------- Pembantu geometri ---------- */
function batang(a, b, r, seg = 10) {
  const d = b.clone().sub(a), g = new THREE.CylinderGeometry(r, r, d.length(), seg);
  g.translate(0, d.length() / 2, 0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()));
  g.translate(a.x, a.y, a.z); return g;
}
function kotak(w, h, d, x, y, z, rz = 0) { const g = new THREE.BoxGeometry(w, h, d); if (rz) g.rotateZ(rz); g.translate(x, y, z); return g; }
function silinder(r, panjang, x, y, z, sumbu = 'z', seg = 24, r2 = r) {
  const g = new THREE.CylinderGeometry(r2, r, panjang, seg);
  if (sumbu === 'z') g.rotateX(Math.PI / 2); else if (sumbu === 'x') g.rotateZ(Math.PI / 2);
  g.translate(x, y, z); return g;
}
function ekstrusi(bentuk, tebal, z = 0, bevel = .012) {
  const g = new THREE.ExtrudeGeometry(bentuk, { depth: tebal, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 18 });
  g.translate(0, 0, z - tebal / 2); return g;
}
function profil(titik, tebal, z = 0, bevel) {
  const s = new THREE.Shape(); titik.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  return ekstrusi(s, tebal, z, bevel);
}
function pipa(titik, r, tutup = false) { return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(titik, tutup), 48, r, 8, tutup); }
function per(a, b, r, lilit, kawat) {
  const t = a.distanceTo(b), n = lilit * 14, pts = [];
  for (let i = 0; i <= n; i++) { const u = i / n, s = u * lilit * Math.PI * 2; pts.push(V(Math.cos(s) * r, u * t, Math.sin(s) * r)); }
  const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, kawat, 6, false);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()));
  g.translate(a.x, a.y, a.z); return g;
}
function roda(x, y, z, r, lebar, sisi) {
  const ban = new THREE.TorusGeometry(r - lebar * .5, lebar * .5, 14, 44); ban.translate(x, y, z);
  const rp = r - lebar * .9, pelek = new THREE.CylinderGeometry(rp, rp, lebar * .7, 32, 1, true); pelek.rotateX(Math.PI / 2); pelek.translate(x, y, z);
  const isi = [[ban, 'karet'], [pelek, 'logam'], [silinder(r * .14, lebar * .8, x, y, z, 'z', 16), 'logam']];
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * Math.PI * 2 + .3, zz = z + sisi * lebar * .18;
    isi.push([batang(V(x, y, zz), V(x + Math.cos(a) * rp, y + Math.sin(a) * rp, zz), r * .04, 6), 'logam']);
  }
  return isi;
}

/* ---------- Model ---------- */
function buatBagian(m, info, isi) {
  const g = new THREE.Group(), aktif = !!info.zona && m.zonaId.includes(info.zona);
  isi.forEach(([geo, jenis]) => {
    const ms = new THREE.Mesh(geo, bahan(aktif && jenis !== 'kaca' ? 'zona' : jenis, m.p));
    const garis = new THREE.LineBasicMaterial({ transparent: true, opacity: .85 });
    garis.userData = { jenis: aktif ? 'garisZona' : 'garis', dasar: .85 }; garis.color.copy(m.p[WARNA[garis.userData.jenis]]);
    ms.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 30), garis));
    g.add(ms);
  });
  g.userData = { nama: info.nama, lapis: info.lapis, zona: info.zona || null, aktif, arah: V(...(info.arah || [0, 0, 0])), tahap: TAHAP[info.lapis] };
  m.akar.add(g); m.bagian.push(g); return g;
}
function bahan(jenis, p) {
  const kaca = jenis === 'kaca', logam = jenis === 'logam';
  const b = new THREE.MeshStandardMaterial({ roughness: logam ? .42 : .72, metalness: logam ? .35 : .04, transparent: true, opacity: kaca ? .2 : 1, depthWrite: !kaca, side: kaca ? THREE.DoubleSide : THREE.FrontSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
  b.userData = { jenis, dasar: b.opacity }; b.color.copy(p[WARNA[jenis]]); return b;
}

function motor(m) {
  const B = (info, isi) => buatBagian(m, info, isi);
  B({ nama: 'Ban & pelek depan', lapis: 'roda', arah: [.45, 0, 0] }, roda(.64, .3, 0, .3, .09, 1));
  B({ nama: 'Ban & pelek belakang', lapis: 'roda', zona: 'ban', arah: [-.45, 0, 0] }, roda(-.64, .3, 0, .3, .1, -1));
  B({ nama: 'Cakram & kaliper rem depan', lapis: 'roda', zona: 'rem', arah: [.45, 0, .3] }, [[silinder(.13, .008, .64, .3, .065, 'z', 32), 'logam'], [kotak(.08, .06, .04, .56, .4, .07), 'logam']]);
  B({ nama: 'Garpu depan & setang', lapis: 'rangka', arah: [.22, .32, 0] }, [
    [batang(V(.5, .95, -.07), V(.64, .3, -.07), .022), 'logam'], [batang(V(.5, .95, .07), V(.64, .3, .07), .022), 'logam'],
    [batang(V(.47, 1.03, -.32), V(.47, 1.03, .32), .016), 'logam'], [batang(V(.5, .95, 0), V(.47, 1.03, 0), .03), 'logam'],
    [silinder(.024, .1, .47, 1.03, -.3), 'karet'], [silinder(.024, .1, .47, 1.03, .3), 'karet']]);
  const jalur = (z) => [V(.5, .93, z * .4), V(.4, .62, z), V(.28, .34, z), V(-.05, .31, z), V(-.32, .42, z), V(-.52, .66, z), V(-.8, .72, z)];
  B({ nama: 'Rangka utama', lapis: 'rangka' }, [[pipa(jalur(-.09), .018), 'logam'], [pipa(jalur(.09), .018), 'logam'],
    [batang(V(.3, .36, -.09), V(.3, .36, .09), .014), 'logam'], [batang(V(-.3, .42, -.09), V(-.3, .42, .09), .014), 'logam'],
    [batang(V(-.6, .69, -.09), V(-.6, .69, .09), .014), 'logam'], [batang(V(.46, .82, 0), V(.52, 1.0, 0), .035), 'logam']]);
  B({ nama: 'Shock absorber belakang', lapis: 'rangka', arah: [-.12, .22, 0] }, [-.22, .22].flatMap((z) => [
    [batang(V(-.56, .68, z), V(-.62, .34, z), .013), 'logam'], [per(V(-.565, .63, z), V(-.605, .4, z), .03, 6, .005), 'logam']]));
  const blok = new THREE.BoxGeometry(.2, .16, .16); blok.rotateZ(.25); blok.translate(-.08, .38, 0);
  const kepala = new THREE.BoxGeometry(.05, .19, .19); kepala.rotateZ(.25); kepala.translate(.04, .41, 0);
  B({ nama: 'Blok mesin & silinder', lapis: 'mesin', zona: 'mesin', arah: [0, .25, .45] }, [[silinder(.13, .22, -.24, .33, 0, 'z', 28), 'logam'], [blok, 'logam'], [kepala, 'logam']]);
  const piston = new THREE.CylinderGeometry(.045, .045, .06, 20); piston.rotateZ(.25 - Math.PI / 2); piston.translate(-.04, .39, 0);
  B({ nama: 'Piston & stang seher', lapis: 'dalam', zona: 'mesin', arah: [.05, .62, .45] }, [[piston, 'logam'], [batang(V(-.24, .33, 0), V(-.06, .385, 0), .013), 'logam']]);
  B({ nama: 'Kruk as', lapis: 'dalam', zona: 'mesin', arah: [0, .42, .78] }, [[silinder(.07, .04, -.24, .33, .04), 'logam'], [silinder(.07, .04, -.24, .33, -.04), 'logam'], [silinder(.015, .26, -.24, .33, 0), 'logam']]);
  B({ nama: 'Tutup bak CVT', lapis: 'mesin', zona: 'cvt', arah: [0, 0, -.5] }, [[kotak(.42, .17, .05, -.44, .32, -.17), 'logam'], [silinder(.085, .05, -.23, .32, -.17), 'logam'], [silinder(.085, .05, -.65, .32, -.17), 'logam']]);
  const sabuk = [];
  for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + i / 10 * Math.PI; sabuk.push(V(-.25 + Math.cos(a) * .055, .32 + Math.sin(a) * .055, -.12)); }
  for (let i = 0; i <= 10; i++) { const a = Math.PI / 2 + i / 10 * Math.PI; sabuk.push(V(-.63 + Math.cos(a) * .07, .32 + Math.sin(a) * .07, -.12)); }
  B({ nama: 'V-belt, puli & roller CVT', lapis: 'dalam', zona: 'cvt', arah: [0, 0, -.9] }, [[pipa(sabuk, .009, true), 'karet'], [silinder(.05, .03, -.25, .32, -.12), 'logam'], [silinder(.065, .03, -.63, .32, -.12), 'logam']]);
  const muffler = new THREE.CylinderGeometry(.055, .045, .32, 20); muffler.rotateZ(Math.PI / 2 - .2); muffler.translate(-.6, .34, .29);
  B({ nama: 'Knalpot', lapis: 'mesin', arah: [-.1, 0, .45] }, [[pipa([V(.02, .36, .05), V(0, .22, .12), V(-.3, .22, .24), V(-.45, .3, .29)], .02), 'logam'], [muffler, 'logam']]);
  B({ nama: 'Aki & kabel kelistrikan', lapis: 'mesin', zona: 'listrik', arah: [0, .55, 0] }, [[kotak(.13, .1, .08, -.22, .6, 0), 'bodi'],
    [silinder(.012, .02, -.19, .66, .02, 'y'), 'logam'], [silinder(.012, .02, -.25, .66, .02, 'y'), 'logam'],
    [pipa([V(-.19, .67, .02), V(-.05, .7, 0), V(.3, .75, 0), V(.56, .84, 0)], .006), 'karet']]);
  B({ nama: 'Tameng depan, lampu & kaca', lapis: 'bodi', arah: [.5, .12, 0] }, [
    [profil([[.33, .42], [.42, .46], [.55, .66], [.63, .86], [.6, .95], [.5, 1], [.42, .97], [.36, .82], [.3, .55]], .3), 'bodi'],
    [kotak(.04, .07, .2, .63, .85, 0, -.4), 'kaca'], [profil([[.52, .99], [.58, 1.0], [.56, 1.17], [.5, 1.15]], .26, 0, 0), 'kaca']]);
  B({ nama: 'Dek lantai', lapis: 'bodi', arah: [0, 0, .6] }, [[kotak(.46, .035, .36, .1, .44, 0), 'bodi']]);
  const sisi = [[-.1, .42], [-.04, .56], [-.15, .68], [-.45, .74], [-.82, .74], [-.9, .66], [-.72, .56], [-.5, .5], [-.35, .42]];
  B({ nama: 'Panel bodi kanan', lapis: 'bodi', arah: [0, 0, .5] }, [[profil(sisi, .03, .15), 'bodi']]);
  B({ nama: 'Panel bodi kiri', lapis: 'bodi', arah: [0, 0, -.5] }, [[profil(sisi, .03, -.15), 'bodi']]);
  B({ nama: 'Jok & lampu belakang', lapis: 'bodi', arah: [0, .45, 0] }, [[profil([[-.12, .72], [-.2, .79], [-.5, .82], [-.78, .8], [-.85, .75], [-.5, .74]], .26), 'karet'], [kotak(.03, .04, .16, -.9, .69, 0), 'kaca']]);
}

function mobil(m) {
  const B = (info, isi) => buatBagian(m, info, isi);
  [[1.3, .74, 'depan kanan'], [1.3, -.74, 'depan kiri'], [-1.3, .74, 'belakang kanan'], [-1.3, -.74, 'belakang kiri']].forEach(([x, z, n]) =>
    B({ nama: 'Ban ' + n, lapis: 'roda', zona: 'ban', arah: [Math.sign(x) * .35, 0, Math.sign(z) * .75] }, roda(x, .33, z, .33, .22, Math.sign(z))));
  [.58, -.58].forEach((z) => B({ nama: 'Rem cakram depan ' + (z > 0 ? 'kanan' : 'kiri'), lapis: 'roda', zona: 'rem', arah: [.35, 0, Math.sign(z) * .5] },
    [[silinder(.2, .02, 1.3, .33, z, 'z', 32), 'logam'], [kotak(.14, .1, .07, 1.15, .48, z), 'logam']]));
  const sasis = [[kotak(3.7, .1, .08, 0, .36, .42), 'logam'], [kotak(3.7, .1, .08, 0, .36, -.42), 'logam']];
  [-1.6, -.6, .4, 1.9].forEach((x) => sasis.push([kotak(.08, .08, .84, x, .36, 0), 'logam']));
  B({ nama: 'Sasis (rangka tangga)', lapis: 'rangka' }, sasis);
  const susp = [[silinder(.035, 1.3, 1.3, .33, 0), 'logam'], [silinder(.05, 1.3, -1.3, .33, 0), 'logam']];
  [[1.3, .5], [1.3, -.5], [-1.3, .5], [-1.3, -.5]].forEach(([x, z]) => susp.push([per(V(x, .38, z), V(x, .74, z), .07, 6, .012), 'logam']));
  B({ nama: 'As roda & suspensi', lapis: 'rangka', arah: [0, -.08, 0] }, susp);
  B({ nama: 'Kopel & gardan', lapis: 'rangka', arah: [0, -.12, 0] }, [[batang(V(.55, .5, 0), V(-1.2, .36, 0), .03), 'logam'], [silinder(.13, .22, -1.3, .33, 0), 'logam']]);
  B({ nama: 'Knalpot', lapis: 'rangka', arah: [0, -.1, .3] }, [[pipa([V(1.2, .45, .2), V(.9, .24, .25), V(-.5, .22, .25), V(-1.65, .23, .3)], .03), 'logam'], [silinder(.08, .45, -1.85, .24, .3, 'x'), 'logam']]);
  B({ nama: 'Blok mesin', lapis: 'mesin', zona: 'mesin', arah: [.15, .95, 0] }, [[kotak(.6, .38, .55, 1.4, .62, 0), 'logam'], [kotak(.56, .12, .5, 1.4, .87, 0), 'logam'], [kotak(.56, .14, .45, 1.4, .4, 0), 'logam'], [kotak(.5, .06, .1, 1.4, .96, .14), 'logam']]);
  const pis = [];
  [1.18, 1.33, 1.48, 1.63].forEach((x) => pis.push([silinder(.06, .1, x, .78, 0, 'y', 20), 'logam'], [batang(V(x, .52, 0), V(x, .74, 0), .018), 'logam']));
  B({ nama: 'Piston & stang seher (4 silinder)', lapis: 'dalam', zona: 'mesin', arah: [.15, 1.8, 0] }, pis);
  B({ nama: 'Kruk as', lapis: 'dalam', zona: 'mesin', arah: [.15, 1.35, .6] }, [[silinder(.03, .62, 1.4, .52, 0, 'x'), 'logam'], ...[1.18, 1.33, 1.48, 1.63].map((x) => [kotak(.03, .12, .08, x, .52, 0), 'logam'])]);
  B({ nama: 'Radiator & kipas', lapis: 'mesin', arah: [.75, .35, 0] }, [[kotak(.05, .42, .7, 1.86, .66, 0), 'logam'], [silinder(.15, .03, 1.8, .66, 0, 'x'), 'logam']]);
  B({ nama: 'Aki', lapis: 'mesin', zona: 'listrik', arah: [.2, .7, -.55] }, [[kotak(.24, .18, .14, 1.6, .82, -.5), 'bodi'], [silinder(.015, .03, 1.53, .92, -.5, 'y'), 'logam'], [silinder(.015, .03, 1.67, .92, -.5, 'y'), 'logam'],
    [pipa([V(1.53, .94, -.5), V(1.45, .98, -.3), V(1.4, .95, 0)], .008), 'karet']]);
  const trans = new THREE.CylinderGeometry(.16, .22, .55, 24); trans.rotateZ(Math.PI / 2); trans.translate(.82, .55, 0);
  B({ nama: 'Rumah transmisi', lapis: 'mesin', zona: 'cvt', arah: [-.1, .55, -.85] }, [[trans, 'logam']]);
  B({ nama: 'Roda gigi transmisi', lapis: 'dalam', zona: 'cvt', arah: [-.1, .55, -1.55] }, [[silinder(.02, .5, .82, .55, 0, 'x'), 'logam'],
    ...[[.65, .08], [.75, .12], [.86, .09], [.97, .13]].map(([x, r]) => [silinder(r, .05, x, .55, 0, 'x', 18), 'logam'])]);
  const sisi = new THREE.Shape(); sisi.moveTo(-2.13, .32); sisi.lineTo(-1.72, .32); sisi.absarc(-1.3, .33, .42, Math.PI, 0, true);
  sisi.lineTo(.88, .32); sisi.absarc(1.3, .33, .42, Math.PI, 0, true); sisi.lineTo(2.1, .32); sisi.lineTo(2.14, .7); sisi.lineTo(1.97, .92);
  sisi.lineTo(1, 1); sisi.lineTo(-1.95, 1.04); sisi.lineTo(-2.13, .95); sisi.lineTo(-2.13, .32);
  B({ nama: 'Panel bodi & pintu kanan', lapis: 'bodi', arah: [0, 0, 1.3] }, [[ekstrusi(sisi, .05, .8), 'bodi']]);
  B({ nama: 'Panel bodi & pintu kiri', lapis: 'bodi', arah: [0, 0, -1.3] }, [[ekstrusi(sisi, .05, -.8), 'bodi']]);
  B({ nama: 'Kap mesin', lapis: 'bodi', arah: [.35, .95, 0] }, [[profil([[1, .99], [1, 1.03], [1.95, .96], [2.14, .74], [2.1, .72], [1.94, .92]], 1.58), 'bodi']]);
  const kabin = [[kotak(2.1, .04, 1.52, -.7, 1.575, 0, -.04), 'bodi'], [profil([[1, 1], [.3, 1.52], [-1.7, 1.6], [-1.93, 1.52], [-1.96, 1.04]], 1.48, 0, 0), 'kaca']];
  [.74, -.74].forEach((z) => kabin.push([batang(V(1, 1, z), V(.3, 1.52, z), .03), 'bodi'], [batang(V(-.3, 1.04, z), V(-.3, 1.56, z), .035), 'bodi'],
    [batang(V(-1.15, 1.04, z), V(-1.15, 1.58, z), .035), 'bodi'], [batang(V(-1.96, 1.04, z), V(-1.93, 1.52, z), .04), 'bodi']));
  B({ nama: 'Kabin, atap & kaca', lapis: 'bodi', arah: [0, 1.15, 0] }, kabin);
  const interior = [[kotak(.25, .18, 1.5, .78, .94, 0), 'karet']];
  [.15, -.7, -1.5].forEach((x) => interior.push([kotak(.45, .1, 1.3, x, .62, 0), 'karet'], [kotak(.1, .42, 1.3, x - .22, .86, 0), 'karet']));
  const setir = new THREE.TorusGeometry(.17, .02, 8, 24); setir.rotateY(Math.PI / 2); setir.rotateZ(.5); setir.translate(.55, 1.05, .35);
  interior.push([setir, 'karet']);
  B({ nama: 'Interior kabin', lapis: 'bodi', arah: [0, .6, 0] }, interior);
  B({ nama: 'Bumper depan, gril & lampu', lapis: 'bodi', arah: [.85, 0, 0] }, [[kotak(.14, .26, 1.7, 2.14, .45, 0), 'bodi'], [kotak(.04, .16, 1.5, 2.13, .66, 0), 'logam'],
    [kotak(.06, .1, .3, 2.1, .8, .6), 'kaca'], [kotak(.06, .1, .3, 2.1, .8, -.6), 'kaca']]);
  B({ nama: 'Bumper & pintu belakang', lapis: 'bodi', arah: [-.85, 0, 0] }, [[kotak(.12, .3, 1.7, -2.15, .48, 0), 'bodi'], [kotak(.04, .42, 1.6, -2.13, .83, 0), 'bodi']]);
}

/* ---------- Pasang ke elemen ---------- */
function pasang(wadah) {
  if (!wadah || !wadah.isConnected) return;
  if (kini) kini.buang();
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return; }
  const jenis = wadah.dataset.jenis === 'mobil' ? 'mobil' : 'motor';
  let zona = []; try { zona = JSON.parse(wadah.dataset.zona || '[]'); } catch (e) { zona = []; }
  const scanAwal = wadah.dataset.scan === '1';
  const ikon = (n) => '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-' + n + '"/></svg>';

  wadah.innerHTML =
    '<div class="b3-panggung"><div class="b3-info" aria-live="polite"></div><p class="b3-petunjuk" aria-hidden="true">Seret: putar 360° · Scroll/cubit: zoom · Ketuk komponen</p></div>' +
    '<div class="b3-alat">' +
    '<label class="b3-urai"><span class="label-teknis">Bongkar</span><input type="range" min="0" max="100" value="0" aria-label="Tingkat bongkar, dari bodi luar sampai isi mesin" aria-valuetext="Utuh"><output class="label-teknis">Utuh</output></label>' +
    '<button type="button" class="tombol kecil" data-b3="bongkar">' + ikon('kotak') + '<span>Bongkar semua</span></button>' +
    '<div class="bay-pilih" role="group" aria-label="Lapisan yang ditampilkan">' + ['bodi', 'rangka', 'roda', 'mesin'].map((l) => '<button type="button" data-lapis="' + l + '" aria-pressed="true">' + NAMA_LAPIS[l] + '</button>').join('') + '</div>' +
    '<span class="b3-kanan"><button type="button" class="tombol kecil" data-b3="scan">' + ikon('scan') + 'Scan</button>' +
    '<button type="button" class="ikon-btn kecil" data-b3="putar" aria-pressed="' + !kurangGerak + '" aria-label="Putar otomatis">' + ikon('putar') + '</button>' +
    '<button type="button" class="ikon-btn kecil" data-b3="reset" aria-label="Kembalikan sudut pandang">' + ikon('fokus') + '</button></span></div>';
  const panggung = wadah.querySelector('.b3-panggung'), info = wadah.querySelector('.b3-info');
  const slider = wadah.querySelector('input[type=range]'), keluaran = wadah.querySelector('output');
  const kanvas = renderer.domElement;
  kanvas.setAttribute('role', 'img'); kanvas.setAttribute('aria-label', (wadah.dataset.label || 'Model 3D kendaraan') + '. Model 3D, bisa diputar dan dibongkar.');
  panggung.prepend(kanvas);
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));

  const scene = new THREE.Scene(), akar = new THREE.Group(); scene.add(akar);
  const m = { p: palet(), akar, bagian: [], zonaId: zona.map((z) => z[0]) };
  (jenis === 'mobil' ? mobil : motor)(m);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8899aa, 1.5));
  const lampu = new THREE.DirectionalLight(0xffffff, 1.4); lampu.position.set(3, 5, 4); scene.add(lampu);

  const kotakB = new THREE.Box3().setFromObject(akar), ukuran = kotakB.getSize(V(0, 0, 0)), pusat = kotakB.getCenter(V(0, 0, 0));
  const r = ukuran.length() / 2;
  const grid = new THREE.GridHelper(Math.max(ukuran.x, ukuran.z) * 2.4, 24); grid.material.transparent = true; grid.material.opacity = .55; grid.material.userData = { jenis: 'garis' }; scene.add(grid);
  const kamera = new THREE.PerspectiveCamera(32, 16 / 9, r * .02, r * 30);
  const jarak = r / Math.sin(THREE.MathUtils.degToRad(16)) * .82, arahAwal = V(.62, .34, 1).normalize();
  const kontrol = new OrbitControls(kamera, kanvas);
  kontrol.enableDamping = true; kontrol.enablePan = false; kontrol.minDistance = jarak * .3; kontrol.maxDistance = jarak * 2.4;
  kontrol.maxPolarAngle = Math.PI * .92; kontrol.autoRotate = !kurangGerak; kontrol.autoRotateSpeed = 1.1;
  function resetPandang() { kontrol.target.copy(pusat); kamera.position.copy(pusat).addScaledVector(arahAwal, jarak); kontrol.update(); }
  resetPandang();

  /* Bidang scan */
  const bidangGeo = new THREE.PlaneGeometry(ukuran.z * 1.7, ukuran.y * 1.5); bidangGeo.rotateY(Math.PI / 2);
  const bidang = new THREE.Mesh(bidangGeo, new THREE.MeshBasicMaterial({ transparent: true, opacity: .16, side: THREE.DoubleSide, depthWrite: false }));
  bidang.material.userData = { jenis: 'kaca' };
  const bingkai = new THREE.LineSegments(new THREE.EdgesGeometry(bidangGeo), new THREE.LineBasicMaterial({ transparent: true, opacity: .9 }));
  bingkai.material.userData = { jenis: 'garisZona' }; bidang.add(bingkai); bidang.position.copy(pusat); bidang.visible = false; scene.add(bidang);

  function warnai() {
    scene.traverse((o) => { const b = o.material; if (b && b.userData && b.userData.jenis && b.color) b.color.copy(m.p[WARNA[b.userData.jenis]] || m.p.garis); });
    grid.material.color.copy(m.p.garis);
    if (terpilih) sorotBagian(terpilih, true);
  }

  /* Label zona yang menempel di model */
  const label = zona.map(([id, nama]) => {
    const g = m.bagian.find((b) => b.userData.zona === id); if (!g) return null;
    const el = document.createElement('span'); el.className = 'b3-label'; el.textContent = nama; panggung.appendChild(el);
    return { g, el, nama, terscan: true };
  }).filter(Boolean);

  /* Lapisan & bongkar */
  const mati = new Set();
  let urai = 0, uraiTarget = 0;
  function teksUrai(s) { return s < .03 ? 'Utuh' : s < .38 ? 'Lepas bodi' : s < .72 ? 'Rangka & roda' : s < .97 ? 'Blok mesin' : 'Isi mesin'; }
  function terapkanUrai() {
    m.bagian.forEach((g) => {
      const [a, b] = g.userData.tahap, t = halus(jepit((urai - a) / (b - a)));
      g.position.copy(g.userData.arah).multiplyScalar(t);
      const pudar = g.userData.lapis === 'bodi' ? 1 - .8 * t : 1;
      g.traverse((o) => { if (o.material && o.material.userData.dasar != null) o.material.opacity = o.material.userData.dasar * pudar; });
      const l = g.userData.lapis === 'dalam' ? 'mesin' : g.userData.lapis;
      g.visible = !mati.has(l);
    });
    const tx = teksUrai(urai); keluaran.textContent = tx; slider.setAttribute('aria-valuetext', tx);
    const tb = wadah.querySelector('[data-b3="bongkar"] span'); tb.textContent = uraiTarget > .5 ? 'Pasang kembali' : 'Bongkar semua';
  }
  slider.addEventListener('input', () => { urai = uraiTarget = slider.value / 100; terapkanUrai(); });
  wadah.querySelector('[data-b3="bongkar"]').onclick = () => { uraiTarget = uraiTarget > .5 ? 0 : 1; if (kurangGerak) { urai = uraiTarget; slider.value = urai * 100; } terapkanUrai(); };
  wadah.querySelectorAll('[data-lapis]').forEach((b) => { b.onclick = () => { const l = b.dataset.lapis, on = mati.has(l); on ? mati.delete(l) : mati.add(l); b.setAttribute('aria-pressed', String(on)); terapkanUrai(); }; });
  const tPutar = wadah.querySelector('[data-b3="putar"]');
  tPutar.onclick = () => { kontrol.autoRotate = !kontrol.autoRotate; tPutar.setAttribute('aria-pressed', String(kontrol.autoRotate)); };
  kontrol.addEventListener('start', () => { kontrol.autoRotate = false; tPutar.setAttribute('aria-pressed', 'false'); });
  wadah.querySelector('[data-b3="reset"]').onclick = resetPandang;

  /* Pilih komponen dengan ketuk/klik */
  let terpilih = null, tekan = null;
  const ray = new THREE.Raycaster(), titik = new THREE.Vector2();
  function sorotBagian(g, on) {
    g.traverse((o) => { if (o.isLineSegments) o.material.color.copy(on ? m.p.utama : m.p[WARNA[o.material.userData.jenis]]); });
  }
  function tampilInfo(g) {
    if (!g) { info.innerHTML = ''; return; }
    const z = g.userData.zona && zona.find((x) => x[0] === g.userData.zona);
    info.innerHTML = '<b>' + esc(g.userData.nama) + '</b><span>' + NAMA_LAPIS[g.userData.lapis] + (z ? ' · <em>Area dikerjakan: ' + esc(z[1]) + '</em>' : '') + '</span>';
  }
  kanvas.addEventListener('pointerdown', (e) => { tekan = [e.clientX, e.clientY]; });
  kanvas.addEventListener('pointerup', (e) => {
    if (!tekan || Math.hypot(e.clientX - tekan[0], e.clientY - tekan[1]) > 6) return;
    const k = kanvas.getBoundingClientRect(); titik.set((e.clientX - k.left) / k.width * 2 - 1, -(e.clientY - k.top) / k.height * 2 + 1);
    ray.setFromCamera(titik, kamera);
    const kena = ray.intersectObjects(m.bagian.filter((g) => g.visible), true).find((h) => h.object.isMesh && h.object.material.opacity > .3);
    let g = kena ? kena.object : null; while (g && !m.bagian.includes(g)) g = g.parent;
    if (terpilih) sorotBagian(terpilih, false);
    terpilih = g === terpilih ? null : g;
    if (terpilih) sorotBagian(terpilih, true);
    tampilInfo(terpilih);
  });

  /* Scan diagnostik: bidang menyapu dari depan ke belakang */
  let scan = null;
  const xDepan = kotakB.max.x + ukuran.x * .08, xBelakang = kotakB.min.x - ukuran.x * .08;
  function mulaiScan() {
    if (terpilih) { sorotBagian(terpilih, false); terpilih = null; }
    const kb = new THREE.Box3();
    scan = { t0: performance.now(), pusatX: new Map(m.bagian.map((g) => [g, kb.setFromObject(g).getCenter(V(0, 0, 0)).x])) };
    label.forEach((l) => { l.terscan = false; });
    bidang.visible = true; info.innerHTML = '<b>Memindai ' + (jenis === 'mobil' ? 'mobil' : 'motor') + '…</b><span>Memeriksa bodi, rangka, roda, dan mesin</span>';
    if (kurangGerak) selesaiScan();
  }
  function selesaiScan() {
    scan = null; bidang.visible = false;
    label.forEach((l) => { l.terscan = true; });
    m.bagian.forEach((g) => g.traverse((o) => { if (o.isMesh) o.material.emissive.setRGB(0, 0, 0); }));
    info.innerHTML = '<b>Scan selesai</b><span>' + (zona.length ? zona.length + ' area perlu dicek: ' + esc(zona.map((z) => z[1]).join(', ')) : 'Tidak ada area yang ditandai') + '</span>';
  }
  wadah.querySelector('[data-b3="scan"]').onclick = mulaiScan;

  /* Ukuran, visibilitas, mode warna */
  function ubahUkuran() { const w = panggung.clientWidth, h = panggung.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); kamera.aspect = w / h; kamera.updateProjectionMatrix(); }
  const ro = new ResizeObserver(ubahUkuran); ro.observe(panggung); ubahUkuran();
  let terlihat = true;
  const io = new IntersectionObserver((e) => { terlihat = e[0].isIntersecting; }); io.observe(panggung);
  const mo = new MutationObserver(() => setTimeout(() => { m.p = palet(); warnai(); }, 60));
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode', 'style'] });
  warnai(); terapkanUrai();

  const kb = new THREE.Box3(), pos = V(0, 0, 0), warnaKilat = new THREE.Color();
  let raf = 0, lalu = performance.now();
  function loop(now) {
    if (!wadah.isConnected || !kanvas.isConnected) { buang(); return; }
    raf = requestAnimationFrame(loop);
    const dt = Math.min(.05, (now - lalu) / 1000); lalu = now;
    if (!terlihat || document.hidden) return;
    if (urai !== uraiTarget) {
      urai += (uraiTarget - urai) * Math.min(1, dt * 3.2);
      if (Math.abs(uraiTarget - urai) < .002) urai = uraiTarget;
      slider.value = Math.round(urai * 100); terapkanUrai();
    }
    kontrol.update();
    if (scan) {
      const s = jepit((now - scan.t0) / 2600), x = xDepan + (xBelakang - xDepan) * s, pita = ukuran.x * .1;
      bidang.position.x = x;
      m.bagian.forEach((g) => {
        const d = Math.abs(scan.pusatX.get(g) - x), k = d < pita ? 1 - d / pita : 0;
        warnaKilat.copy(g.userData.aktif ? m.p.aksen : m.p.utama).multiplyScalar(k * (g.userData.aktif ? .9 : .55));
        g.traverse((o) => { if (o.isMesh) o.material.emissive.copy(warnaKilat); });
      });
      label.forEach((l) => { if (!l.terscan && scan.pusatX.get(l.g) > x) l.terscan = true; });
      if (s >= 1) selesaiScan();
    } else if (!kurangGerak) {
      const k = .12 + .1 * Math.sin(now / 320);
      m.bagian.forEach((g) => { if (g.userData.aktif) g.traverse((o) => { if (o.isMesh) o.material.emissive.copy(m.p.aksen).multiplyScalar(k); }); });
    }
    const w = panggung.clientWidth, h = panggung.clientHeight;
    label.forEach((l) => {
      kb.setFromObject(l.g); kb.getCenter(pos); pos.y = kb.max.y; pos.project(kamera);
      const tampil = l.terscan && l.g.visible && pos.z < 1;
      l.el.classList.toggle('tampil', tampil);
      if (tampil) l.el.style.transform = 'translate(' + ((pos.x + 1) / 2 * w).toFixed(1) + 'px,' + ((1 - pos.y) / 2 * h).toFixed(1) + 'px) translate(-50%, calc(-100% - 12px))';
    });
    renderer.render(scene, kamera);
  }
  raf = requestAnimationFrame(loop);

  function buang() {
    cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); mo.disconnect(); kontrol.dispose();
    scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
    renderer.dispose(); renderer.forceContextLoss();
    if (kini && kini.buang === buang) kini = null;
  }
  kini = { buang };
  if (scanAwal) mulaiScan();
}

window.Bay3D = { pasang };
document.querySelectorAll('[data-bay3d]').forEach(pasang);
