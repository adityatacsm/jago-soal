// Kertas coretan. Goresan disimpan sebagai vektor dengan lebar kertas tetap 1000 satuan,
// jadi tetap sama saat tablet diputar. garis = {w: warna, t: tebal, p: [x, y, x, y, ...]}
const LEBAR = 1000, WARNA = ['#1d2b53', '#c8202f', '#1c7a4a'];

function gores(ctx, g) {
  const p = g.p;
  ctx.strokeStyle = WARNA[g.w]; ctx.fillStyle = WARNA[g.w];
  ctx.lineWidth = g.t; ctx.lineCap = ctx.lineJoin = 'round';
  ctx.beginPath();
  if (p.length < 4) { ctx.arc(p[0], p[1], g.t / 1.6, 0, 7); ctx.fill(); return; }
  ctx.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length - 2; i += 2) ctx.quadraticCurveTo(p[i], p[i + 1], (p[i] + p[i + 2]) / 2, (p[i + 1] + p[i + 3]) / 2);
  ctx.lineTo(p.at(-2), p.at(-1));
  ctx.stroke();
}

/** Gambar coretan yang sudah dipotong pas isinya, latar putih. null bila kosong. */
export function gambarCoretan(garis) {
  if (!garis?.length) return null;
  let x1 = 1e9, y1 = 1e9, x2 = 0, y2 = 0;
  for (const g of garis) for (let i = 0; i < g.p.length; i += 2) { x1 = Math.min(x1, g.p[i]); x2 = Math.max(x2, g.p[i]); y1 = Math.min(y1, g.p[i + 1]); y2 = Math.max(y2, g.p[i + 1]); }
  const m = 28, w = Math.max(x2 - x1 + 2 * m, 240), h = Math.max(y2 - y1 + 2 * m, 120), s = Math.min(1, 1600 / h);
  const c = document.createElement('canvas');
  c.width = Math.round(w * s); c.height = Math.round(h * s);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
  ctx.scale(s, s); ctx.translate(m - x1, m - y1);
  garis.forEach((g) => gores(ctx, g));
  return c;
}

