// Penilaian dan analisis pola kesalahan. Aturan nilai ujian mengikuti kunci jawaban sekolah:
// nilai = PG benar × 2 + skor uraian (maks. 20 per soal) × 0,5.
import { cekBagian } from './soal/util.js';

export const JENIS = {
  teliti: { nama: 'Kurang teliti', saran: 'Caramu sudah benar, hitungannya yang meleset. Setelah selesai, hitung sekali lagi dari bawah ke atas, terutama angka nol, koma, dan pinjaman.' },
  konsep: { nama: 'Cara belum tepat', saran: 'Baca lagi langkah penyelesaiannya, lalu coba soal serupa sampai lancar.' },
  baca: { nama: 'Salah baca soal', saran: 'Garis bawahi apa yang DITANYA sebelum menghitung. Setelah dapat hasil, cocokkan dengan pertanyaannya.' },
  kosong: { nama: 'Tidak dijawab', saran: 'Jangan ada nomor yang kosong. Tandai ragu-ragu dan kembali lagi nanti.' },
  lain: { nama: 'Perlu dilihat', saran: 'Bandingkan jawabanmu dengan langkah penyelesaiannya.' },
};

export function nilaiSoal(h, i) {
  const s = h.soal[i], j = h.jawab[i], ai = h.ai?.[i];
  if (s.tipe === 'pg') {
    const benar = j === s.kunci;
    return { benar, kosong: j == null, porsi: benar ? 1 : 0, jenis: benar ? null : j == null ? 'kosong' : ai?.jenis && ai.jenis !== 'tidak_ada' && ai.penilaian !== 'tidak_cukup' ? ai.jenis : s.opsi[j].k };
  }
  const bagian = s.bagian.map((b, k) => (b.jenis === 'teks' ? h.manual?.[i]?.[k] ?? null : cekBagian(b, j?.[k])));
  const otomatis = Math.round((20 * bagian.filter((x) => x === true).length) / bagian.length);
  const skor = Math.max(otomatis, ai?.skor_uraian ?? 0), kosong = !s.bagian.some((_, k) => String(j?.[k] ?? '').trim());
  const benar = skor === 20;
  const belumDinilai = !ai?.penilaian && bagian.some((x, k) => x === null && String(j?.[k] ?? '').trim());
  const menunggu = belumDinilai && !bagian.includes(false); // tinggal jawaban penjelasan yang belum dinilai
  return { benar, kosong, bagian, skor, porsi: skor / 20, menunggu, jenis: benar || menunggu ? null : kosong && !ai?.penilaian ? 'kosong' : ai?.jenis && ai.jenis !== 'tidak_ada' ? ai.jenis : 'lain' };
}

export function ringkas(h) {
  const n = h.soal.map((_, i) => nilaiSoal(h, i));
  const pg = n.filter((_, i) => h.soal[i].tipe === 'pg'), ur = n.filter((_, i) => h.soal[i].tipe !== 'pg');
  const pgBenar = pg.filter((x) => x.benar).length, skorUraian = ur.reduce((a, x) => a + x.skor, 0);
  const nilai = h.mode === 'ujian' ? pgBenar * 2 + skorUraian * 0.5 : (100 * n.reduce((a, x) => a + x.porsi, 0)) / n.length;
  const jenis = {}, topik = {};
  n.forEach((x, i) => {
    if (x.jenis) jenis[x.jenis] = (jenis[x.jenis] ?? 0) + 1;
    const t = (topik[h.soal[i].topik] ??= { benar: 0, dari: 0 });
    t.dari++; t.benar += x.porsi;
  });
  return { nilai: Math.round(nilai * 10) / 10, benar: n.filter((x) => x.benar).length, dari: n.length, pgBenar, pgDari: pg.length, skorUraian, uraianMaks: ur.length * 20, jenis, topik };
}

export const terlaluCepat = (h, i) => !nilaiSoal(h, i).benar && h.jawab[i] != null && (h.waktu?.[i] ?? 99) < 12;

export function jawabanTeks(s, j) {
  if (s.tipe === 'pg') return j == null ? '(tidak dijawab)' : `${'ABCD'[j]}. ${s.opsi[j].t}`;
  return s.bagian.map((b, k) => `${b.tanya.trim()} → ${String(j?.[k] ?? '').trim() || '(kosong)'}${b.satuan && String(j?.[k] ?? '').trim() ? ` ${b.satuan}` : ''}`).join('\n');
}
