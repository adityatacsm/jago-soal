// Bank soal Matematika kelas 6. Tiap template mengikuti indikator kisi-kisi ATBS #1 / #2.
// Kalimat soal ditulis sendiri. Angka diacak, kunci dihitung oleh kode.
import { P, pg, uraian, rb, rp, jam, durasi, terbilang, fpb, kpk } from './util.js';
import * as G from './gambar.js';

export const T = {};
const def = (id, topik, lvl, cerita, ind, buat) => { T[id] = { id, topik, lvl, cerita, ind, buat }; };

const NAMA = ['Andi', 'Bima', 'Citra', 'Dewi', 'Eka', 'Fajar', 'Gita', 'Hana', 'Indra', 'Joko', 'Lani', 'Made', 'Nadia', 'Putri', 'Raka', 'Sinta', 'Tono', 'Wulan'];
const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'];
const pf = (n, d) => new P(n, d);
const des = (n, d) => rb(n / d); // pecahan → desimal
const SKALA_INGAT = 'Ingat: 1 km = 100.000 cm dan 1 m = 100 cm.';

/* ============ SKALA ============ */
def('skala-sebenarnya', 'skala', 2, true, 'Menentukan jarak sebenarnya dari skala', (r) => {
  const s = r.p([250000, 400000, 500000, 750000, 1000000, 1250000, 1500000, 2000000]);
  const p = r.i(3, 12) * (s === 250000 || s === 750000 ? 2 : 1);
  const km = (s * p) / 1e5, [a, b] = r.ambil(['P', 'Q', 'R', 'S', 'A', 'B'], 2);
  return pg(r, {
    soal: `Pada peta tertulis skala 1 : ${rb(s)}.\nSetelah diukur dengan penggaris, Kota ${a} dan Kota ${b} terpisah ${p} cm di peta itu.\nDi dunia nyata, kedua kota itu terpisah sejauh ....`,
    benar: km, f: (x) => `${rb(x)} km`, bulat: false,
    salah: r.kocok([
      [km / 10, 'teliti', 'Kelebihan membagi nol saat mengubah cm ke km. 1 km = 100.000 cm (lima nol).'],
      [km * 10, 'teliti', 'Kurang satu nol saat mengubah cm ke km. 1 km = 100.000 cm (lima nol).'],
      [s / 1e5 / p, 'konsep', 'Skala dibagi jarak peta. Seharusnya jarak peta DIKALI skala.'],
      [km * 100, 'konsep', 'Memakai 1 km = 1.000 cm. Yang benar 1 km = 1.000 m = 100.000 cm.'],
    ]),
    langkah: ['Jarak sebenarnya = jarak pada peta × skala', `= ${p} × ${rb(s)} = ${rb(p * s)} cm`, `Ubah ke km: ${rb(p * s)} : 100.000 = ${rb(km)} km`], ingat: SKALA_INGAT,
  });
});
def('skala-peta', 'skala', 2, true, 'Menentukan jarak pada peta dari skala', (r) => {
  const s = r.p([200000, 300000, 400000, 500000, 600000, 1000000, 1500000]), p = r.i(2, 12), km = (s * p) / 1e5;
  return pg(r, {
    soal: `Desa Mekar dan Desa Asri terpisah ${rb(km)} km.\nRani menggambar keduanya di peta berskala 1 : ${rb(s)}.\nPada peta Rani, kedua desa itu harus diberi jarak ....`,
    benar: p, f: (x) => `${rb(x)} cm`, bulat: false,
    salah: r.kocok([
      [p * 10, 'teliti', 'Kelebihan satu nol saat mengubah km ke cm atau saat membagi.'],
      [p / 10, 'teliti', 'Kurang satu nol saat mengubah km ke cm. 1 km = 100.000 cm.'],
      [s / 1e5, 'konsep', 'Ini hanya jarak yang diwakili 1 cm (dalam km), belum jarak pada peta.'],
      [km, 'baca', 'Ini angka jarak sebenarnya. Yang ditanya jarak pada PETA.'],
    ]),
    langkah: [`Ubah ke cm: ${rb(km)} km = ${rb(km * 1e5)} cm`, 'Jarak pada peta = jarak sebenarnya : skala', `= ${rb(km * 1e5)} : ${rb(s)} = ${p} cm`], ingat: SKALA_INGAT,
  });
});
def('skala-cari', 'skala', 2, true, 'Menentukan skala peta', (r) => {
  const p = r.p([2, 3, 4, 5, 6, 8]), k = r.p([2, 5, 10, 15, 20, 25, 30]), km = p * k, s = k * 1e5;
  return pg(r, {
    soal: `Dua kota terpisah sejauh ${km} km.\nSeorang pembuat peta menggambarnya dengan jarak hanya ${p} cm.\nPeta itu memakai skala ....`,
    benar: s, f: (x) => `1 : ${rb(x)}`,
    salah: r.kocok([
      [s / 10, 'teliti', 'Kurang satu nol saat mengubah km ke cm.'],
      [s * 10, 'teliti', 'Kelebihan satu nol saat mengubah km ke cm.'],
      [s / 100, 'konsep', 'Km diubah ke meter, bukan ke cm. Kedua satuan harus sama-sama cm.'],
      [km * 1e5, 'konsep', `Lupa menyederhanakan: ${p} : ${rb(km * 1e5)} harus dibagi ${p} supaya menjadi 1 : ....`],
    ]),
    langkah: [`Samakan satuan: ${km} km = ${rb(km * 1e5)} cm`, `Skala = jarak peta : jarak sebenarnya = ${p} : ${rb(km * 1e5)}`, `Bagi keduanya dengan ${p} → 1 : ${rb(s)}`], ingat: SKALA_INGAT,
  });
});
def('skala-denah', 'skala', 1, true, 'Ukuran benda pada denah', (r) => {
  const s = r.p([50, 100, 150, 200]), p = r.i(2, 9), m = (s * p) / 100;
  const b = r.p(['Panjang kamar tidur', 'Lebar ruang tamu', 'Panjang dapur', 'Lebar garasi']);
  return pg(r, {
    soal: `Arsitek membuat denah rumah berskala 1 : ${s}.\n${b} di rumah itu nantinya ${rb(m)} m.\nDi kertas denah, ukuran itu digambar sepanjang ....`,
    benar: p, f: (x) => `${rb(x)} cm`, bulat: false,
    salah: r.kocok([
      [p * 10, 'teliti', 'Salah menempatkan nol. 1 m = 100 cm.'],
      [m, 'baca', 'Ini ukuran sebenarnya. Yang ditanya ukuran pada denah.'],
      [p + 1, 'teliti', 'Hasil baginya meleset satu. Periksa dengan mengalikan kembali.'],
      [p * 2, 'teliti', 'Hasil baginya dua kali terlalu besar. Periksa dengan mengalikan kembali.'],
    ]),
    langkah: [`Ubah ke cm: ${rb(m)} m = ${rb(m * 100)} cm`, `Ukuran pada denah = ${rb(m * 100)} : ${s} = ${p} cm`], ingat: SKALA_INGAT,
  });
});
def('skala-duarute', 'skala', 3, true, 'Jarak sebenarnya perjalanan dua tahap', (r) => {
  const s = r.p([200000, 250000, 400000, 500000]), a = r.i(2, 7), b = r.i(2, 6) + 0.5, n = r.p(NAMA), k = s / 1e5;
  const km = (a + b) * k;
  return pg(r, {
    soal: `${n} membuka peta berskala 1 : ${rb(s)}. Di peta, rumah dan sekolah berjarak ${a} cm, lalu sekolah dan perpustakaan berjarak ${rb(b)} cm.\n${n} berangkat dari rumah, mampir ke sekolah, kemudian lanjut ke perpustakaan.\nJarak sebenarnya yang dilalui ${n} adalah ....`,
    benar: km, f: (x) => `${rb(x)} km`, bulat: false,
    salah: [
      [a * k, 'baca', 'Baru menghitung rumah ke sekolah. Perjalanannya masih lanjut ke perpustakaan.'],
      [a + b, 'konsep', 'Ini jumlah jarak di peta (cm), belum dikali skala.'],
      [km * 10, 'teliti', 'Kelebihan satu nol saat mengubah cm ke km.'],
      [b * k, 'baca', 'Baru menghitung sekolah ke perpustakaan saja.'],
    ],
    langkah: [`Jumlah jarak pada peta = ${a} + ${rb(b)} = ${rb(a + b)} cm`, `Jarak sebenarnya = ${rb(a + b)} × ${rb(s)} = ${rb((a + b) * s)} cm`, `= ${rb(km)} km`], ingat: SKALA_INGAT,
  });
});
def('skala-waktu', 'skala', 3, true, 'Skala dan waktu tempuh', (r) => {
  const v = r.p([40, 50, 60, 80]), t = r.p([2, 3, 4]), s = r.p([500000, 1000000, 2000000].filter((x) => (v * t * 1e5) % x === 0)), p = (v * t * 1e5) / s;
  return pg(r, {
    soal: `Dua kota terpisah ${p} cm di peta berskala 1 : ${rb(s)}.\nPak Hasan menyetir dari kota yang satu ke kota yang lain dengan kecepatan tetap ${v} km/jam.\nPak Hasan akan sampai setelah menyetir selama ....`,
    benar: t, f: (x) => `${rb(x)} jam`, bulat: false,
    salah: [
      [t / 2, 'teliti', 'Hasil bagi jarak dengan kecepatan belum tepat. Periksa jarak sebenarnya lebih dulu.'],
      [t + 1, 'teliti', 'Hasil bagi jarak dengan kecepatan meleset satu jam.'],
      [t + 0.5, 'teliti', 'Hasil bagi jarak dengan kecepatan meleset setengah jam.'],
    ],
    langkah: [`Jarak sebenarnya = ${p} × ${rb(s)} = ${rb(p * s)} cm = ${v * t} km`, `Waktu = jarak : kecepatan = ${v * t} : ${v} = ${t} jam`], ingat: SKALA_INGAT,
  });
});
def('skala-duapeta', 'skala', 3, true, 'Membandingkan dua peta berbeda skala', (r) => {
  const [sa, pa, pb] = r.p([[400000, 6, 8], [300000, 8, 6], [500000, 6, 10], [600000, 5, 10], [250000, 8, 5], [200000, 9, 6]]);
  const cm = sa * pa, sb = cm / pb;
  return pg(r, {
    soal: `Skala peta A adalah 1 : ${rb(sa)}. Jarak dua kota pada peta A adalah ${pa} cm.\nPada peta B, jarak dua kota yang sama digambar ${pb} cm.\nSkala peta B adalah ....`,
    benar: sb, f: (x) => `1 : ${rb(x)}`,
    salah: [
      [(sa * pb) / pa, 'konsep', 'Terbalik. Kalau gambarnya lebih besar, angka skalanya justru lebih kecil.'],
      [cm, 'konsep', `Ini jarak sebenarnya dalam cm, belum dibagi ${pb}.`],
      [sb * 10, 'teliti', 'Kelebihan satu nol.'],
      [sa, 'baca', 'Ini skala peta A.'],
    ],
    langkah: [`Jarak sebenarnya = ${pa} × ${rb(sa)} = ${rb(cm)} cm`, `Skala B = ${pb} : ${rb(cm)}`, `Bagi keduanya dengan ${pb} → 1 : ${rb(sb)}`],
  });
});
def('u-skala-lapangan', 'skala', 3, true, 'Ukuran, luas, dan keliling sebenarnya dari denah', (r) => {
  const s = r.p([200, 400, 500, 800]), p = r.i(7, 12), l = r.i(3, 6), P_ = (p * s) / 100, L_ = (l * s) / 100;
  const b = r.p(['lapangan', 'taman', 'halaman sekolah']);
  return uraian({
    soal: `Rencana ${b} digambar di kertas dengan skala 1 : ${s}.\nGambarnya berupa persegi panjang, panjangnya ${p} cm dan lebarnya ${l} cm.`,
    bagian: [
      { tanya: `a. Berapa panjang ${b} sebenarnya?`, jenis: 'angka', jawab: P_, satuan: 'm' },
      { tanya: `    Berapa lebar ${b} sebenarnya?`, jenis: 'angka', jawab: L_, satuan: 'm' },
      { tanya: `b. Berapa luas ${b} sebenarnya?`, jenis: 'angka', jawab: P_ * L_, satuan: 'm²' },
      { tanya: `c. Berapa keliling ${b} sebenarnya?`, jenis: 'angka', jawab: 2 * (P_ + L_), satuan: 'm' },
    ],
    langkah: [`a. Panjang = ${p} × ${s} = ${rb(p * s)} cm = ${P_} m; lebar = ${l} × ${s} = ${rb(l * s)} cm = ${L_} m`, `b. Luas = ${P_} × ${L_} = ${rb(P_ * L_)} m²`, `c. Keliling = 2 × (${P_} + ${L_}) = ${rb(2 * (P_ + L_))} m`], ingat: 'Hitung ukuran sebenarnya dulu, baru luasnya. Jangan mengalikan luas gambar dengan skala.',
  });
});
def('u-skala-kolam', ['skala', 'pecahan'], 3, true, 'Skala dan pecahan dari luas', (r) => {
  const s = r.p([200, 400]), p = r.p([8, 12]), l = r.p([5, 6, 7]), [n, d] = r.p([[3, 8], [1, 4], [3, 4], [5, 8], [1, 8]]);
  const A = (p * s) / 100, B = (l * s) / 100, K = (A * B * n) / d;
  return uraian({
    soal: `Pak Lurah menggambar rencana taman desa dengan skala 1 : ${s}. Gambar taman itu persegi panjang, panjangnya ${p} cm dan lebarnya ${l} cm.\nNantinya {${n}/${d}} dari luas taman dipakai untuk kolam ikan.`,
    bagian: [
      { tanya: 'a. Berapa panjang taman sebenarnya?', jenis: 'angka', jawab: A, satuan: 'm' },
      { tanya: '    Berapa lebar taman sebenarnya?', jenis: 'angka', jawab: B, satuan: 'm' },
      { tanya: 'b. Berapa luas taman sebenarnya?', jenis: 'angka', jawab: A * B, satuan: 'm²' },
      { tanya: 'c. Berapa luas kolam yang akan dibuat?', jenis: 'angka', jawab: K, satuan: 'm²' },
    ],
    langkah: [`a. Panjang = ${p} × ${s} = ${rb(p * s)} cm = ${A} m; lebar = ${l} × ${s} = ${rb(l * s)} cm = ${B} m`, `b. Luas = ${A} × ${B} = ${rb(A * B)} m²`, `c. Luas kolam = {${n}/${d}} × ${rb(A * B)} = ${rb(K)} m²`],
  });
});

