// Daftar mata pelajaran. Tambah pelajaran baru: buat berkas seperti matematika.js
// (ekspor T, TOPIK, UJIAN), lalu daftarkan di sini.
import * as matematika from './matematika.js';
import { acak } from './util.js';

export const MAPEL = [{ id: 'matematika', nama: 'Matematika', ...matematika }];
export const mapel = (id) => MAPEL.find((m) => m.id === id) ?? MAPEL[0];

const topikDari = (t) => [t.topik].flat();
const cocok = (t, id) => (id === 'cerita' ? t.cerita : topikDari(t).includes(id));

export function buatSoal(m, id, seed = Math.floor(Math.random() * 2 ** 31)) {
  const t = m.T[id];
  return { template: id, seed, topik: topikDari(t)[0], indikator: t.ind, cerita: t.cerita, ...t.buat(acak(seed)) };
}
export function susunUjian(m, ujianId) {
  const u = m.UJIAN.find((x) => x.id === ujianId), r = acak(Math.random() * 2 ** 31);
  const sudah = new Set();
  return u.nomor.map((calon) => {
    let s;
    do s = buatSoal(m, r.p(calon)); while (sudah.has(s.soal + (s.alt ?? '')));
    sudah.add(s.soal + (s.alt ?? ''));
    return s;
  });
}
export function susunLatihan(m, topikId, jumlah, lvl) {
  const r = acak(Math.random() * 2 ** 31), semua = Object.values(m.T).filter((t) => cocok(t, topikId));
  const pas = semua.filter((t) => !lvl || t.lvl === lvl), kolam = pas.length ? pas : semua;
  const hasil = [], sudah = new Set();
  // Putar semua bentuk soal dulu sebelum mengulang bentuk yang sama.
  for (let antre = []; hasil.length < jumlah;) {
    if (!antre.length) antre = r.kocok(kolam);
    const id = antre.pop().id;
    for (let i = 0; i < 20; i++) {
      const s = buatSoal(m, id);
      if (i < 19 && sudah.has(s.soal + (s.alt ?? ''))) continue;
      sudah.add(s.soal + (s.alt ?? ''));
      hasil.push(s);
      break;
    }
  }
  return hasil;
}
