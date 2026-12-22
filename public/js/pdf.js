// Laporan PDF: nilai, pola kesalahan, lalu tiap soal dengan coretan dan feedback.
import { gambarCoretan } from './coret.js';
import { JENIS, jawabanTeks, nilaiSoal } from './nilai.js';

// Huruf bawaan PDF tidak punya beberapa simbol, jadi diganti padanannya.
const bersih = (s) => String(s ?? '')
  .replace(/\{(?:(\d+) (?=\d))?([^{}/]+)\/([^{}/]+)\}/g, (_, a, b, c) => (/ /.test(b + c) ? `(${b})/(${c})` : `${a ? a + ' ' : ''}${b}/${c}`))
  .replace(/−/g, '-').replace(/→/g, '->').replace(/≈/g, 'kira-kira').replace(/√/g, 'akar ').replace(/…/g, '...').replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/[–—]/g, '-').replace(/≠/g, 'tidak sama dengan')
  .replace(/[^\n\x20-\x7e\xa0-\xff]/g, '');

async function svgKeKanvas(svg) {
  const g = new Image();
  g.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  await g.decode();
  const c = document.createElement('canvas');
  c.width = g.width * 2; c.height = g.height * 2;
  const x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(g, 0, 0, c.width, c.height);
  return c;
}