/* ============ PECAHAN ============ */
def('pecahan-senilai', 'pecahan', 1, false, 'Menentukan pecahan senilai', (r) => {
  const [n, d] = r.p([[3, 4], [2, 3], [2, 5], [3, 5], [5, 6], [3, 8], [4, 5], [1, 4]]), k = r.i(3, 6);
  const s = (a, b) => `{${n}/${d}} senilai dengan {${a}/${b}}`;
  const calon = [[n + k, d + k], [n * k, d * (k + 1)], [n * (k - 1), d * k], [n * k + 1, d * k], [n * 2, d * 3]].filter(([a, b]) => a * d !== b * n);
  return pg(r, {
    soal: `Perhatikan pecahan {${n}/${d}}. Pernyataan yang tepat adalah ....`,
    benar: s(n * k, d * k),
    salah: r.kocok(calon).map(([a, b]) => [s(a, b), a - n === b - d ? 'konsep' : 'teliti',
      a - n === b - d ? 'Pembilang dan penyebut DITAMBAH angka yang sama. Pecahan senilai didapat dengan DIKALI angka yang sama.' : `{${a}/${b}} tidak dikali dengan angka yang sama di atas dan di bawah.`]),
    langkah: ['Pecahan senilai: pembilang dan penyebut dikali angka yang sama.', `{${n}/${d}} = {${n} × ${k}/${d} × ${k}} = {${n * k}/${d * k}}`],
  });
});
const DES = [[1, 4], [3, 4], [1, 2], [2, 5], [3, 5], [4, 5], [1, 5]];
def('pecahan-desimal-tambah', 'pecahan', 1, false, 'Menjumlah/mengurang pecahan dan desimal', (r) => {
  let [a, b] = r.ambil(DES, 2);
  const min = r.p([true, false]);
  if (min && a[0] / a[1] < b[0] / b[1]) [a, b] = [b, a];
  const x = Math.round((a[0] * 100) / a[1]), y = Math.round((b[0] * 100) / b[1]), h = min ? x - y : x + y;
  return pg(r, {
    soal: `Hasil dari {${a[0]}/${a[1]}} ${min ? '−' : '+'} ${rb(y / 100)} adalah ....`,
    benar: h / 100, f: rb,
    salah: r.kocok([
      [(min ? x + y : Math.abs(x - y)) / 100, 'baca', `Tandanya ${min ? 'kurang' : 'tambah'}, tetapi kamu menghitung ${min ? 'tambah' : 'kurang'}.`],
      [h / 1000, 'teliti', 'Letak komanya bergeser satu tempat.'],
      [(h + 10) / 100, 'teliti', 'Salah menghitung persepuluhan. Sejajarkan komanya.'],
      [(a[0] + a[1] / 10) + 0, 'konsep', `{${a[0]}/${a[1]}} bukan ${rb(a[0] + a[1] / 10)}. Ubah pecahan ke desimal dengan membagi.`],
    ]), langkahIsi: 0.05, bulat: false,
    langkah: [`{${a[0]}/${a[1]}} = ${rb(x / 100)}`, `${rb(x / 100)} ${min ? '−' : '+'} ${rb(y / 100)} = ${rb(h / 100)}`],
  });
});
def('pecahan-desimal-kali', 'pecahan', 1, false, 'Mengalikan pecahan dan desimal', (r) => {
  const [n, d] = r.p([[3, 4], [2, 5], [3, 5], [4, 5], [1, 4]]), z = r.p(d === 4 ? [0.4, 0.8, 1.2, 1.6] : [0.5, 1.5, 2.5, 3.5]);
  const h = Math.round((z * n * 1000) / d) / 1000;
  return pg(r, {
    soal: `Hasil dari ${rb(z)} × {${n}/${d}} adalah ....`,
    benar: h, f: rb,
    salah: r.kocok([
      [h * 10, 'teliti', 'Letak komanya salah satu tempat. Taksir dulu: hasilnya harus lebih kecil dari angka semula.'],
      [h / 10, 'teliti', 'Letak komanya bergeser terlalu jauh ke kiri.'],
      [z + n / d, 'baca', 'Kamu menjumlahkan, padahal soalnya perkalian.'],
      [(z * d) / n, 'konsep', 'Kamu mengalikan dengan kebalikan pecahan. Itu cara untuk pembagian.'],
    ]), langkahIsi: 0.1, bulat: false,
    langkah: [`{${n}/${d}} = ${des(n, d)}`, `${rb(z)} × ${des(n, d)} = ${rb(h)}`],
  });
});
def('pecahan-urut', 'pecahan', 2, true, 'Mengurutkan pecahan, desimal, dan persen', (r) => {
  const [n, d] = r.p([[3, 5], [3, 4], [1, 2], [4, 5], [2, 5]]), v = (n * 100) / d;
  const [x, y] = r.p([[-5, 5], [5, 10], [-10, -5], [-4, 6]]);
  const nm = r.ambil(NAMA, 3), data = [[nm[0], v, `{${n}/${d}}`], [nm[1], v + x, rb((v + x) / 100)], [nm[2], v + y, `${v + y}%`]];
  const naik = r.p([true, false]), u = [...data].sort((a, b) => (naik ? a[1] - b[1] : b[1] - a[1])), s = (a) => a.map((q) => q[0]).join(', ');
  const [a, b, c] = u;
  return pg(r, {
    soal: `Tiga anak membaca buku yang sama. Bagian yang sudah dibaca: ${data[0][0]} ${data[0][2]}, ${data[1][0]} ${data[1][2]}, dan ${data[2][0]} ${data[2][2]}.\nUrutan mereka dari bagian ${naik ? 'terkecil ke terbesar' : 'terbesar ke terkecil'} adalah ....`,
    benar: s(u),
    salah: [[s([c, b, a]), 'baca', `Urutannya terbalik. Yang diminta dari yang ${naik ? 'terkecil' : 'terbesar'}.`],
      ...r.kocok([[b, a, c], [a, c, b], [b, c, a]]).map((q) => [s(q), 'teliti', 'Ada yang tertukar. Ubah semuanya ke persen dulu, baru bandingkan.'])],
    langkah: ['Ubah semuanya ke persen:', ...data.map((q) => `${q[0]}: ${q[2]} = ${rb(q[1])}%`), `Urutannya: ${s(u)}`],
  });
});
def('pecahan-campur', 'pecahan', 2, false, 'Perkalian dan pembagian berbagai bentuk pecahan', (r) => {
  const a = r.p([pf(5, 2), pf(3, 2), pf(6, 5), pf(9, 4), pf(8, 3), pf(5, 3)]), b = r.p([pf(4, 5), pf(2, 3), pf(3, 4), pf(1, 2)]);
  const cd = r.p([null, 1]);
  const c = r.p((cd ? [pf(2, 5), pf(1, 2), pf(3, 5), pf(1, 4)] : [pf(2, 3), pf(3, 4), pf(2, 5)]).filter((x) => x.v !== b.v));
  const ct = cd ? rb(c.v) : c.toString(), ab = a.kali(b), h = ab.bagi(c);
  return pg(r, {
    soal: `Hasil dari ${a} × ${b} : ${ct} adalah ....`, benar: h,
    salah: [
      [ab.kali(c), 'konsep', `Pembagiannya dihitung sebagai perkalian. Membagi berarti mengalikan dengan kebalikannya, {${c.d}/${c.n}}.`],
      [ab, 'teliti', `Berhenti sebelum membagi dengan ${ct}.`],
      [new P(1).bagi(h), 'konsep', 'Yang dibalik bukan pecahan pembaginya. Hanya pecahan setelah tanda bagi yang dibalik.'],
      [a.bagi(b).bagi(c), 'baca', 'Perkalian pertama dihitung sebagai pembagian.'],
    ],
    langkah: [`Ubah ke pecahan biasa: ${a} = ${a.biasa()}${cd ? ` dan ${ct} = ${c}` : ''}`, `Kerjakan dari kiri: ${a.biasa()} × ${b} = ${ab.biasa()}`, `${ab.biasa()} : ${c} = ${ab.biasa()} × {${c.d}/${c.n}} = ${h}`],
  });
});
const AIR = [['Drum di halaman terisi air', 'bagian drum habis untuk mencuci mobil', 'Sekarang air di drum itu'], ['Tangki motor Kakak terisi bensin', 'bagian tangki habis di jalan', 'Sekarang bensin di tangki itu'], ['Teko besar terisi sirop', 'bagian teko dituang untuk tamu', 'Sekarang sirop di teko itu']];
def('pecahan-sisa', 'pecahan', 2, true, 'Pengurangan pecahan berpenyebut beda', (r) => {
  const [a, b] = r.p([[pf(5, 6), pf(3, 8)], [pf(3, 4), pf(2, 5)], [pf(7, 8), pf(1, 3)], [pf(4, 5), pf(1, 3)], [pf(5, 6), pf(1, 4)], [pf(3, 4), pf(1, 6)], [pf(7, 9), pf(1, 2)], [pf(2, 3), pf(1, 4)]]), [x, y, z] = r.p(AIR);
  const h = a.kurang(b), k = kpk(a.d, b.d), A = (a.n * k) / a.d, B = (b.n * k) / b.d;
  return pg(r, {
    soal: `${x} ${a} bagian. Kemudian ${b} ${y}.\n${z} tersisa ....`, benar: h, f: (q) => `${q} bagian`,
    salah: [
      [pf(Math.abs(a.n - b.n), Math.abs(a.d - b.d) || 1), 'konsep', 'Pembilang dikurang pembilang dan penyebut dikurang penyebut. Penyebut harus disamakan dulu.'],
      [a.tambah(b), 'baca', 'Kamu menjumlahkan. Kata "tersisa" berarti pengurangan.'],
      [pf(Math.abs(a.n - b.n), k), 'konsep', 'Penyebut sudah disamakan, tetapi pembilangnya belum ikut dikalikan.'],
      [pf(A - B + 1, k), 'teliti', 'Penyebutnya sudah benar, tetapi pengurangan pembilangnya meleset.'],
      [pf(A - B + 2, k), 'teliti', 'Penyebutnya sudah benar, tetapi pengurangan pembilangnya meleset.'],
    ],
    langkah: [`Samakan penyebut. KPK dari ${a.d} dan ${b.d} = ${k}`, `${a} = {${A}/${k}} dan ${b} = {${B}/${k}}`, `{${A}/${k}} − {${B}/${k}} = {${A - B}/${k}}${h.d !== k ? ` = ${h}` : ''}`],
  });
});
def('pecahan-kalimat', 'pecahan', 1, true, 'Menentukan operasi hitung dari masalah pecahan', (r) => {
  const [a, b] = r.p([[pf(3, 4), pf(1, 3)], [pf(4, 5), pf(1, 2)], [pf(7, 8), pf(1, 4)], [pf(5, 6), pf(2, 5)]]), tambah = r.p([true, false]);
  const [ben, sat] = r.p([['gula pasir', 'kg'], ['tepung', 'kg'], ['minyak goreng', 'liter'], ['susu', 'liter']]);
  const o = { '+': `${a} + ${b}`, '−': `${a} − ${b}`, x: `${a} × ${b}`, r: tambah ? `${a} : ${b}` : `${b} − ${a}` };
  return pg(r, {
    soal: `Di dapur Ibu ada ${a} ${sat} ${ben}.\n${tambah ? `Ibu membeli lagi ${b} ${sat} ${ben}.` : `Untuk membuat kue, ${b} ${sat} dipakai.`}\nUntuk mengetahui ${tambah ? `seluruh ${ben}` : `sisa ${ben}`} Ibu, hitungan yang benar adalah ....`,
    benar: tambah ? o['+'] : o['−'],
    salah: [[tambah ? o['−'] : o['+'], 'baca', tambah ? '"Membeli lagi" berarti bertambah, bukan berkurang.' : '"Sisa" dan "dipakai" berarti berkurang, bukan bertambah.'],
      [o.x, 'konsep', `Perkalian dipakai untuk mencari "${b} DARI" sesuatu.`],
      [o.r, tambah ? 'konsep' : 'teliti', tambah ? 'Pembagian dipakai untuk membagi rata.' : 'Urutannya terbalik. Yang dikurangi adalah jumlah mula-mula.']],
    langkah: [tambah ? 'Kata kunci "membeli lagi" dan "seluruh" → penjumlahan.' : 'Kata kunci "dipakai" dan "sisa" → pengurangan.', tambah ? o['+'] : `Jumlah mula-mula ditulis lebih dulu: ${o['−']}`],
  });
});
def('pecahan-cerita3', 'pecahan', 2, true, 'Masalah penjumlahan dan pengurangan pecahan', (r) => {
  const a = pf(r.i(5, 9, 2), 2), b = r.p([pf(3, 4), pf(1, 4), pf(5, 4)]), c = r.p([pf(3, 2), pf(7, 4), pf(1, 2), pf(9, 4)]), h = a.kurang(b).tambah(c);
  const [ben, sat] = r.p([['tepung terigu', 'kg'], ['beras', 'kg'], ['minyak goreng', 'liter']]), n = r.p(['Bu Rina', 'Bu Sari', 'Bu Wati']);
  return pg(r, {
    soal: `Persediaan ${ben} di dapur ${n} mula-mula ${a} ${sat}.\nPagi hari ${n} memasak dan menghabiskan ${b} ${sat}. Sorenya ${n} membeli lagi ${c} ${sat}.\nPersediaan ${ben} ${n} sekarang ....`,
    benar: h, f: (q) => `${q} ${sat}`,
    salah: [[a.tambah(c), 'baca', `Lupa mengurangi ${b} ${sat} yang dipakai.`], [a.tambah(b).tambah(c), 'baca', 'Semua dijumlahkan, padahal ada yang dipakai (berkurang).'], [a.kurang(b), 'baca', `Berhenti sebelum menambahkan ${c} ${sat} yang dibeli lagi.`], [h.tambah(pf(1, 4)), 'teliti', 'Hitungan pecahannya meleset {1/4}.']],
    langkah: [`Ubah ke penyebut 4: ${a} = {${(a.n * 4) / a.d}/4}`, `Dipakai: ${a} − ${b} = ${a.kurang(b)}`, `Dibeli lagi: ${a.kurang(b)} + ${c} = ${h}`],
  });
});
def('pecahan-dari', 'pecahan', 2, true, 'Sisa setelah sebagian dipakai', (r) => {
  const [a, b] = r.p([[pf(9, 2), pf(2, 3)], [pf(15, 4), pf(2, 5)], [pf(5, 2), pf(3, 5)], [pf(8, 3), pf(3, 4)], [pf(7, 2), pf(2, 7)], [pf(16, 3), pf(3, 8)]]), pk = a.kali(b), h = a.kurang(pk);
  return pg(r, {
    soal: `Ibu menyimpan ${a} kg tepung di dapur. Untuk membuat kue, Ibu memakai ${b} bagian dari tepung itu.\nTepung yang tidak terpakai adalah ....`,
    benar: h, f: (q) => `${q} kg`,
    salah: [[pk, 'baca', 'Ini tepung yang DIPAKAI. Yang ditanya SISAnya.'], [a.kurang(b), 'konsep', `"${b} bagian" berarti ${b} × ${a}, bukan ${b} kg.`], [h.tambah(pf(1, 2)), 'teliti', 'Hitungan pecahannya meleset {1/2}.']],
    langkah: [`Dipakai = ${b} × ${a.biasa()} = ${pk} kg`, `Sisa = ${a} − ${pk} = ${h} kg`],
  });
});
def('pecahan-botol', 'pecahan', 3, true, 'Pembagian pecahan dalam cerita', (r) => {
  const k = r.p([3, 4, 5]), c = pf(1, k), a = pf(r.i(5, 9, 2), 2), b = pf(r.i(1, 3) * 2 + 1, 2), j = a.tambah(b), h = j.bagi(c).v;
  return pg(r, {
    soal: `Di dalam wadah terdapat ${a} liter jus. Kemudian ditambahkan lagi ${b} liter jus.\nJus tersebut dituang ke botol-botol kecil berkapasitas ${c} liter sampai penuh.\nBanyak botol yang terisi penuh adalah ....`,
    benar: h, f: (q) => `${rb(q)} botol`,
    salah: [[a.bagi(c).v, 'baca', `Lupa menambahkan ${b} liter jus.`], [j.v, 'baca', 'Ini jumlah jus (liter), bukan jumlah botol.'], [h - k, 'teliti', 'Hasil akhirnya kurang satu liter (beberapa botol).'], [h + k, 'teliti', 'Hasil akhirnya kelebihan satu liter (beberapa botol).']],
    langkah: [`Jumlah jus = ${a} + ${b} = ${j} liter`, `Banyak botol = ${j} : ${c} = ${j} × ${k} = ${h} botol`],
  });
});

