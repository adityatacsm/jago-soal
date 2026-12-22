import test from 'node:test';
import assert from 'node:assert/strict';
import { MAPEL, buatSoal, susunUjian, susunLatihan } from '../public/js/soal/index.js';
import { bacaAngka, cekBagian, terbilang, P } from '../public/js/soal/util.js';

const m = MAPEL[0];
for (const id of Object.keys(m.T)) {
  test(`template ${id}: 600 variasi sah`, () => {
    for (let s = 1; s <= 600; s++) {
      const q = buatSoal(m, id, s * 7919), semua = JSON.stringify(q);
      assert.ok(!/NaN|undefined|Infinity|\[object/.test(semua), semua);
      assert.ok(!/\d\.\d{3}\d|,\d{4}/.test(q.soal + (q.opsi ?? []).map((o) => o.t).join(' ')), 'angka janggal: ' + semua);
      if (q.gambar) assert.ok(q.alt);
      if (q.tipe === 'pg') {
        assert.equal(new Set(q.opsi.map((o) => o.t)).size, 4, semua);
        assert.equal(q.opsi.filter((o) => o.benar).length, 1);
        assert.ok(q.opsi[q.kunci].benar);
        for (const o of q.opsi) if (!o.benar) assert.ok(o.e && ['konsep', 'teliti', 'baca'].includes(o.k), semua);
      } else {
        for (const b of q.bagian) if (b.jenis !== 'teks') assert.ok(b.jawab > 0 && (b.jenis === "jam" || Number.isInteger(b.jawab * 4)), semua);
      }
    }
  });
}
test('kunci cocok bila dihitung ulang dari teks soal', () => {
  const n = (s) => s.replace(/\./g, '').match(/\d+/g).map(Number), key = (q) => q.opsi[q.kunci].t;
  for (let s = 1; s < 400; s++) {
    let q = buatSoal(m, 'skala-sebenarnya', s), [, sk, cm] = n(q.soal);
    assert.ok(Math.abs(bacaAngka(key(q)) * 1e5 - sk * cm) < 1e-3, q.soal + key(q));
    q = buatSoal(m, 'skala-cari', s); let [km, p] = n(q.soal);
    assert.equal(n(key(q))[1] * p, km * 1e5);
    q = buatSoal(m, 'skala-peta', s); let [d, , k] = n(q.soal);
    assert.equal(bacaAngka(key(q)) * k, d * 1e5);
    q = buatSoal(m, 'rasio-jumlah', s); let [a, b, j] = n(q.soal);
    assert.equal(bacaAngka(key(q)) * (a + b), a * j);
    q = buatSoal(m, 'rasio-selisih', s); [a, b, j] = n(q.soal);
    assert.equal(bacaAngka(key(q)) * Math.abs(a - b), a * j);
    q = buatSoal(m, 'hitung-kue', s); const [k1, i1, c1, a1] = n(q.soal);
    assert.equal(bacaAngka(key(q)) * a1, k1 * i1 - c1);
    q = buatSoal(m, 'kurang-gudang', s); [a, b] = n(q.soal);
    assert.equal(bacaAngka(key(q)), a - b);
  }
});
test('ujian 25 PG + 5 uraian sesuai kisi-kisi', () => {
  for (const u of m.UJIAN) for (let i = 0; i < 30; i++) {
    const s = susunUjian(m, u.id);
    assert.equal(s.length, 30);
    assert.ok(s.slice(0, 25).every((q) => q.tipe === 'pg') && s.slice(25).every((q) => q.tipe === 'uraian'));
  }
});
test('latihan tersedia untuk semua topik dan tingkat', () => {
  for (const t of m.TOPIK) for (const l of [0, 1, 2, 3]) assert.equal(susunLatihan(m, t.id, 20, l).length, 20);
});
test('membaca jawaban siswa', () => {
  assert.equal(bacaAngka('Rp 105.000'), 105000);
  assert.equal(bacaAngka('2.880 m²'), 2880);
  assert.equal(bacaAngka('4,5'), 4.5);
  assert.equal(bacaAngka('1 1/2 kg'), 1.5);
  assert.equal(bacaAngka('35000'), 35000);
  assert.ok(cekBagian({ jenis: 'jam', jawab: 945 }, '15.45 WIT') && cekBagian({ jenis: 'jam', jawab: 945 }, '15:45'));
  assert.equal(cekBagian({ jenis: 'angka', jawab: 5 }, ''), false);
  assert.equal(cekBagian({ jenis: 'teks' }, 'x'), null);
  assert.equal(terbilang(2405070000), 'dua miliar empat ratus lima juta tujuh puluh ribu');
  assert.equal(String(new P(5, 2).kali(new P(4, 5)).bagi(new P(2, 3))), '3');
});
test('penilaian: ujian, uraian, dan jawaban penjelasan', async () => {
  const { nilaiSoal, ringkas } = await import('../public/js/nilai.js');
  const soal = susunUjian(m, 'atbs1'), isi = (s) => s.tipe === 'pg' ? s.kunci : s.bagian.map((b) => b.jenis === 'teks' ? 'penjelasan' : b.jenis === 'jam' ? `${Math.floor(b.jawab / 60)}.${String(b.jawab % 60).padStart(2, '0')}` : b.jawab.toLocaleString('id-ID'));
  const h = { mode: 'ujian', soal, jawab: soal.map(isi), manual: {}, ai: [] };
  assert.equal(ringkas(h).pgBenar, 25);
  assert.deepEqual(ringkas(h).jenis, {}); // penjelasan yang belum dinilai bukan kesalahan
  h.manual = { 26: { 2: true }, 27: { 2: true } };
  assert.equal(ringkas(h).nilai, 100);
  h.jawab[0] = (soal[0].kunci + 1) % 4; h.jawab[1] = null; h.jawab[29] = ['1', '1', '1', '1'];
  assert.equal(ringkas(h).nilai, 86);
  assert.equal(nilaiSoal(h, 1).jenis, 'kosong');
  h.ai[29] = { penilaian: 'ada_kesalahan', jenis: 'teliti', skor_uraian: 15 };
  assert.equal(ringkas(h).nilai, 93.5);
  assert.equal(nilaiSoal(h, 29).jenis, 'teliti');
});
