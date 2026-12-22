// Alat bantu untuk membuat soal: angka acak, pecahan, format Indonesia, dan pilihan ganda.

export function acak(seed) {
  let a = seed >>> 0;
  const f = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const r = {
    i: (lo, hi, step = 1) => lo + step * Math.floor(f() * (Math.floor((hi - lo) / step) + 1)),
    p: (arr) => arr[Math.floor(f() * arr.length)],
    kocok: (arr) => {
      const b = [...arr];
      for (let i = b.length - 1; i > 0; i--) {
        const j = Math.floor(f() * (i + 1));
        [b[i], b[j]] = [b[j], b[i]];
      }
      return b;
    },
    ambil: (arr, n) => r.kocok(arr).slice(0, n),
  };
  return r;
}

export const fpb = (a, b) => (b ? fpb(b, a % b) : Math.abs(a));
export const kpk = (a, b) => (a * b) / fpb(a, b);

// ---- Pecahan ----
export class P {
  constructor(n, d = 1) {
    const g = fpb(n, d) || 1;
    this.n = (d < 0 ? -n : n) / g;
    this.d = Math.abs(d) / g;
  }
  tambah(o) { return new P(this.n * o.d + o.n * this.d, this.d * o.d); }
  kurang(o) { return new P(this.n * o.d - o.n * this.d, this.d * o.d); }
  kali(o) { return new P(this.n * o.n, this.d * o.d); }
  bagi(o) { return new P(this.n * o.d, this.d * o.n); }
  get v() { return this.n / this.d; }
  // {3/4} dan {1 1/2} ditampilkan sebagai pecahan bersusun
  toString() {
    if (this.d === 1) return rb(this.n);
    if (this.n > this.d) return `{${Math.floor(this.n / this.d)} ${this.n % this.d}/${this.d}}`;
    return `{${this.n}/${this.d}}`;
  }
  biasa() { return this.d === 1 ? String(this.n) : `{${this.n}/${this.d}}`; }
}

// ---- Format ----
export function rb(n) {
  const s = String(Math.round(Math.abs(n) * 1e6) / 1e6);
  const [a, b] = s.split('.');
  return (n < 0 ? '−' : '') + a.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (b ? ',' + b : '');
}
export const rp = (n) => 'Rp' + rb(n);
export const jam = (m) => {
  m = ((m % 1440) + 1440) % 1440;
  return String(Math.floor(m / 60)).padStart(2, '0') + '.' + String(m % 60).padStart(2, '0');
};
export const durasi = (m) => {
  const h = Math.floor(m / 60), s = m % 60;
  return [h && `${h} jam`, s && `${s} menit`].filter(Boolean).join(' ');
};

const SATUAN = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan'];
export function terbilang(n) {
  const ratus = (x) => {
    const out = [];
    const h = Math.floor(x / 100), s = x % 100;
    if (h) out.push(h === 1 ? 'seratus' : SATUAN[h] + ' ratus');
    if (s === 10) out.push('sepuluh');
    else if (s === 11) out.push('sebelas');
    else if (s > 11 && s < 20) out.push(SATUAN[s - 10] + ' belas');
    else {
      if (s >= 20) out.push(SATUAN[Math.floor(s / 10)] + ' puluh');
      if (s % 10) out.push(SATUAN[s % 10]);
    }
    return out.join(' ');
  };
  const out = [];
  for (const [v, nama] of [[1e9, 'miliar'], [1e6, 'juta'], [1e3, 'ribu'], [1, '']]) {
    const x = Math.floor(n / v) % 1000;
    if (!x) continue;
    out.push(v === 1000 && x === 1 ? 'seribu' : (ratus(x) + ' ' + nama).trim());
  }
  return out.join(' ');
}

const nilai = (x) => (x instanceof P ? x.v : x);

/**
 * Susun soal pilihan ganda.
 * benar: angka / P (dengan format f) atau teks.
 * salah: [isi, jenis, penjelasan]; jenis = 'konsep' | 'teliti' | 'baca'.
 * Pilihan yang kebetulan sama dengan kunci atau tidak masuk akal dibuang,
 * lalu kekurangannya diisi angka yang berdekatan (langkah).
 */
export function pg(r, { benar, salah, f = String, langkahIsi, maks = Infinity, bulat = true, ...sisa }) {
  const angka = typeof benar !== 'string';
  const ada = [angka ? nilai(benar) : benar];
  const layak = (x) => {
    if (!angka) return !ada.includes(x);
    const v = nilai(x);
    if (!Number.isFinite(v) || v <= 0 || v > maks) return false;
    if (!(x instanceof P) && Math.abs(v * 1000 - Math.round(v * 1000)) > 1e-6) return false; // maksimal 3 angka di belakang koma
    if (bulat && typeof benar === 'number' && Number.isInteger(benar) && !Number.isInteger(v)) return false;
    return ada.every((y) => Math.abs(y - v) > 1e-9);
  };
  const opsi = [];
  const tambah = ([x, k, e]) => {
    if (opsi.length < 3 && layak(x)) {
      ada.push(angka ? nilai(x) : x);
      opsi.push({ t: angka ? f(x) : x, k, e });
    }
  };
  salah.forEach(tambah);
  if (angka) {
    const s = langkahIsi ?? (benar instanceof P ? new P(1, benar.d) : benar >= 1000 ? 10 ** (Math.floor(Math.log10(benar)) - 1) : benar >= 40 ? 10 : 1);
    for (const m of [1, -1, 2, -2, 3, 4, 5]) {
      const x = benar instanceof P
        ? benar.tambah(new P(s.n * m, s.d))
        : Math.round((benar + s * m) * 1e6) / 1e6;
      tambah([x, 'teliti', 'Hasil hitungmu meleset sedikit dari jawaban yang benar. Periksa lagi tiap langkah hitungannya.']);
    }
  }
  if (opsi.length < 3) throw new Error('Pengecoh kurang: ' + sisa.soal);
  const semua = r.kocok([{ t: angka ? f(benar) : benar, benar: true }, ...opsi]);
  return { tipe: 'pg', ...sisa, opsi: semua, kunci: semua.findIndex((o) => o.benar) };
}

export const uraian = (o) => ({ tipe: 'uraian', ...o });

// ---- Memeriksa jawaban isian ----
export function bacaAngka(teks) {
  let s = String(teks ?? '').toLowerCase().replace(/rp\.?/g, '').replace(/−/g, '-').trim();
  const c = s.match(/^(\d+)\s+(\d+)\s*\/\s*(\d+)/);
  if (c) return +c[1] + c[2] / c[3];
  const p = s.match(/^(\d+)\s*\/\s*(\d+)/);
  if (p) return p[1] / p[2];
  const m = s.match(/\d[\d.,]*/);
  if (!m) return NaN;
  s = m[0].replace(/[.,]+$/, '');
  if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, '').replace(',', '.');
  else s = s.replace(',', '.');
  return Number(s);
}
export function bacaJam(teks) {
  const m = String(teks ?? '').match(/(\d{1,2})\s*[.:,]\s*(\d{2})/) || String(teks ?? '').match(/^\s*(\d{1,2})()\s*$/);
  return m ? (+m[1]) * 60 + (+m[2] || 0) : NaN;
}
/** true / false, atau null bila tidak bisa dinilai otomatis (jawaban penjelasan). */
export function cekBagian(b, jawab) {
  if (b.jenis === 'teks') return null;
  if (!String(jawab ?? '').trim()) return false;
  const v = b.jenis === 'jam' ? bacaJam(jawab) : bacaAngka(jawab);
  return Math.abs(v - b.jawab) < 1e-6;
}