/* ============ RASIO, PERBANDINGAN, PROPORSI ============ */
const BENDA = ['kelereng', 'stiker', 'buku', 'prangko', 'pensil'];
const rasio = (r, maks = 9) => { for (;;) { const a = r.i(2, maks), b = r.i(2, maks); if (a !== b && fpb(a, b) === 1) return [a, b]; } };
def('rasio-selisih', 'rasio', 2, true, 'Perbandingan bila selisih diketahui', (r) => {
  let [a, b] = rasio(r); while (Math.abs(a - b) < 2) [a, b] = rasio(r);
  const k = r.i(4, 12), [x, y] = r.ambil(NAMA, 2), n = r.p(BENDA), s = Math.abs(a - b) * k;
  return pg(r, {
    soal: `${x} dan ${y} sama-sama mengumpulkan ${n} dengan perbandingan ${a} : ${b}.\nSetelah dihitung, milik mereka berbeda ${s} butir.\n${n[0].toUpperCase() + n.slice(1)} yang dikumpulkan ${x} ada ....`.replaceAll(' butir', n === 'kelereng' ? ' butir' : ' buah'),
    benar: a * k, f: (q) => `${q} ${n === 'kelereng' ? 'butir' : 'buah'}`,
    salah: [[b * k, 'baca', `Ini milik ${y}. Yang ditanya milik ${x}.`], [(a * s) / (a + b), 'konsep', `Dibagi dengan JUMLAH perbandingan (${a + b}). Karena yang diketahui selisih, bagi dengan SELISIH perbandingan (${Math.abs(a - b)}).`], [(a + b) * k, 'baca', 'Ini jumlah milik mereka berdua.'], [a * s, 'konsep', 'Selisih langsung dikalikan. Cari nilai satu bagian dulu.']],
    langkah: [`Selisih perbandingan = ${Math.max(a, b)} − ${Math.min(a, b)} = ${Math.abs(a - b)} bagian`, `1 bagian = ${s} : ${Math.abs(a - b)} = ${k}`, `${n} ${x} = ${a} × ${k} = ${a * k}`], ingat: 'Yang diketahui SELISIH → bagi dengan selisih. Yang diketahui JUMLAH → bagi dengan jumlah.',
  });
});
def('rasio-jumlah', 'rasio', 2, true, 'Perbandingan bila jumlah diketahui', (r) => {
  const [a, b] = rasio(r), k = r.i(5, 20) * 1000, [x, y] = r.ambil(NAMA, 2), j = (a + b) * k;
  return pg(r, {
    soal: `${x} dan ${y} menabung bersama. Uang ${x} banding uang ${y} adalah ${a} : ${b}.\nJika digabung, tabungan keduanya menjadi ${rp(j)}.\nTabungan milik ${x} sebesar ....`,
    benar: a * k, f: rp,
    salah: [[b * k, 'baca', `Ini tabungan ${y}. Yang ditanya tabungan ${x}.`], [a * k + 10000, 'teliti', 'Perkalian atau pembagiannya meleset. Periksa: jumlah tabungan keduanya harus sama dengan yang di soal.'], [k, 'konsep', 'Ini baru nilai 1 bagian. Kalikan lagi dengan angka perbandingannya.'], [j / 2, 'konsep', 'Uang dibagi dua sama rata, padahal perbandingannya tidak sama.']],
    langkah: [`Jumlah perbandingan = ${a} + ${b} = ${a + b} bagian`, `1 bagian = ${rp(j)} : ${a + b} = ${rp(k)}`, `Tabungan ${x} = ${a} × ${rp(k)} = ${rp(a * k)}`], ingat: 'Yang diketahui JUMLAH → bagi dengan jumlah perbandingan.',
  });
});
def('rasio-bagian', 'rasio', 2, true, 'Jumlah seluruhnya dari satu bagian yang diketahui', (r) => {
  const [a, b] = rasio(r), k = r.i(4, 12), [m, w] = r.ambil(['merah', 'biru', 'hijau', 'kuning'], 2);
  return pg(r, {
    soal: `Di dalam stoples ada kelereng ${m} dan ${w}. Perbandingan ${m} dengan ${w} adalah ${a} : ${b}.\nSetelah dihitung, kelereng ${w} ada ${b * k} butir.\nIsi stoples itu semuanya ....`,
    benar: (a + b) * k, f: (q) => `${q} butir`,
    salah: [[a * k, 'baca', `Ini hanya kelereng ${m}. Yang ditanya SELURUH kelereng.`], [(a + b) * (k + 1), 'teliti', 'Nilai satu bagiannya kelebihan 1.'], [b * k * 2, 'konsep', 'Jumlah kedua warna dianggap sama. Perhatikan rasionya.'], [(a + b) * (k - 1), 'teliti', 'Nilai satu bagiannya kurang 1.']],
    langkah: [`${b} bagian = ${b * k} butir → 1 bagian = ${b * k} : ${b} = ${k} butir`, `Seluruhnya = ${a} + ${b} = ${a + b} bagian = ${a + b} × ${k} = ${(a + b) * k} butir`],
  });
});
def('rasio-gambar', 'rasio', 1, false, 'Menentukan rasio dari gambar', (r) => {
  const [a, b, g] = r.p([[3, 2, 3], [2, 3, 4], [4, 3, 2], [3, 4, 3], [5, 3, 2], [2, 5, 2], [5, 4, 2], [3, 2, 4], [1, 3, 4]]), x = a * g, y = b * g;
  return pg(r, {
    soal: 'Hitunglah apel dan jeruk pada gambar!\nPerbandingan apel dengan jeruk, setelah disederhanakan, adalah ....', gambar: G.benda('Apel', x, 'Jeruk', y), alt: `${x} apel dan ${y} jeruk`,
    benar: `${a} : ${b}`,
    salah: [[`${b} : ${a}`, 'baca', 'Urutannya terbalik. Yang diminta apel dulu, baru jeruk.'], [`${x} : ${y}`, 'konsep', 'Nilainya benar, tetapi belum disederhanakan.'], [`${y} : ${x}`, 'baca', 'Terbalik dan belum disederhanakan.']],
    langkah: [`Hitung gambarnya: ${x} apel dan ${y} jeruk → ${x} : ${y}`, `Bagi keduanya dengan FPB-nya (${g}) → ${a} : ${b}`],
  });
});
def('rasio-tiga', 'rasio', 3, true, 'Perbandingan tiga besaran', (r) => {
  const [a, b, c] = r.p([[2, 3, 5], [3, 4, 5], [1, 2, 3], [2, 5, 3], [4, 3, 5]]), k = r.i(4, 9);
  return pg(r, {
    soal: `Dito menyimpan ${(a + b + c) * k} butir kelereng berwarna merah, biru, dan hijau di sebuah kotak. Perbandingannya berurutan ${a} : ${b} : ${c}.\nDito lalu mengambil 6 butir yang hijau dari kotak.\nKelereng hijau di dalam kotak sekarang ....`,
    benar: c * k - 6, f: (q) => `${q} butir`,
    salah: [[c * k, 'baca', 'Lupa mengurangi 6 kelereng hijau yang diambil.'], [b * k - 6, 'baca', 'Ini perhitungan kelereng biru, bukan hijau.'], [c * k + 6, 'baca', '"Diambil dari kotak" berarti berkurang.'], [a * k, 'baca', 'Ini banyak kelereng merah.']],
    langkah: [`Jumlah perbandingan = ${a} + ${b} + ${c} = ${a + b + c}`, `1 bagian = ${(a + b + c) * k} : ${a + b + c} = ${k}`, `Hijau = ${c} × ${k} = ${c * k}, lalu diambil 6 → ${c * k - 6} butir`],
  });
});
def('proporsi-harga', 'rasio', 1, true, 'Proporsi harga barang', (r) => {
  const [n, m] = r.p([[4, 7], [3, 8], [5, 9], [6, 10], [3, 5], [4, 9]]), h = r.i(4, 18) * (r.p([500, 1000])), b = r.p(['buku tulis', 'pulpen', 'penggaris', 'penghapus']);
  return pg(r, {
    soal: `Dina membeli ${n} ${b} dan membayar ${rp(n * h)}.\nDi toko yang sama, Dito ingin membeli ${m} ${b} seperti milik Dina.\nDito harus membayar ....`, benar: m * h, f: rp,
    salah: [[(m - 1) * h, 'teliti', `Ini harga ${m - 1} ${b}, kurang satu.`], [n * h + m * 1000, 'konsep', 'Harga tidak bisa langsung ditambah. Cari harga 1 barang dulu.'], [(m + 1) * h, 'teliti', `Ini harga ${m + 1} ${b}, kelebihan satu.`]],
    langkah: [`Harga 1 ${b} = ${rp(n * h)} : ${n} = ${rp(h)}`, `Harga ${m} ${b} = ${m} × ${rp(h)} = ${rp(m * h)}`], ingat: 'Cari nilai 1 barang dulu, baru kalikan.',
  });
});
def('proporsi-mesin', 'rasio', 2, true, 'Proporsi mesin dan bahan bakar', (r) => {
  const [a, b] = r.p([[6, 15], [4, 10], [5, 12], [8, 20], [6, 9]]), k = r.i(8, 15), mesin = r.p([true, false]);
  return pg(r, mesin ? {
    soal: `Mesin fotokopi menghasilkan ${a * k * 5} lembar setelah menyala ${a} menit. Kecepatannya selalu sama.\nSetelah menyala ${b} menit, mesin itu menghasilkan ....`, benar: b * k * 5, f: (q) => `${rb(q)} lembar`,
    salah: [[a * k * 5 * b, 'konsep', 'Jumlah lembar langsung dikali menit. Cari dulu hasil 1 menit.'], [(b - 1) * k * 5, 'teliti', `Ini hasil ${b - 1} menit.`], [a * k * 5 + b, 'konsep', 'Menit tidak bisa ditambahkan ke jumlah lembar.'], [a * k * 10, 'teliti', 'Hanya dikali dua. Periksa berapa kali lipat waktunya.']],
    langkah: [`1 menit = ${a * k * 5} : ${a} = ${k * 5} lembar`, `${b} menit = ${b} × ${k * 5} = ${rb(b * k * 5)} lembar`],
  } : {
    soal: `Dengan ${a} liter bensin, mobil Paman dapat berjalan ${a * k} km.\nPaman akan pergi sejauh ${b * k} km. Bensin yang diperlukan Paman ....`, benar: b, f: (q) => `${rb(q)} liter`,
    salah: [[k, 'konsep', 'Ini jarak untuk 1 liter (km), bukan banyak bensin.'], [b + a, 'konsep', 'Bensin perjalanan pertama ikut dijumlahkan.'], [b - 1, 'teliti', 'Hasil baginya kurang 1.'], [b + 1, 'teliti', 'Hasil baginya kelebihan 1.']],
    langkah: [`1 liter = ${a * k} : ${a} = ${k} km`, `Bensin = ${b * k} : ${k} = ${b} liter`],
  });
});
def('u-resep', 'rasio', 3, true, 'Proporsi bahan resep', (r) => {
  const n = r.p([4, 6, 8]), m = n * 2.5, t = r.p([50, 75, 100]), s = r.p([25, 50]), q = n * r.p([1.5, 1.25 * (n === 6 ? 0 : 1)].filter(Boolean)), kue = r.p(['bolu', 'puding', 'kue lapis']);
  return uraian({
    soal: `Untuk menyajikan ${kue} bagi ${n} porsi, Bu Tuti menyiapkan tepung ${n * t} g dan susu ${n * s} ml.`,
    bagian: [
      { tanya: `a. Berapa tepung yang dibutuhkan untuk ${m} porsi?`, jenis: 'angka', jawab: m * t, satuan: 'g' },
      { tanya: `    Berapa susu yang dibutuhkan untuk ${m} porsi?`, jenis: 'angka', jawab: m * s, satuan: 'ml' },
      { tanya: `b. Jika tepung yang tersedia hanya ${q * t} g, berapa porsi paling banyak yang dapat dibuat?`, jenis: 'angka', jawab: q, satuan: 'porsi' },
    ],
    langkah: [`1 porsi: tepung ${n * t} : ${n} = ${t} g; susu ${n * s} : ${n} = ${s} ml`, `a. Tepung = ${m} × ${t} = ${rb(m * t)} g; susu = ${m} × ${s} = ${rb(m * s)} ml`, `b. ${q * t} : ${t} = ${q} porsi`],
  });
});
def('u-rasio-selisih', 'rasio', 3, true, 'Perbandingan bila selisih diketahui (uraian)', (r) => {
  let [a, b] = rasio(r); while (Math.abs(a - b) < 2) [a, b] = rasio(r);
  const k = r.i(5, 12), [x, y] = r.ambil(NAMA, 2), s = Math.abs(a - b);
  return uraian({
    soal: `${x} dan ${y} mengumpulkan kelereng dengan perbandingan ${a} : ${b}.\nMilik mereka berbeda ${s * k} butir.`,
    bagian: [{ tanya: `a. Berapa kelereng ${x}?`, jenis: 'angka', jawab: a * k, satuan: 'butir' }, { tanya: `    Berapa kelereng ${y}?`, jenis: 'angka', jawab: b * k, satuan: 'butir' }, { tanya: 'b. Berapa jumlah kelereng mereka berdua?', jenis: 'angka', jawab: (a + b) * k, satuan: 'butir' }],
    langkah: [`Selisih perbandingan = ${s} bagian = ${s * k} butir → 1 bagian = ${k} butir`, `a. ${x} = ${a} × ${k} = ${a * k} butir; ${y} = ${b} × ${k} = ${b * k} butir`, `b. Jumlah = ${a * k} + ${b * k} = ${(a + b) * k} butir`],
  });
});