const IKON = {
  hapus: '<path d="M7 20h13M4 15l9-10 7 6-8 9H8z"/>', undo: '<path d="M8 5L3 10l5 5M3 10h11a6 6 0 010 12h-3"/>', redo: '<path d="M16 5l5 5-5 5M21 10H10a6 6 0 000 12h3"/>',
  naik: '<path d="M5 15l7-7 7 7"/>', turun: '<path d="M5 9l7 7 7-7"/>',
};
const ikon = (n) => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IKON[n]}</svg>`;

let penAda = false; // begitu stylus dipakai, sentuhan telapak tangan tidak ikut menggores

export class Coret {
  constructor(el, { garis = [], panduan = false, ubah }) {
    this.garis = garis; this.panduan = panduan; this.ubah = ubah;
    this.mundur = []; this.maju = []; this.warna = 0; this.hapus = false; this.jari = new Map();
    el.innerHTML = `<div class="alat" role="toolbar" aria-label="Alat coretan">
      ${WARNA.map((w, i) => `<button data-w="${i}" aria-label="Pena ${['biru', 'merah', 'hijau'][i]}"><i style="background:${w}"></i></button>`).join('')}
      <button data-a="hapus" aria-label="Penghapus">${ikon('hapus')}</button><span></span>
      <button data-a="undo" aria-label="Batalkan">${ikon('undo')}</button><button data-a="redo" aria-label="Ulangi">${ikon('redo')}</button>
      <button data-a="naik" aria-label="Geser kertas ke atas">${ikon('naik')}</button><button data-a="turun" aria-label="Geser kertas ke bawah">${ikon('turun')}</button>
      <button data-a="bersih" class="teks">Bersihkan</button></div><div class="kertas"><canvas aria-label="Kertas coretan"></canvas></div>`;
    this.kertas = el.querySelector('.kertas'); this.kanvas = el.querySelector('canvas'); this.ctx = this.kanvas.getContext('2d');
    this.alat = el.querySelector('.alat');
    this.alat.onclick = (e) => { const b = e.target.closest('button'); if (b) this.tombol(b); };
    const k = this.kanvas;
    k.onpointerdown = (e) => this.turun(e); k.onpointermove = (e) => this.gerak(e);
    k.onpointerup = k.onpointercancel = (e) => this.angkat(e);
    k.oncontextmenu = (e) => e.preventDefault();
    this.amati = new ResizeObserver(() => this.ukur()); this.amati.observe(this.kertas);
    this.ukur(); this.tandai();
  }
  tutup() { this.amati.disconnect(); }
  tombol(b) {
    const a = b.dataset.a;
    if (b.dataset.w) { this.warna = +b.dataset.w; this.hapus = false; }
    else if (a === 'hapus') this.hapus = !this.hapus;
    else if (a === 'undo' && this.mundur.length) { this.maju.push(this.garis); this.garis = this.mundur.pop(); this.selesai(); }
    else if (a === 'redo' && this.maju.length) { this.mundur.push(this.garis); this.garis = this.maju.pop(); this.selesai(); }
    else if (a === 'bersih' && this.garis.length) this.ganti([]);
    else if (a === 'naik' || a === 'turun') {
      if (a === 'turun') this.panjangkan(this.kertas.scrollTop + this.kertas.clientHeight * 1.6);
      this.kertas.scrollBy({ top: (a === 'turun' ? 0.6 : -0.6) * this.kertas.clientHeight });
    }
    this.tandai();
  }
  tandai() {
    for (const b of this.alat.children) {
      if (b.dataset.w) b.setAttribute('aria-pressed', !this.hapus && +b.dataset.w === this.warna);
      if (b.dataset.a === 'hapus') b.setAttribute('aria-pressed', this.hapus);
      if (b.dataset.a === 'undo') b.disabled = !this.mundur.length;
      if (b.dataset.a === 'redo') b.disabled = !this.maju.length;
      if (b.dataset.a === 'bersih') b.disabled = !this.garis.length;
    }
  }
  ganti(baru) { this.mundur.push(this.garis); if (this.mundur.length > 60) this.mundur.shift(); this.maju = []; this.garis = baru; this.selesai(); }
  selesai() { this.lukis(); this.tandai(); this.ubah(this.garis); }
  panjangkan(css) { const h = Math.min(css / this.s, 6000); if (h > this.tinggi) { this.tinggi = h; this.atur(); } }
  ukur() {
    const w = this.kertas.clientWidth;
    if (!w) return;
    this.s = w / LEBAR;
    const isi = this.garis.reduce((a, g) => { for (let i = 1; i < g.p.length; i += 2) a = Math.max(a, g.p[i]); return a; }, 0);
    this.tinggi = Math.max(this.kertas.clientHeight / this.s, isi + 250);
    this.atur();
  }
  atur() {
    const d = Math.min(devicePixelRatio || 1, 2), k = this.kanvas;
    k.style.height = `${Math.floor(this.tinggi * this.s)}px`;
    k.width = Math.round(LEBAR * this.s * d); k.height = Math.round(Math.floor(this.tinggi * this.s) * d);
    this.ctx.setTransform(this.s * d, 0, 0, this.s * d, 0, 0);
    this.lukis();
  }
  lukis() {
    const c = this.ctx;
    c.clearRect(0, 0, LEBAR, this.tinggi);
    c.lineWidth = 1; c.strokeStyle = '#d9e1f2'; c.beginPath();
    for (let x = 40; x < LEBAR; x += 40) { c.moveTo(x, 0); c.lineTo(x, this.tinggi); }
    for (let y = 40; y < this.tinggi; y += 40) { c.moveTo(0, y); c.lineTo(LEBAR, y); }
    c.stroke();
    if (this.panduan) {
      c.font = '600 26px Lexend, sans-serif'; c.fillStyle = '#8b98b8';
      ['Diketahui:', 'Ditanya:', 'Cara:'].forEach((t, i) => c.fillText(t, 14, [34, 194, 314][i]));
    }
    this.garis.forEach((g) => gores(c, g));
  }
  titik(e) { const r = this.kanvas.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / this.s), Math.round((e.clientY - r.top) / this.s)]; }
  turun(e) {
    e.preventDefault();
    if (e.pointerType === 'pen') penAda = true;
    if (e.pointerType === 'mouse' && e.button) return;
    this.kanvas.setPointerCapture(e.pointerId);
    if (e.pointerType === 'touch') {
      this.jari.set(e.pointerId, e.clientY);
      if (penAda || this.jari.size > 1) { if (this.aktif?.jari) { this.garis = this.aktif.awal; this.aktif = null; this.lukis(); } return; } // geser kertas
    }
    if (this.aktif) return;
    this.aktif = { id: e.pointerId, jari: e.pointerType === 'touch', awal: this.garis, g: this.hapus ? null : { w: this.warna, t: 4, p: this.titik(e) } };
    if (this.hapus) this.kikis(e); else gores(this.ctx, this.aktif.g);
  }
  gerak(e) {
    if (this.jari.has(e.pointerId) && this.aktif?.id !== e.pointerId) {
      this.kertas.scrollTop -= (e.clientY - this.jari.get(e.pointerId)) / (penAda ? 1 : this.jari.size);
      this.jari.set(e.pointerId, e.clientY);
      return;
    }
    if (this.aktif?.id !== e.pointerId) return;
    if (this.hapus) return this.kikis(e);
    const p = this.aktif.g.p, c = this.ctx, ev = e.getCoalescedEvents?.() ?? [];
    for (const q of ev.length ? ev : [e]) {
      const [x, y] = this.titik(q), a = p.at(-2), b = p.at(-1);
      if (Math.hypot(x - a, y - b) < 3) continue;
      c.strokeStyle = WARNA[this.warna]; c.lineWidth = 4; c.lineCap = 'round';
      c.beginPath(); c.moveTo(a, b); c.lineTo(x, y); c.stroke();
      p.push(x, y);
    }
  }
  kikis(e) {
    const [x, y] = this.titik(e), sisa = this.garis.filter((g) => {
      for (let i = 0; i < g.p.length; i += 2) {
        const x1 = g.p[i], y1 = g.p[i + 1], x2 = g.p[i + 2] ?? x1, y2 = g.p[i + 3] ?? y1, l = (x2 - x1) ** 2 + (y2 - y1) ** 2;
        const t = l ? Math.max(0, Math.min(1, ((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / l)) : 0;
        if (Math.hypot(x - x1 - t * (x2 - x1), y - y1 - t * (y2 - y1)) < 18) return false;
      }
      return true;
    });
    if (sisa.length !== this.garis.length) { this.garis = sisa; this.lukis(); }
  }
  angkat(e) {
    this.jari.delete(e.pointerId);
    const a = this.aktif;
    if (a?.id !== e.pointerId) return;
    this.aktif = null;
    const baru = a.g ? [...a.awal, a.g] : this.garis;
    this.garis = a.awal;
    if (baru !== a.awal) this.ganti(baru);
    if (a.g) this.panjangkan((Math.max(...a.g.p.filter((_, i) => i % 2)) + 250) * this.s);
  }
}