export async function buatPdf(h, nama, topikNama) {
  const { jsPDF } = window.jspdf, d = new jsPDF({ unit: 'mm', format: 'a4', compress: true });
  const L = 16, W = 178, BAWAH = 280, r = h.ringkas;
  let y = 18;
  const muat = (t) => { if (y + t > BAWAH) { d.addPage(); y = 18; } };
  const tulis = (s, { uk = 10.5, tebal = false, warna = [29, 43, 83], x = L, w = W, jarak = 2 } = {}) => {
    d.setFontSize(uk);
    const t = uk * 0.47;
    for (const baris of bersih(s).split('\n')) {
      d.setFont('helvetica', tebal ? 'bold' : 'normal');
      for (const b of d.splitTextToSize(baris, w)) { muat(t); d.setFont('helvetica', tebal ? 'bold' : 'normal'); d.setFontSize(uk); d.setTextColor(...warna); d.text(b, x, y); y += t; }
    }
    y += jarak;
  };
  const tinggi = (s, uk = 10.5) => { d.setFont('helvetica', 'bold'); d.setFontSize(uk); return bersih(s).split('\n').reduce((a, b) => a + d.splitTextToSize(b, W).length, 0) * uk * 0.47 + 2; };
  const skala = (c, maksT, maks = 0.2) => Math.min(120 / c.width, maksT / c.height, maks);
  const gambar = (c, maksT, kotak, maks) => {
    const s = skala(c, maksT, maks), w = c.width * s, t = c.height * s;
    muat(t + 3);
    d.addImage(c.toDataURL('image/jpeg', 0.85), 'JPEG', L, y - 2, w, t);
    d.setDrawColor(211, 219, 238); d.setLineWidth(0.3); d.rect(L, y - 2, w, t);
    if (kotak) { d.setDrawColor(200, 32, 47); d.setLineWidth(0.7); d.rect(L + kotak[0] * w, y - 2 + kotak[1] * t, (kotak[2] - kotak[0]) * w, (kotak[3] - kotak[1]) * t); }
    y += t + 4;
  };
  const MERAH = [163, 23, 36], HIJAU = [20, 96, 58], REDUP = [86, 98, 138];

  d.setFillColor(200, 32, 47); d.rect(0, 0, 210, 40, 'F');
  d.setTextColor(255, 255, 255); d.setFont('helvetica', 'bold'); d.setFontSize(18); d.text(bersih(h.judul), L, 16);
  d.setFont('helvetica', 'normal'); d.setFontSize(11);
  d.text(bersih(`${nama || 'Siswa'}  |  ${new Date(h.selesai).toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short' })}`), L, 24);
  d.text(`Lama pengerjaan ${Math.max(1, Math.round(h.lama / 60))} menit`, L, 31);
  d.setFont('helvetica', 'bold'); d.setFontSize(34); d.text(String(r.nilai).replace('.', ','), 194, 25, { align: 'right' });
  y = 50;
  tulis(`Benar ${r.benar} dari ${r.dari} soal.${h.mode === 'ujian' ? ` Pilihan ganda ${r.pgBenar}/${r.pgDari}, uraian ${r.skorUraian}/${r.uraianMaks}.` : ''}`, { tebal: true, uk: 12 });
  const jenis = Object.entries(r.jenis).sort((a, b) => b[1] - a[1]);
  if (jenis.length) {
    tulis('Pola kesalahan', { tebal: true, jarak: 0.5 });
    for (const [k, n] of jenis) tulis(`- ${JENIS[k].nama}: ${n} soal. ${JENIS[k].saran}`, { jarak: 0.5 });
    y += 2;
  }
  tulis('Hasil per materi', { tebal: true, jarak: 0.5 });
  tulis(Object.entries(r.topik).map(([k, t]) => `${topikNama(k)} ${Math.round((100 * t.benar) / t.dari)}%`).join('   |   '), { jarak: 5 });

  for (let i = 0; i < h.soal.length; i++) {
    const s = h.soal[i], n = nilaiSoal(h, i), ai = h.ai?.[i];
    // Soal, gambar, pilihan, jawaban, dan coretannya tidak dipisah ke dua halaman.
    const g = s.gambar && await svgKeKanvas(s.gambar), pilihan = s.opsi?.map((o, k) => `${'ABCD'[k]}. ${o.t}`), opsi = pilihan?.join(bersih(pilihan.join('')).length < 70 ? '        ' : '\n'); // pilihan pendek cukup satu baris
    const c = gambarCoretan(h.coret[i]), tc = c ? c.height * skala(c, 45, 0.1) + 12 : 0;
    muat(Math.min(250, 24 + tc + tinggi(s.soal) + (g ? g.height * skala(g, 48) + 4 : 0) + (opsi ? tinggi(opsi) : 0)));
    d.setDrawColor(211, 219, 238); d.setLineWidth(0.4); d.line(L, y - 3, L + W, y - 3); y += 3;
    tulis(`${i + 1}. ${n.benar ? 'Benar' : s.tipe === 'pg' ? 'Belum benar' : `Skor ${n.skor}/20${n.menunggu ? ' (penjelasan belum dinilai)' : ''}`}${n.jenis ? ` (${JENIS[n.jenis].nama.toLowerCase()})` : ''}`, { tebal: true, uk: 12, warna: n.benar ? HIJAU : MERAH, jarak: 1 });
    tulis(s.soal);
    if (g) gambar(g, 48);
    if (opsi) tulis(opsi, { warna: REDUP });
    tulis(`Jawaban: ${s.tipe === 'pg' ? '' : '\n'}${jawabanTeks(s, h.jawab[i])}`, { tebal: true, warna: n.benar ? HIJAU : MERAH, jarak: 1 });
    if (s.tipe === 'pg' && !n.benar) tulis(`Kunci: ${jawabanTeks(s, s.kunci)}`, { tebal: true, warna: HIJAU, jarak: 1 });
    if (c) { muat(tc); tulis('Coretan:', { warna: REDUP, jarak: 1 }); gambar(c, 45, ai?.kotak, 0.1); }
    if (ai?.penilaian) tulis([ai.pujian, ai.letak_salah && `Letak salahnya: ${ai.letak_salah}`, ai.perbaikan, '(Diperiksa oleh AI, bisa keliru.)'].filter(Boolean).join('\n'));
    if (s.tipe === 'pg' && !n.benar && h.jawab[i] != null) tulis(`Kemungkinan salahnya: ${s.opsi[h.jawab[i]].e}`);
    if (!n.benar) muat(16);
    if (!n.benar) tulis(`Penyelesaian:\n${s.langkah.join('\n')}`, { warna: REDUP });
  }
  const jml = d.getNumberOfPages();
  for (let p = 1; p <= jml; p++) { d.setPage(p); d.setFont('helvetica', 'normal'); d.setFontSize(9); d.setTextColor(...REDUP); d.text(`Jago Soal  |  halaman ${p} dari ${jml}`, 194, 290, { align: 'right' }); }
  const tgl = new Date(h.selesai), dd = (x) => String(x).padStart(2, '0');
  return new File([d.output('blob')], `${bersih(`${h.judul} ${nama ?? ''}`).trim().replace(/[^\w]+/g, '-')}-${tgl.getFullYear()}-${dd(tgl.getMonth() + 1)}-${dd(tgl.getDate())}.pdf`, { type: 'application/pdf' });
}