/* ============ KPK & FPB ============ */
const PASANG = [[4, 6], [3, 4], [6, 8], [4, 10], [6, 9], [3, 5], [2, 7], [5, 6], [8, 12]];
def('kpk-tanggal', 'kpkfpb', 2, true, 'KPK: kegiatan bersamaan kembali', (r) => {
  const [a, b] = r.p(PASANG.filter(([x, y]) => kpk(x, y) <= 24)), k = kpk(a, b), t = r.i(1, 30 - k), bl = r.p(['November', 'April', 'Juni', 'September']), n = r.p(NAMA);
  const [x, y] = r.p([['renang', 'musik'], ['menari', 'melukis'], ['bulu tangkis', 'bahasa Inggris']]);
  return pg(r, {
    soal: `Jadwal les ${n}: ${x} tiap ${a} hari dan ${y} tiap ${b} hari.\nPada ${t} ${bl}, ${n} harus datang ke dua les itu sekaligus.\nHal yang sama akan terjadi lagi paling cepat pada ....`, benar: t + k, f: (q) => `${q} ${bl}`, maks: 30, langkahIsi: 1,
    salah: [[t + a + b, 'konsep', `Hari les dijumlahkan (${a} + ${b}). Untuk kegiatan yang bertemu kembali, pakai KPK.`], [k, 'baca', `Ini KPK-nya (${k} hari). Tambahkan ke tanggal ${t}.`], [t + b, 'konsep', `Hanya menambah ${b} hari. Pada hari itu les ${x} belum tentu ada.`], [t + k - 1, 'teliti', 'Menghitung maju kurang satu hari.']],
    langkah: [`Bertemu kembali → KPK dari ${a} dan ${b} = ${k} hari`, `${t} + ${k} = ${t + k} → tanggal ${t + k} ${bl}`], ingat: 'Bertemu/bersamaan lagi → KPK. Dibagi rata sebanyak-banyaknya → FPB.',
  });
});
def('kpk-lampu', 'kpkfpb', 1, true, 'KPK: lampu menyala bersamaan', (r) => {
  const [a, b] = r.p([[12, 18], [8, 12], [10, 15], [6, 8], [9, 12], [15, 20], [12, 20]]), k = kpk(a, b);
  return pg(r, {
    soal: `Dua lampu taman berkedip dengan jeda berbeda: lampu A tiap ${a} detik dan lampu B tiap ${b} detik.\nTepat pukul 19.00 keduanya berkedip bersama.\nKedipan bersama berikutnya terjadi setelah ....`, benar: k, f: (q) => `${q} detik`,
    salah: r.kocok([[fpb(a, b), 'konsep', 'Ini FPB. Untuk kejadian yang bertemu kembali, pakai KPK.'], [a * b, 'konsep', `${a} × ${b} memang kelipatan keduanya, tetapi bukan yang terkecil.`], [a + b, 'konsep', 'Waktunya dijumlahkan. Seharusnya cari KPK.'], [k * 2, 'teliti', 'Ini pertemuan kedua, bukan yang terdekat.']]),
    langkah: [`Kelipatan ${a}: ${[1, 2, 3, 4, 5].map((i) => a * i).join(', ')}, ...`, `Kelipatan ${b}: ${[1, 2, 3, 4].map((i) => b * i).join(', ')}, ...`, `KPK = ${k} detik`], ingat: 'Bertemu/bersamaan lagi → KPK.',
  });
});
def('kpk-bus', 'kpkfpb', 3, true, 'KPK tiga bilangan dan waktu', (r) => {
  const [a, b, c] = r.p([[20, 30, 40], [15, 20, 30], [10, 15, 20], [12, 15, 20], [15, 30, 45]]), k = kpk(kpk(a, b), c), m = r.i(6, 9) * 60;
  return pg(r, {
    soal: `Pukul ${jam(m)}, tiga bus wisata meninggalkan terminal pada saat yang sama.\nSatu putaran bus A memakan waktu ${a} menit, bus B ${b} menit, dan bus C ${c} menit. Semuanya terus berputar tanpa berhenti.\nKetiganya pertama kali berkumpul lagi di terminal pada pukul ....`, benar: m + k, f: jam, langkahIsi: 15,
    salah: [[m + a + b + c, 'konsep', 'Ketiga waktu dijumlahkan. Seharusnya cari KPK.'], [m + 2 * k, 'baca', 'Ini pertemuan kedua. Yang ditanya pertama.'], [m + kpk(a, b), 'baca', 'Baru KPK bus A dan B. Bus C belum ikut dihitung.'], [m + k + 30, 'teliti', 'Penjumlahan waktunya meleset 30 menit.']],
    langkah: [`KPK dari ${a}, ${b}, dan ${c} = ${k} menit = ${durasi(k)}`, `${jam(m)} + ${durasi(k)} = ${jam(m + k)}`],
  });
});
const KOPRIMA = [[5, 4], [3, 4], [2, 3], [5, 3], [3, 7], [4, 7], [5, 6], [2, 5]];
def('fpb-anak', 'kpkfpb', 1, true, 'FPB: dibagi rata sebanyak-banyaknya', (r) => {
  const g = r.p([6, 8, 9, 12, 15, 18]), [a, b] = r.p(KOPRIMA), [x, y] = r.p([['buku tulis', 'pensil'], ['roti', 'susu kotak'], ['permen', 'cokelat']]);
  return pg(r, {
    soal: `Bu Lia punya ${a * g} ${x} dan ${b * g} ${y} untuk hadiah.\nSemua hadiah harus habis, dan isi hadiah tiap anak harus sama persis.\nHadiah itu bisa diberikan kepada paling banyak ....`, benar: g, f: (q) => `${q} anak`,
    salah: [[g % 2 ? g / 3 : g / 2, 'konsep', 'Angka ini memang membagi habis keduanya, tetapi bukan yang TERBANYAK.'], [g * 2, 'teliti', `Tidak membagi habis keduanya. Coba bagi ${a * g} dan ${b * g} dengan angka itu.`], [a + b, 'baca', 'Ini jumlah barang yang diterima setiap anak, bukan banyak anak.'], [g + 2, 'teliti', 'Angka ini tidak membagi habis keduanya.']],
    langkah: [`Dibagi rata sebanyak-banyaknya → FPB dari ${a * g} dan ${b * g}`, `${a * g} = ${g} × ${a} dan ${b * g} = ${g} × ${b}`, `FPB = ${g} anak`], ingat: 'Dibagi rata sebanyak-banyaknya → FPB.',
  });
});
def('fpb-paket', 'kpkfpb', 2, true, 'FPB: isi setiap kelompok', (r) => {
  const g = r.p([6, 8, 12, 15]), [a, b] = r.p(KOPRIMA), [x, y] = r.p([['kue cokelat', 'kue keju'], ['botol air', 'kotak susu'], ['apel', 'jeruk']]);
  const s = (n, p, q) => `paling banyak ${n} paket, tiap paket berisi ${p} ${x} dan ${q} ${y}`, h = g % 2 ? 3 : 2;
  return pg(r, {
    soal: `Panitia mempunyai ${a * g} ${x} dan ${b * g} ${y}.\nSemuanya akan dimasukkan ke paket dengan isi yang sama, setiap paket memuat kedua jenis, dan tidak ada yang tersisa.\nPernyataan yang tepat adalah ....`,
    benar: s(g, a, b),
    salah: [[s(g, b, a), 'teliti', `Isinya tertukar. ${a * g} : ${g} = ${a} ${x}.`], [s(g / h, a * h, b * h), 'konsep', 'Hitungannya cocok, tetapi masih bisa dibuat paket lebih banyak. Cari FPB-nya.'], [s(g * 2, a, b), 'teliti', 'Jika dikalikan kembali, jumlahnya melebihi yang ada.']],
    langkah: [`FPB dari ${a * g} dan ${b * g} = ${g} → paling banyak ${g} paket`, `Isi: ${a * g} : ${g} = ${a} ${x} dan ${b * g} : ${g} = ${b} ${y}`],
  });
});

/* ============ OPERASI HITUNG ============ */
def('hitung-campur', ['hitung', 'teliti'], 1, false, 'Urutan operasi hitung campuran', (r) => {
  const b = r.i(12, 48), c = r.i(3, 9), a = r.i(10, 40) * 10;
  return pg(r, {
    soal: `Hasil dari ${a} + ${b} × ${c} adalah ....`, benar: a + b * c, f: rb,
    salah: [[(a + b) * c, 'konsep', 'Penjumlahan dikerjakan dulu. Perkalian harus didahulukan.'], [a + b * c + 10, 'teliti', 'Hasilnya kelebihan 10. Periksa angka simpanan perkalianmu.'], [a + b * c - 20, 'teliti', 'Hasilnya kurang 20. Periksa perkalian puluhannya.']],
    langkah: [`Kerjakan perkalian dulu: ${b} × ${c} = ${b * c}`, `${a} + ${b * c} = ${rb(a + b * c)}`], ingat: 'Kurung → kali/bagi → tambah/kurang.',
  });
});
def('hitung-kurung', ['hitung', 'teliti'], 2, false, 'Operasi hitung campuran dengan kurung', (r) => {
  const d = r.p([2, 3, 4]), c = r.i(3, 7), b = d * r.i(3, 8), x = r.i(4, 9), a = r.i(20, 90), h = a + (b * c) / d;
  return pg(r, {
    soal: `Hasil dari ${a} + ${b} × (${x + c} − ${x}) : ${d} adalah ....`, benar: h, f: rb,
    salah: [[((a + b) * c) / d, 'konsep', 'Penjumlahan dikerjakan sebelum perkalian.'], [a + b * c, 'teliti', `Lupa membagi dengan ${d}.`], [(a + b * c) / d, 'konsep', `Yang dibagi ${d} hanya hasil perkaliannya, bukan semuanya.`], [h + 10, 'teliti', 'Penjumlahan akhirnya kelebihan 10.']],
    langkah: [`Kurung dulu: ${x + c} − ${x} = ${c}`, `Dari kiri: ${b} × ${c} = ${b * c}, lalu ${b * c} : ${d} = ${(b * c) / d}`, `${a} + ${(b * c) / d} = ${h}`], ingat: 'Kurung → kali/bagi (dari kiri) → tambah/kurang.',
  });
});
def('hitung-dus', 'hitung', 1, true, 'Soal cerita dua operasi', (r) => {
  const a = r.i(6, 15), b = r.p([12, 24, 36, 48]), c = r.i(25, 65), [x, y] = r.p([['dus air mineral', 'botol'], ['kotak pensil', 'pensil'], ['pak buku', 'buku']]);
  return pg(r, {
    soal: `Untuk kerja bakti, Pak Andi menyiapkan ${a} ${x}. Isi tiap ${x.split(' ')[0]} ${b} ${y}.\nWarga sudah mengambil ${c} ${y}.\nPersediaan Pak Andi tinggal ....`, benar: a * b - c, f: (q) => `${rb(q)} ${y}`,
    salah: r.kocok([[a * b, 'baca', `Berhenti sebelum mengurangi ${c} yang dibagikan.`], [a * b + c, 'baca', '"Dibagikan" berarti berkurang, bukan bertambah.'], [a * b - c - 10, 'teliti', 'Pengurangan puluhannya meleset.'], [a * b - c + 10, 'teliti', 'Pengurangan puluhannya meleset. Periksa pinjamannya.']]),
    langkah: [`${a} × ${b} = ${a * b}`, `${a * b} − ${c} = ${a * b - c} ${y}`],
  });
});
def('hitung-kue', 'hitung', 2, true, 'Soal cerita operasi campuran', (r) => {
  const n = r.p([4, 5, 6, 7, 8]), b = r.p([12, 20, 24]), a = r.i(4, 9), t = a * b, m = r.i(1, 4), h = Math.floor(t / n) - m, c = t - n * h;
  return pg(r, {
    soal: `Ada ${a} kotak kue di meja Bu Ani, masing-masing berisi ${b} kue.\nBu Ani memberikan ${c} kue kepada tetangga. Kue yang tersisa dibagi sama banyak untuk ${n} anak.\nSetiap anak memperoleh ....`, benar: h, f: (q) => `${q} kue`,
    salah: [[n * h, 'baca', `Ini sisa kue seluruhnya, belum dibagi ${n} anak.`], [h + 1, 'teliti', 'Pembagiannya kelebihan 1. Periksa dengan mengalikan kembali.'], [t / n, 'baca', 'Lupa mengurangi kue untuk tetangga.'], [h - 1, 'teliti', 'Pembagiannya kurang 1.']],
    langkah: [`Seluruh kue = ${a} × ${b} = ${t}`, `Sisa = ${t} − ${c} = ${n * h}`, `Tiap anak = ${n * h} : ${n} = ${h} kue`],
  });
});
def('hitung-balikan', 'hitung', 1, false, 'Menentukan nilai yang belum diketahui', (r) => {
  const a = r.p([12, 15, 18, 24, 25, 32, 45]), n = r.p([120, 180, 206, 240, 305, 350, 360]);
  return pg(r, {
    soal: `Perhatikan kalimat matematika berikut: n × ${a} = ${rb(a * n)}.\nNilai n yang tepat adalah ....`, benar: n, f: rb,
    salah: r.kocok([[n / 10, 'teliti', 'Kurang satu angka nol pada hasil bagi.'], [n * 10, 'teliti', 'Kelebihan satu angka nol pada hasil bagi.'], [n + 10, 'teliti', 'Pembagiannya meleset 10. Kalikan kembali untuk memeriksa.'], [a * n - a, 'konsep', 'Kebalikan dari perkalian adalah pembagian, bukan pengurangan.']]),
    langkah: ['Kebalikan perkalian adalah pembagian.', `n = ${rb(a * n)} : ${a} = ${n}`, `Periksa: ${n} × ${a} = ${rb(a * n)}`],
  });
});
def('kurang-gudang', ['hitung', 'teliti'], 1, true, 'Pengurangan sampai enam digit', (r) => {
  const a = r.i(40000, 95000) * 10, b = r.i(10000, 38000) * 10, h = a - b;
  return pg(r, {
    soal: `Persediaan beras di gudang ${rb(a)} kg.\nHari ini truk mengangkut ${rb(b)} kg beras keluar dari gudang.\nPersediaan beras di gudang sekarang ....`, benar: h, f: (q) => `${rb(q)} kg`,
    salah: r.kocok([[h + 1000, 'teliti', 'Salah saat meminjam di tempat ribuan.'], [h - 100, 'teliti', 'Salah saat meminjam di tempat ratusan.'], [a + b, 'baca', '"Disalurkan" berarti berkurang, tetapi kamu menjumlahkan.'], [h + 10000, 'teliti', 'Lupa mengurangi angka yang sudah dipinjam di puluh ribuan.']]),
    langkah: ['Susun ke bawah, sejajarkan nilai tempatnya.', `${rb(a)} − ${rb(b)} = ${rb(h)} kg`, `Periksa: ${rb(h)} + ${rb(b)} = ${rb(a)}`],
  });
});
def('kurang-donasi', ['hitung', 'teliti'], 1, true, 'Pengurangan: mencari kekurangan', (r) => {
  const a = r.i(10, 18) * 50000, b = r.i(6000, (a / 50) - 2000) * 50, h = a - b;
  return pg(r, {
    soal: `Kelas VI ingin mengumpulkan ${rp(a)} untuk korban banjir.\nUang yang sudah masuk ke kotak donasi ${rp(b)}.\nAgar targetnya tercapai, mereka masih perlu mengumpulkan ....`, benar: h, f: rp,
    salah: r.kocok([[h + 10000, 'teliti', 'Salah saat meminjam di puluh ribuan.'], [h + 100000, 'teliti', 'Lupa mengurangi angka yang dipinjam di ratus ribuan.'], [h + 1000, 'teliti', 'Salah saat meminjam di ribuan.'], [a + b, 'baca', 'Yang ditanya kekurangannya, jadi dikurangkan.']]),
    langkah: [`Kekurangan = ${rp(a)} − ${rp(b)}`, `= ${rp(h)}`, `Periksa: ${rb(b)} + ${rb(h)} = ${rb(a)}`],
  });
});
def('kali-cetak', ['hitung', 'teliti'], 1, true, 'Perkalian multi digit', (r) => {
  const [a, b, s1, s2] = r.p([[r.i(125, 495, 5), r.i(12, 19) * 10, 'jam', 'Mesin cetak menghasilkan % brosur per jam.\nBulan ini mesin itu menyala selama # jam.\nBrosur yang dihasilkan bulan ini ....'], [r.i(112, 288), r.i(23, 48), 'dus', 'Satu dus berisi % lembar kertas.\nSebuah toko menerima kiriman sebanyak # dus.\nBanyak kertas yang diterima toko tersebut adalah ....']]), h = a * b;
  return pg(r, {
    soal: s2.replace('%', a).replace('#', b), benar: h, f: (q) => `${rb(q)} lembar`,
    salah: r.kocok([[h / 10, 'teliti', 'Kurang satu angka nol / nilai tempat.'], [h + 1000, 'teliti', 'Penjumlahan hasil perkalian bersusunnya kelebihan 1.000.'], [h - 100, 'teliti', 'Lupa menambahkan angka simpanan.'], [h * 10, 'teliti', 'Kelebihan satu angka nol.'], [h + 10000, 'teliti', 'Penjumlahan hasil perkalian bersusunnya kelebihan 10.000.']]),
    langkah: [`${a} × ${b}`, b % 10 ? `= ${a} × ${b - (b % 10)} + ${a} × ${b % 10} = ${rb(a * (b - (b % 10)))} + ${rb(a * (b % 10))}` : `= ${a} × ${b / 10} × 10 = ${rb((a * b) / 10)} × 10`, `= ${rb(h)} lembar`],
  });
});
def('bagi-peti', ['hitung', 'teliti'], 1, true, 'Pembagian dengan pembagi tiga digit', (r) => {
  const a = r.p([120, 150, 180, 240, 250, 320]), h = r.p([40, 50, 60, 80, 105, 120, 200, 300, 204]);
  return pg(r, {
    soal: `Peternak mengumpulkan ${rb(a * h)} butir telur, lalu menatanya ke peti.\nSatu peti diisi penuh dengan ${a} butir.\nPeternak itu memerlukan peti sebanyak ....`, benar: h, f: (q) => `${rb(q)} peti`,
    salah: r.kocok([[h / 10, 'teliti', 'Kurang satu angka nol pada hasil bagi.'], [h * 10, 'teliti', 'Kelebihan satu angka nol pada hasil bagi.'], [h + 10, 'teliti', 'Hasil baginya kelebihan 10. Periksa dengan perkalian.'], [h - 10, 'teliti', 'Hasil baginya kurang 10. Periksa dengan perkalian.']]),
    langkah: [`Sederhanakan: ${rb(a * h)} : ${a} = ${rb((a * h) / 10)} : ${a / 10}`, `= ${h} peti`, `Periksa: ${h} × ${a} = ${rb(a * h)}`],
  });
});
def('bagi-dana', ['hitung', 'teliti'], 1, true, 'Pembagian uang secara merata', (r) => {
  const a = r.p([125, 145, 160, 175, 225, 240]), h = r.p([400, 450, 500, 600, 750, 800, 350].filter((x) => x * a <= 1e5) );
  return pg(r, {
    soal: `Sekolah menerima ${rp(a * h)} untuk ${a} siswa.\nSetiap siswa mendapat uang yang sama besar, yaitu ....`, benar: h, f: rp,
    salah: [[h / 10, 'teliti', 'Kurang satu angka nol pada hasil bagi.'], [h * 10, 'teliti', 'Kelebihan satu angka nol pada hasil bagi.'], [h + 50, 'teliti', 'Hasil baginya kelebihan 50. Periksa dengan perkalian.']],
    langkah: [`${rp(a * h)} : ${a} = ${rp(h)}`, `Periksa: ${a} × ${h} = ${rb(a * h)}`],
  });
});
def('u-penduduk', ['hitung', 'teliti'], 2, true, 'Penjumlahan dan pengurangan enam digit', (r) => {
  const a = r.i(4500, 9200) * 100, b = r.i(300, 900) * 50, c = r.i(200, 700) * 50;
  return uraian({
    soal: `Pada awal tahun, Kota Harapan dihuni ${rb(a)} jiwa.\nSelama tahun itu ${rb(b)} jiwa pindah keluar, sedangkan pendatang baru ada ${rb(c)} jiwa.`,
    bagian: [{ tanya: 'a. Berapa jumlah penduduk setelah dikurangi yang pindah keluar?', jenis: 'angka', jawab: a - b, satuan: 'jiwa' }, { tanya: 'b. Berapa jumlah penduduk pada akhir tahun?', jenis: 'angka', jawab: a - b + c, satuan: 'jiwa' }],
    langkah: [`a. ${rb(a)} − ${rb(b)} = ${rb(a - b)} jiwa`, `b. ${rb(a - b)} + ${rb(c)} = ${rb(a - b + c)} jiwa`],
  });
});
def('u-produksi', ['hitung', 'teliti'], 2, true, 'Perkalian bertahap', (r) => {
  const a = r.i(18, 45) * 50, h = r.i(12, 29), k = r.p([4, 6, 8, 12]);
  return uraian({
    soal: `Mesin di pabrik biskuit menghasilkan ${rb(a)} kemasan per hari.\nIsi satu kemasan ${k} bungkus kecil.`,
    bagian: [{ tanya: `a. Berapa kemasan yang diproduksi selama ${h} hari?`, jenis: 'angka', jawab: a * h, satuan: 'kemasan' }, { tanya: `b. Berapa bungkus kecil yang dihasilkan selama ${h} hari tersebut?`, jenis: 'angka', jawab: a * h * k, satuan: 'bungkus' }],
    langkah: [`a. ${rb(a)} × ${h} = ${rb(a * h)} kemasan`, `b. ${rb(a * h)} × ${k} = ${rb(a * h * k)} bungkus`],
  });
});
def('u-brosur', ['hitung', 'teliti'], 2, true, 'Pembagian bertahap', (r) => {
  const s = r.p([120, 150, 180, 240]), k = r.p([10, 12, 15, 20]), h = r.i(15, 30);
  return uraian({
    soal: `Dinas kesehatan mencetak ${rb(s * k * h)} brosur untuk ${s} sekolah. Setiap sekolah mendapat jumlah yang sama.\nDi tiap sekolah, brosur dibagi sama banyak untuk ${k} kelas.`,
    bagian: [{ tanya: 'a. Berapa lembar brosur yang diterima setiap sekolah?', jenis: 'angka', jawab: k * h, satuan: 'lembar' }, { tanya: 'b. Berapa lembar brosur yang diterima setiap kelas?', jenis: 'angka', jawab: h, satuan: 'lembar' }],
    langkah: [`a. ${rb(s * k * h)} : ${s} = ${k * h} lembar`, `b. ${k * h} : ${k} = ${h} lembar`],
  });
});

/* ============ TAKSIRAN & BILANGAN BESAR ============ */
const bul = (x, k) => Math.round(x / k) * k;
const bukanTengah = (r, lo, hi, k) => { for (;;) { const x = r.i(lo, hi); if (x % k && x % k !== k / 2) return x; } };
def('taksir', 'bilangan', 1, false, 'Menaksir dengan pembulatan', (r) => {
  const [k, nm] = r.p([[100, 'ratusan'], [1000, 'ribuan']]), a = bukanTengah(r, 2100, 7900, k), b = bukanTengah(r, 1100, 4900, k), h = bul(a, k) + bul(b, k);
  return pg(r, {
    soal: `Bulatkan dulu ${rb(a)} dan ${rb(b)} ke ${nm} terdekat, lalu jumlahkan.\nHasil taksirannya adalah ....`, benar: h, f: rb,
    salah: r.kocok([[h - k, 'teliti', 'Ada bilangan yang dibulatkan ke bawah padahal harus ke atas (atau sebaliknya).'], [h + k, 'teliti', 'Ada bilangan yang dibulatkan ke atas padahal harus ke bawah (atau sebaliknya).'], [a + b, 'baca', 'Ini hasil sebenarnya. Yang diminta taksirannya.'], [h + 2 * k, 'teliti', 'Kedua bilangan dibulatkan terlalu ke atas.']]),
    langkah: [`${rb(a)} ≈ ${rb(bul(a, k))} dan ${rb(b)} ≈ ${rb(bul(b, k))}`, `${rb(bul(a, k))} + ${rb(bul(b, k))} = ${rb(h)}`], ingat: 'Lihat angka di sebelah kanannya: 5 atau lebih naik, 4 atau kurang turun.',
  });
});
def('taksir-struk', ['bilangan', 'teliti'], 2, true, 'Memeriksa kewajaran total belanja', (r) => {
  const h = [0, 0, 0].map(() => bukanTengah(r, 160, 480, 10) * 50 + 50).map((x) => (x % 1000 === 500 ? x + 100 : x)), t = h.reduce((a, b) => a + bul(b, 1000), 0), wajar = r.p([true, false]);
  const struk = h.reduce((a, b) => a + b, 0) + (wajar ? 0 : r.p([30000, 40000]));
  return pg(r, {
    soal: `Harga tiga barang di keranjang Bu Sari: ${h.map(rp).join(', ').replace(/, (?=[^,]*$)/, ', dan ')}.\nDi struknya tertulis total ${rp(struk)}.\nBu Sari menaksir dengan membulatkan tiap harga ke ribuan terdekat. Kesimpulan Bu Sari yang benar adalah ....`,
    benar: `${wajar ? 'wajar' : 'tidak wajar'}, karena taksiran totalnya sekitar ${rp(t)}`,
    salah: [[`${wajar ? 'tidak wajar' : 'wajar'}, karena taksiran totalnya sekitar ${rp(wajar ? t + 30000 : bul(struk, 1000))}`, 'teliti', 'Jumlah hasil pembulatannya tidak tepat. Hitung ulang.'], ['wajar, karena semua harga dibulatkan ke atas', 'konsep', 'Pembulatan ke atas atau ke bawah tergantung angkanya, dan itu bukan alasan kewajaran.'], [`tidak wajar, karena taksiran totalnya sekitar ${rp(t - 14000)}`, 'teliti', 'Jumlah taksirannya terlalu kecil. Mungkin ada barang yang belum terhitung.']],
    langkah: [`Bulatkan: ${h.map((x) => rp(bul(x, 1000))).join(' + ')} = ${rp(t)}`, `Total di struk ${rp(struk)} → ${wajar ? 'dekat, jadi wajar' : 'terlalu jauh, jadi tidak wajar'}`],
  });
});
def('miliar-baca', ['bilangan', 'teliti'], 1, false, 'Membaca bilangan sampai miliar', (r) => {
  const a = r.i(2, 9), b = r.p([405, 45, 208, 350, 72, 610, 115]), c = r.p([70, 7, 205, 400, 36]), n = a * 1e9 + b * 1e6 + c * 1e3, B = b < 100 ? b * 10 : b % 10 && b % 100 < 10 ? Math.floor(b / 100) * 100 + (b % 10) * 10 : Math.round(b / 10), C = c < 100 ? c * 10 : c / 5;
  const t = (x, y, z) => terbilang(x * 1e9 + y * 1e6 + z * 1e3);
  return pg(r, {
    soal: `Bilangan ${rb(n)} dibaca ....`, benar: t(a, b, c),
    salah: [[t(a, B, c), 'teliti', 'Kelompok jutanya salah baca. Perhatikan letak angka nol.'], [t(a, b, C), 'teliti', 'Kelompok ribunya salah baca. Perhatikan letak angka nol.'], [t(a, B, C), 'teliti', 'Letak angka nol di kelompok juta dan ribu terlewat.']],
    langkah: ['Kelompokkan tiga angka dari kanan:', `${a} miliar | ${b} juta | ${c} ribu`, `Dibaca: ${t(a, b, c)}`],
  });
});
def('miliar-urut', ['bilangan', 'teliti'], 1, true, 'Mengurutkan bilangan miliar', (r) => {
  const a = r.i(1, 5), x = r.i(3, 9), y = r.i(1, x - 1), j = r.p([1e6, 5e5]), nil = [[x, 0], [0, x], [y, x], [x, y]].map(([p, q]) => a * 1e9 + p * 1e7 * 10 + q * 1e7 + 9 * j);
  const kab = r.ambil(['K', 'L', 'M', 'N'], 4).map((n, i) => [n, nil[i]]), naik = r.p([true, false]), u = [...kab].sort((p, q) => (naik ? p[1] - q[1] : q[1] - p[1])), s = (z) => z.map((q) => q[0]).join(', ');
  const [p, q, w, z] = u, tampil = [...kab].sort((m, n) => (m[0] < n[0] ? -1 : 1));
  return pg(r, {
    soal: `Biaya perbaikan jalan di empat kabupaten:\n${tampil.map(([n, v]) => `Kabupaten ${n}: ${rp(v)}`).join('\n')}\nJika diurutkan dari biaya ${naik ? 'terkecil ke terbesar' : 'terbesar ke terkecil'}, hasilnya ....`, benar: s(u),
    salah: [[s([z, w, q, p]), 'baca', `Urutannya terbalik. Yang diminta dari yang ${naik ? 'terkecil' : 'terbesar'}.`], [s([p, w, q, z]), 'teliti', 'Dua anggaran di tengah tertukar. Bandingkan angka ratusan juta, lalu puluhan jutanya.'], [s([q, p, w, z]), 'teliti', 'Dua anggaran pertama tertukar. Bandingkan dari nilai tempat terbesar.']],
    langkah: [`Semuanya ${a} miliar, jadi bandingkan kelompok jutanya:`, ...u.map(([n, v]) => `${n}: ${rp(v)}`), `Urutannya: ${s(u)}`],
  });
});
def('miliar-banding', ['bilangan', 'teliti'], 1, true, 'Membandingkan bilangan miliar', (r) => {
  const a = r.i(2, 8), x = r.i(5, 9), y = r.i(2, x - 1), c = r.i(1, 9) * 1e5, d = r.p([1e6, 1e7]);
  let p = a * 1e9 + (x * 10 + y) * d + c, q = a * 1e9 + (y * 10 + x) * d + c; if (r.p([true, false])) [p, q] = [q, p];
  const s = Math.abs(p - q), g = p > q, k = (v) => `anggaran Kota P lebih ${v} daripada anggaran Kota Q`;
  return pg(r, {
    soal: `Tahun ini Kota P menganggarkan ${rp(p)}, sedangkan Kota Q menganggarkan ${rp(q)}.\nPerbandingan yang benar adalah ....`, benar: k(g ? 'besar' : 'kecil'),
    salah: [[k(g ? 'kecil' : 'besar'), 'teliti', 'Bandingkan angkanya satu per satu dari kiri. Ada dua angka yang letaknya bertukar.'], ['anggaran kedua kota sama besar', 'teliti', 'Angka-angkanya mirip, tetapi letaknya berbeda.'], [`selisih anggaran kedua kota adalah ${rp(s + 2 * d)}`, 'teliti', `Selisih yang benar adalah ${rp(s)}.`]],
    langkah: ['Miliarnya sama, bandingkan kelompok jutanya:', `${rb(Math.floor(p / 1e6) % 1000)} juta dan ${rb(Math.floor(q / 1e6) % 1000)} juta`, `Jadi ${rp(p)} ${g ? '>' : '<'} ${rp(q)}`],
  });
});

/* ============ WAKTU ============ */
def('durasi', ['waktu', 'teliti'], 1, true, 'Menghitung durasi waktu', (r) => {
  const m = r.i(7, 16) * 60 + r.p([35, 40, 45, 50, 55]), d = 60 + r.p([25, 30, 35, 40]), k = r.p(['Latihan paduan suara', 'Rapat OSIS', 'Pertandingan futsal', 'Kerja bakti']);
  return pg(r, {
    soal: `${k} berlangsung dari pukul ${jam(m)} sampai pukul ${jam(m + d)}.\nKegiatan itu berjalan selama ....`, benar: d, f: durasi, langkahIsi: 5,
    salah: r.kocok([[d + 60, 'teliti', 'Kelebihan satu jam. Ingat, saat meminjam 1 jam, jamnya berkurang 1.'], [d + 10, 'teliti', 'Hitungan menitnya kelebihan 10.'], [d - 10, 'teliti', 'Hitungan menitnya kurang 10.'], [d + 40, 'konsep', 'Meminjam 100 menit. Padahal 1 jam = 60 menit.']]),
    langkah: [`${jam(m)} → ${jam(m + 60)} = 1 jam`, `${jam(m + 60)} → ${jam(m + d)} = ${d - 60} menit`, `Lamanya ${durasi(d)}`], ingat: '1 jam = 60 menit, bukan 100.',
  });
});
def('durasi-bus', 'waktu', 2, true, 'Waktu tiba dengan istirahat', (r) => {
  const m = r.i(6, 13) * 60 + r.p([15, 30, 45, 50]), d = 60 * r.i(1, 3) + r.p([20, 35, 40]), s = r.p([15, 20, 25]), h = m + d + s;
  return pg(r, {
    soal: `Rombongan siswa naik bus ke museum pukul ${jam(m)}. Bus melaju selama ${durasi(d)}, ditambah istirahat ${s} menit di jalan.\nRombongan sampai di museum pukul ....`, benar: h, f: jam, langkahIsi: 10,
    salah: [[m + d, 'baca', `Waktu berhenti ${s} menit belum ditambahkan.`], [m + d - s, 'baca', 'Waktu berhenti membuat bus tiba lebih LAMA, bukan lebih cepat.'], [h + 60, 'teliti', 'Kelebihan satu jam.'], [h + 10, 'teliti', 'Hitungan menitnya meleset 10.']],
    langkah: [`Lama seluruhnya = ${durasi(d)} + ${s} menit = ${durasi(d + s)}`, `${jam(m)} + ${durasi(d + s)} = pukul ${jam(h)}`],
  });
});
const jam12 = (m) => { const h = Math.floor(m / 60) % 12 || 12; return `${h}.${String(m % 60).padStart(2, '0')}`; };
def('jam-analog', 'waktu', 1, false, 'Membaca jam dalam notasi 12 dan 24 jam', (r) => {
  const h = r.i(15, 17), mn = r.p([5, 10, 20, 25, 35, 40, 50]), m = h * 60 + mn, w = 'sore', s = (a, b) => `pukul ${a} ${w} dan pukul ${b}`;
  const tukar = `${mn / 5 || 12}.${String((h - 12) * 5).padStart(2, '0')}`;
  return pg(r, {
    soal: 'Jam dinding berikut menunjukkan waktu pada sore hari.\nWaktu tersebut dalam notasi 12 jam dan 24 jam berturut-turut adalah ....', gambar: G.jamAnalog(m), alt: `jam analog menunjukkan ${jam12(m)}`,
    benar: s(jam12(m), jam(m)),
    salah: [[s(jam12(m), '0' + jam12(m)), 'konsep', 'Sore hari dalam notasi 24 jam harus ditambah 12.'], [s(`${h - 12}.${String(mn / 5).padStart(2, '0')}`, `${h}.${String(mn / 5).padStart(2, '0')}`), 'konsep', `Jarum panjang di angka ${mn / 5} berarti ${mn} menit, bukan ${mn / 5} menit.`], [s(tukar, `${(mn / 5) + 12}.${String((h - 12) * 5).padStart(2, '0')}`), 'konsep', 'Jarum pendek dan jarum panjang tertukar.'], [s(jam12(m + 60), jam(m + 60)), 'teliti', 'Jarum pendek belum melewati angka jam berikutnya.']],
    langkah: [`Jarum pendek melewati angka ${h - 12}, jarum panjang di angka ${mn / 5} (${mn / 5} × 5 = ${mn} menit)`, `Notasi 12 jam: ${jam12(m)} sore`, `Notasi 24 jam: ${h - 12} + 12 = ${h} → ${jam(m)}`],
  });
});
def('jam-digital', 'waktu', 1, false, 'Mengubah notasi 24 jam ke 12 jam', (r) => {
  const m = r.i(19, 23) * 60 + r.p([5, 15, 20, 45, 50]), s = (x, w = 'malam') => `pukul ${jam12(x)} ${w}`;
  return pg(r, {
    soal: 'Lihat jam digital pada gambar!\nDalam notasi 12 jam, jam itu menunjukkan ....', gambar: G.jamDigital(jam(m)), alt: `jam digital ${jam(m)}`, benar: s(m),
    salah: [[s(m, 'pagi'), 'konsep', 'Lewat pukul 12.00 siang berarti bukan pagi lagi.'], [s(m + 120), 'konsep', 'Dikurangi 10, padahal harus dikurangi 12.'], [s(m - 60), 'teliti', 'Pengurangan jamnya kelebihan satu.']],
    langkah: [`${Math.floor(m / 60)} − 12 = ${Math.floor(m / 60) - 12}`, `Jadi pukul ${jam12(m)} malam`],
  });
});
const ZONA = ['WIB', 'WITA', 'WIT'], KOTA = [['Jakarta', 'Medan', 'Surabaya'], ['Makassar', 'Denpasar', 'Manado'], ['Jayapura', 'Ambon', 'Sorong']];
def('zona', 'waktu', 1, true, 'Mengonversi zona waktu', (r) => {
  const [a, b] = r.ambil([0, 1, 2], 2), m = r.i(8, 20) * 60 + r.p([0, 0, 15, 30, 45]), h = m + (b - a) * 60, ko = r.p(KOTA[b]);
  return pg(r, {
    soal: `Guru di wilayah ${ZONA[a]} membuka kelas daring pukul ${jam(m)} ${ZONA[a]}.\n${r.p(['Rani', 'Dimas'])} tinggal di ${ko} dan memakai ${ZONA[b]}.\nAgar tidak terlambat, kelas itu harus dibuka di ${ko} pada pukul ....`, benar: h, f: (q) => `${jam(q)} ${ZONA[b]}`, langkahIsi: 60,
    salah: [[m - (b - a) * 60, 'konsep', 'Arahnya terbalik. Daerah lebih timur jamnya lebih awal (ditambah), lebih barat dikurangi.'], [m + (Math.abs(b - a) === 1 ? 2 : 1) * Math.sign(b - a) * 60, 'konsep', `Selisih ${ZONA[a]} dan ${ZONA[b]} adalah ${Math.abs(b - a)} jam.`], [m, 'baca', `Ini waktu ${ZONA[a]}, belum diubah ke ${ZONA[b]}.`]],
    langkah: ['WITA = WIB + 1 jam, WIT = WIB + 2 jam', `${ZONA[a]} ke ${ZONA[b]}: ${b > a ? 'tambah' : 'kurang'} ${Math.abs(b - a)} jam`, `${jam(m)} ${b > a ? '+' : '−'} ${Math.abs(b - a)} jam = ${jam(h)} ${ZONA[b]}`],
  });
});
def('zona-terbang', 'waktu', 3, true, 'Waktu tiba beda zona', (r) => {
  const z = r.i(1, 2), m = r.i(6, 15) * 60 + r.p([15, 30, 45]), d = 60 * (z + 1) + r.p([15, 25, 40]), ko = r.p(KOTA[z]), h = m + d + z * 60;
  return pg(r, {
    soal: `Pukul ${jam(m)} WIB, Ayah terbang dari Jakarta ke ${ko}. Penerbangannya ${durasi(d)}.\nSaat Ayah mendarat, jam di ${ko} menunjukkan pukul ....`, benar: h, f: (q) => `${jam(q)} ${ZONA[z]}`, langkahIsi: 60,
    salah: [[m + d, 'baca', `Ini masih waktu WIB. ${ko} memakai ${ZONA[z]}.`], [m + d - z * 60, 'konsep', `${ko} lebih timur, jadi waktunya ditambah, bukan dikurangi.`], [m + z * 60, 'baca', 'Lama penerbangan belum ditambahkan.']],
    langkah: [`Tiba menurut WIB: ${jam(m)} + ${durasi(d)} = ${jam(m + d)} WIB`, `${ZONA[z]} = WIB + ${z} jam → ${jam(h)} ${ZONA[z]}`],
  });
});
def('u-zona', 'waktu', 3, true, 'Zona waktu (uraian)', (r) => {
  const m = r.i(5, 9) * 60 + r.p([15, 30, 45]), d = 300 + r.p([15, 30, 45, 75]);
  return uraian({
    soal: `Pukul ${jam(m)} WIB, sebuah pesawat berangkat dari Jakarta ke Jayapura.\nPesawat itu terbang selama ${durasi(d)}. Jayapura memakai waktu WIT.`,
    bagian: [{ tanya: 'a. Pukul berapa pesawat mendarat menurut waktu Jakarta?', jenis: 'jam', jawab: m + d, satuan: 'WIB' }, { tanya: '    Pukul berapa pesawat mendarat menurut waktu Jayapura?', jenis: 'jam', jawab: m + d + 120, satuan: 'WIT' }, { tanya: 'b. Jelaskan mengapa waktu di Jayapura lebih awal 2 jam daripada di Jakarta.', jenis: 'teks', contoh: 'Bumi berputar dari barat ke timur. Jayapura terletak lebih timur, jadi lebih dulu terkena sinar matahari.' }],
    langkah: [`a. ${jam(m)} + ${durasi(d)} = ${jam(m + d)} WIB; ditambah 2 jam = ${jam(m + d + 120)} WIT`, 'b. Bumi berputar dari barat ke timur. Jayapura lebih timur, jadi lebih dulu menghadap matahari.'],
  });
});

/* ============ LUAS & KELILING ============ */
def('akar', 'bangun', 1, false, 'Panjang sisi persegi dari luasnya', (r) => {
  const s = r.p([11, 12, 13, 14, 15, 16, 18, 20, 25]), b = r.p(['taplak meja', 'keramik', 'papan catur', 'saputangan']);
  return pg(r, {
    soal: `Luas ${b} milik Bu Nani ${s * s} cm². Bentuknya persegi.\nSisi ${b} itu panjangnya ....`, benar: s, f: (q) => `${rb(q)} cm`, bulat: false,
    salah: [[(s * s) / 2, 'konsep', 'Luas dibagi 2. Sisi persegi dicari dengan akar pangkat dua.'], [(s * s) / 4, 'konsep', 'Luas dibagi 4. Itu cara mencari sisi dari KELILING.'], [s + 2, 'teliti', `Periksa: ${s + 2} × ${s + 2} = ${(s + 2) ** 2}, bukan ${s * s}.`]],
    langkah: ['Luas persegi = sisi × sisi', `sisi = √${s * s} = ${s} cm, karena ${s} × ${s} = ${s * s}`],
  });
});
def('papan', 'bangun', 2, false, 'Luas gabungan persegi panjang dan segitiga', (r) => {
  const p = r.i(8, 16, 2), l = r.i(5, 9), t = r.i(3, 7), L = p * l + (p * t) / 2;
  return pg(r, {
    soal: 'Tukang kayu membuat papan berbentuk rumah seperti pada gambar.\nLuas papan itu seluruhnya ....', gambar: G.papan(p, l, t), alt: `persegi panjang ${p} cm x ${l} cm dengan segitiga di atasnya, alas ${p} cm, tinggi ${t} cm`, benar: L, f: (q) => `${q} cm²`,
    salah: [[p * l + p * t, 'konsep', 'Luas segitiga lupa dikali {1/2}.'], [p * l, 'baca', 'Baru luas persegi panjangnya. Segitiga di atasnya belum dihitung.'], [L + p, 'teliti', 'Salah satu hasil perkaliannya meleset.'], [(p * t) / 2, 'baca', 'Baru luas segitiganya.']],
    langkah: [`Luas persegi panjang = ${p} × ${l} = ${p * l} cm²`, `Luas segitiga = {1/2} × ${p} × ${t} = ${(p * t) / 2} cm²`, `Jumlah = ${p * l} + ${(p * t) / 2} = ${L} cm²`],
  });
});
def('bangun-l', 'bangun', 2, false, 'Luas dan keliling bangun gabungan', (r) => {
  const W = r.i(9, 14), H = r.i(7, 10), a = r.i(3, W - 5), b = r.i(2, H - 4), L = W * H - a * b, K = 2 * (W + H), s = (x, y) => `${x} cm² dan ${y} cm`;
  return pg(r, {
    soal: 'Amati bangun berbentuk huruf L pada gambar!\nLuas dan kelilingnya secara berurutan adalah ....', gambar: G.bangunL(W, H, a, b), alt: `bangun L: alas ${W} cm, tinggi kiri ${H} cm, terpotong ${a} cm x ${b} cm di kanan atas`, benar: s(L, K),
    salah: [[s(W * H, K), 'konsep', 'Bagian yang terpotong belum dikurangkan dari luasnya.'], [s(L, K - a - b), 'teliti', 'Ada dua sisi yang belum ikut dijumlahkan dalam keliling.'], [s(W * H + a * b, K), 'konsep', 'Bagian yang terpotong malah ditambahkan.']],
    langkah: [`Luas = ${W} × ${H} − ${a} × ${b} = ${W * H} − ${a * b} = ${L} cm²`, `Keliling = ${W - a} + ${b} + ${a} + ${H - b} + ${W} + ${H} = ${K} cm`],
  });
});
def('jalan-setapak', 'bangun', 3, true, 'Luas bagian dalam taman', (r) => {
  const p = r.i(12, 20), l = r.i(8, 11), h = (p - 2) * (l - 2);
  return pg(r, {
    soal: `Panjang taman kota ${p} m dan lebarnya ${l} m. Tepat di sepanjang tepi dalamnya ada jalan setapak selebar 1 m yang mengelilingi taman.\nBagian tengah yang bukan jalan setapak luasnya ....`, benar: h, f: (q) => `${q} m²`,
    salah: [[(p - 1) * (l - 1), 'konsep', 'Panjang dan lebar hanya dikurangi 1 m. Jalan ada di KEDUA sisi, jadi dikurangi 2 m.'], [p * l, 'baca', 'Ini luas seluruh taman.'], [p * l - h, 'baca', 'Ini luas jalan setapaknya.']],
    langkah: [`Panjang dalam = ${p} − 2 = ${p - 2} m, lebar dalam = ${l} − 2 = ${l - 2} m`, `Luas = ${p - 2} × ${l - 2} = ${h} m²`],
  });
});
def('pagar', 'bangun', 1, true, 'Keliling dalam kehidupan sehari-hari', (r) => {
  const p = r.i(12, 25), l = r.i(6, 11), b = r.i(2, 3), h = 2 * (p + l) * b;
  return pg(r, {
    soal: `Kebun Pak Budi berukuran ${p} m × ${l} m dan berbentuk persegi panjang.\nPak Budi memasang ${b} baris kawat mengelilingi kebun itu.\nKawat yang harus disiapkan sepanjang ....`, benar: h, f: (q) => `${rb(q)} m`,
    salah: [[2 * (p + l), 'baca', `Baru satu baris. Kawatnya ada ${b} baris.`], [p * l, 'konsep', 'Ini luas. Memagari tepi berarti menghitung keliling.'], [(p + l) * b, 'konsep', 'Keliling = 2 × (panjang + lebar). Kamu lupa mengalikan 2.'], [p * l * b, 'konsep', 'Ini luas dikali baris. Seharusnya keliling dikali baris.']],
    langkah: [`Keliling = 2 × (${p} + ${l}) = ${2 * (p + l)} m`, `Kawat = ${b} × ${2 * (p + l)} = ${h} m`],
  });
});
def('u-kebun', 'bangun', 2, true, 'Keliling dan luas (uraian)', (r) => {
  const p = r.i(14, 24), l = r.i(8, 13), b = r.i(2, 4), s = r.i(3, 6);
  return uraian({
    soal: `Kebun Pak Rudi berbentuk persegi panjang, panjangnya ${p} m dan lebarnya ${l} m.\nPak Rudi memasang ${b} baris kawat mengelilingi kebun itu, lalu menggali kolam persegi bersisi ${s} m di tengahnya.`,
    bagian: [{ tanya: 'a. Berapa meter kawat yang dibutuhkan Pak Rudi?', jenis: 'angka', jawab: 2 * (p + l) * b, satuan: 'm' }, { tanya: 'b. Berapa luas kebun yang tidak tertutup kolam?', jenis: 'angka', jawab: p * l - s * s, satuan: 'm²' }],
    langkah: [`a. Keliling = 2 × (${p} + ${l}) = ${2 * (p + l)} m; kawat = ${b} × ${2 * (p + l)} = ${2 * (p + l) * b} m`, `b. Luas kebun = ${p} × ${l} = ${p * l} m²; kolam = ${s} × ${s} = ${s * s} m²; sisanya ${p * l} − ${s * s} = ${p * l - s * s} m²`],
  });
});

/* ============ DATA ============ */
const dataUnik = (r, lo, hi, st, n = 5) => { const s = new Set(); while (s.size < n) s.add(r.i(lo, hi, st)); return [...s]; };
def('data-simpulan', 'data', 2, true, 'Menarik kesimpulan dari diagram', (r) => {
  let d; do d = dataUnik(r, 15, 55, 5); while (d.reduce((a, b) => a + b) % 5 || d[0] === d[3]);
  const mx = Math.max(...d), mn = Math.min(...d), rt = d.reduce((a, b) => a + b) / 5, besar = d[0] > d[3];
  const s1 = [`selisih penjualan tertinggi dan terendah adalah ${mx - mn} buku`, `selisih penjualan tertinggi dan terendah adalah ${mx - mn + 5} buku`], s2 = [`rata-rata penjualan per hari adalah ${rt} buku`, `rata-rata penjualan per hari adalah ${rt + 5} buku`], k = (x) => `penjualan hari Senin lebih ${x} daripada hari Kamis`, s3 = [k(besar ? 'banyak' : 'sedikit'), k(besar ? 'sedikit' : 'banyak')];
  const s4 = `penjualan hari ${HARI[d.indexOf(mn)]} paling banyak`, m = r.i(0, 1), ss = [s1, s2, s3], ex = [`Tertinggi ${mx}, terendah ${mn}. Selisihnya ${mx - mn}.`, `Jumlah semua data ${rt * 5}, dibagi 5 = ${rt}.`, `Senin ${d[0]} buku dan Kamis ${d[3]} buku.`];
  return pg(r, {
    soal: 'Koperasi mencatat penjualan buku dari Senin sampai Jumat pada diagram ini.\nPernyataan yang sesuai dengan diagram adalah ....', gambar: G.batang(HARI, d, 60, 10, 'Banyak buku terjual'), alt: `diagram batang: ${HARI.map((h, i) => `${h} ${d[i]}`).join(', ')}`, benar: ss[m][0],
    salah: [...ss.map((q, i) => [q[1], i === 1 ? 'teliti' : 'baca', ex[i]]).filter((_, i) => i !== m), [s4, 'baca', 'Hari itu justru paling sedikit.']],
    langkah: ex,
  });
});
def('data-keputusan', 'data', 2, true, 'Mengambil keputusan berdasarkan data', (r) => {
  const d = dataUnik(r, 30, 90, 5), mx = d.indexOf(Math.max(...d)), mn = d.indexOf(Math.min(...d)), [a, b] = [0, 1, 2, 3, 4].filter((i) => i !== mx && i !== mn), tetap = 'jumlah pengunjungnya';
  return pg(r, {
    soal: 'Petugas perpustakaan mencatat jumlah pengunjung dari Senin sampai Jumat pada diagram ini.\nPenjaga tambahan hanya tersedia untuk satu hari. Agar paling membantu, penjaga itu sebaiknya bertugas pada hari ....', gambar: G.garis(HARI, d, 100, 20, 'Banyak pengunjung'), alt: `diagram garis: ${HARI.map((h, i) => `${h} ${d[i]}`).join(', ')}`,
    benar: `${HARI[mx]}, karena ${tetap} paling banyak, yaitu ${d[mx]} orang`,
    salah: [[`${HARI[mn]}, karena ${tetap} paling sedikit`, 'konsep', 'Hari tersibuk adalah hari dengan pengunjung TERBANYAK.'], [`${HARI[a]}, karena ${tetap} paling banyak, yaitu ${d[a]} orang`, 'baca', `Ada hari yang lebih ramai: ${HARI[mx]} (${d[mx]} orang).`], [`${HARI[b]}, karena ${tetap} berada di tengah`, 'baca', 'Yang dicari hari tersibuk, bukan yang di tengah.']],
    langkah: ['Hari tersibuk = pengunjung terbanyak.', `Titik tertinggi ada di ${HARI[mx]}: ${d[mx]} orang.`],
  });
});
def('data-rata', 'data', 1, false, 'Menghitung rata-rata dari diagram', (r) => {
  let d; do d = dataUnik(r, 10, 45, 5, 4); while (d.reduce((a, b) => a + b) % 4);
  const j = d.reduce((a, b) => a + b), h = j / 4;
  return pg(r, {
    soal: 'Perhatikan diagram penjualan roti berikut!\nRata-rata penjualan roti per hari adalah ....', gambar: G.batang(HARI.slice(0, 4), d, 50, 10, 'Banyak roti'), alt: `diagram batang: ${d.map((v, i) => `${HARI[i]} ${v}`).join(', ')}`, benar: h, f: (q) => `${rb(q)} roti`,
    salah: [[j, 'baca', 'Ini jumlah seluruhnya, belum dibagi banyak hari.'], [Math.max(...d), 'konsep', 'Ini penjualan tertinggi, bukan rata-rata.'], [j / 5, 'baca', 'Datanya hanya 4 hari, bukan 5.'], [h + 2, 'teliti', 'Penjumlahan atau pembagiannya meleset.']],
    langkah: [`Jumlah = ${d.join(' + ')} = ${j}`, `Rata-rata = ${j} : 4 = ${h} roti`],
  });
});
def('u-data', 'data', 2, true, 'Membaca dan menyimpulkan diagram (uraian)', (r) => {
  const k = ['Futsal', 'Menari', 'Melukis', 'Pramuka', 'Robotik']; let d; do { d = dataUnik(r, 4, 16, 1, 4); d.push(50 - d.reduce((a, b) => a + b)); } while (d[4] < 3 || d[4] > 16 || d[2] === d[4] || d.slice(0, 4).includes(d[4]));
  const [a, b] = d[2] > d[4] ? [d[2], d[4]] : [d[4], d[2]];
  return uraian({
    soal: 'Lima puluh siswa kelas VI masing-masing memilih satu ekstrakurikuler. Hasilnya ada pada diagram ini.', gambar: G.batang(k, d, 18, 3, 'Banyak siswa'), alt: `diagram batang: ${k.map((x, i) => `${x} ${d[i]}`).join(', ')}`,
    bagian: [{ tanya: 'a. Berapa selisih peminat Melukis dan Robotik?', jenis: 'angka', jawab: a - b, satuan: 'siswa' }, { tanya: 'b. Berapa persen siswa yang memilih Futsal?', jenis: 'angka', jawab: d[0] * 2, satuan: '%' }, { tanya: 'c. Tuliskan satu kesimpulan lain dari diagram tersebut.', jenis: 'teks', contoh: `Peminat terbanyak adalah ${k[d.indexOf(Math.max(...d))]}, yaitu ${Math.max(...d)} siswa.` }],
    langkah: [`a. ${a} − ${b} = ${a - b} siswa`, `b. {${d[0]}/50} × 100% = ${d[0] * 2}%`, `c. Contoh: peminat terbanyak adalah ${k[d.indexOf(Math.max(...d))]} (${Math.max(...d)} siswa).`],
  });
});

/* ============ DENAH ============ */
const TEMPAT = ['Kolam', 'Musala', 'Lapangan', 'Kantin', 'Pasar', 'Masjid', 'Taman Baca', 'Puskesmas'];
const petak = (t) => 'ABCDEF'[t.k - 1] + t.b;
function buatDenah(r, awal, akhir) {
  const a = { n: awal, k: r.i(1, 2), b: r.i(1, 2) }, z = { n: akhir, k: r.i(4, 6), b: r.i(4, 6) }, pakai = new Set([petak(a), petak(z)]), lain = [];
  for (const n of r.ambil(TEMPAT, 4)) { let t; do t = { n, k: r.i(1, 6), b: r.i(1, 6) }; while (pakai.has(petak(t))); pakai.add(petak(t)); lain.push(t); }
  return [a, z, lain];
}
const altDenah = (s) => `denah petak kolom A-F (kiri ke kanan), baris 1-6 (bawah ke atas): ${s.map((t) => `${t.n} di ${petak(t)}`).join(', ')}`;
def('denah-lokasi', 'denah', 1, false, 'Menentukan lokasi pada denah berpetak', (r) => {
  const [a, z, l] = buatDenah(r, 'Gerbang', 'Sekolah'), s = [a, z, ...l], [t, ...x] = r.kocok(s);
  return pg(r, {
    soal: `Carilah petak ${petak(t)} pada denah!\nDi petak itu terdapat ....`, gambar: G.denah(s), alt: altDenah(s), benar: t.n,
    salah: x.map((q) => [q.n, 'teliti', `${q.n} berada di petak ${petak(q)}. Baca kolom (huruf) dulu, baru baris (angka).`]),
    langkah: [`Cari kolom ${petak(t)[0]}, lalu naik ke baris ${t.b}`, `Di petak ${petak(t)} ada ${t.n}`],
  });
});
def('denah-rute', 'denah', 1, true, 'Menentukan rute pada denah berpetak', (r) => {
  const n = r.p(['Dina', 'Dito', 'Sari']), [a, z, l] = buatDenah(r, 'Rumah', 'Sekolah'), s = [a, z, ...l], x = z.k - a.k, y = z.b - a.b, f = (p, q) => `${p} petak ke timur, lalu ${q} petak ke utara`;
  return pg(r, {
    soal: `Perhatikan denah berpetak berikut!\n${n} berjalan dari Rumah menuju Sekolah. Rute perjalanan yang tepat adalah ....`, gambar: G.denah(s), alt: altDenah(s), benar: f(x, y),
    salah: [[f(x + 1, y + 1), 'konsep', 'Petak awal ikut dihitung. Hitung perpindahannya saja.'], ...r.kocok([[f(x + 1, y), 'teliti', 'Langkah ke timurnya kelebihan satu petak.'], [f(x, y - 1), 'teliti', 'Langkah ke utaranya kurang satu petak.'], [f(x - 1, y), 'teliti', 'Langkah ke timurnya kurang satu petak.']])],
    langkah: [`Rumah di ${petak(a)}, Sekolah di ${petak(z)}`, `Kolom ${petak(a)[0]} ke ${petak(z)[0]} = ${x} petak ke timur`, `Baris ${a.b} ke ${z.b} = ${y} petak ke utara`],
  });
});

/* ============ TOPIK & KISI-KISI ============ */
export const TOPIK = [
  { id: 'cerita', nama: 'Soal cerita', ket: 'Memahami cerita dari semua materi', fokus: true },
  { id: 'skala', nama: 'Skala', ket: 'Peta, denah, dan jarak sebenarnya', fokus: true },
  { id: 'pecahan', nama: 'Pecahan', ket: 'Pecahan, desimal, dan persen', fokus: true },
  { id: 'teliti', nama: 'Latihan teliti', ket: 'Hitungan panjang dan angka yang mirip', fokus: true },
  { id: 'rasio', nama: 'Perbandingan', ket: 'Rasio dan proporsi' },
  { id: 'kpkfpb', nama: 'KPK dan FPB', ket: 'Bertemu lagi dan dibagi rata' },
  { id: 'hitung', nama: 'Operasi hitung', ket: 'Hitung campuran dan bilangan besar' },
  { id: 'bilangan', nama: 'Bilangan dan taksiran', ket: 'Sampai miliar, pembulatan' },
  { id: 'waktu', nama: 'Waktu', ket: 'Durasi, notasi jam, zona waktu' },
  { id: 'bangun', nama: 'Luas dan keliling', ket: 'Bangun datar dan gabungannya' },
  { id: 'data', nama: 'Data dan diagram', ket: 'Membaca dan menyimpulkan' },
  { id: 'denah', nama: 'Denah berpetak', ket: 'Lokasi dan rute' },
];

// Tiap baris = satu nomor soal, urutannya sama dengan kisi-kisi. Isinya template yang boleh dipilih.
export const UJIAN = [
  { id: 'atbs1', nama: 'Simulasi ATBS #1', ket: 'Sesuai kisi-kisi ATBS #1 semester gasal 2026/2027', menit: 120, nomor: [
    ['taksir'], ['taksir-struk'], ['pecahan-senilai'], ['pecahan-desimal-tambah'], ['pecahan-desimal-kali'], ['pecahan-urut'], ['durasi', 'durasi-bus'], ['bangun-l'],
    ['pecahan-campur'], ['kpk-lampu', 'kpk-bus'], ['fpb-paket'], ['pecahan-sisa'], ['hitung-kue'], ['data-simpulan'], ['hitung-balikan'],
    ['denah-lokasi'], ['denah-rute'], ['miliar-baca'], ['miliar-urut'], ['jam-analog'], ['jam-digital'], ['rasio-selisih', 'rasio-tiga'], ['proporsi-harga', 'proporsi-mesin'], ['skala-sebenarnya', 'skala-duarute'], ['skala-peta', 'skala-denah'],
    ['u-kebun'], ['u-data'], ['u-zona'], ['u-resep'], ['u-skala-kolam'],
  ] },
  { id: 'atbs2', nama: 'Simulasi ATBS #2', ket: 'Sesuai kisi-kisi ATBS #2 semester gasal 2026/2027', menit: 120, nomor: [
    ['akar'], ['papan'], ['hitung-campur', 'hitung-kurung'], ['hitung-dus'], ['pecahan-kalimat'],
    ['pecahan-campur'], ['kpk-tanggal'], ['fpb-anak'], ['data-simpulan'], ['data-keputusan'],
    ['denah-rute'], ['miliar-banding'], ['zona', 'zona-terbang'], ['rasio-gambar'], ['rasio-jumlah'], ['rasio-bagian'], ['pecahan-cerita3', 'pecahan-dari'], ['skala-sebenarnya'], ['skala-cari'], ['kurang-gudang'], ['kurang-donasi'], ['kali-cetak'], ['kali-cetak'], ['bagi-peti'], ['bagi-dana'],
    ['u-rasio-selisih'], ['u-skala-lapangan'], ['u-penduduk'], ['u-produksi'], ['u-brosur'],
  ] },
];
