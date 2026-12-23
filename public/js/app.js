import { Coret, gambarCoretan } from './coret.js';
import { apiLokal } from './lokal.js';
import { JENIS, jawabanTeks, nilaiSoal, ringkas, terlaluCepat } from './nilai.js';
import { buatPdf } from './pdf.js';
import { buatSoal, mapel, susunLatihan, susunUjian } from './soal/index.js';

const $ = (s, el = document) => el.querySelector(s), app = $('#app'), dialog = $('#dialog');
const M = mapel('matematika');
const namaTopik = (id) => M.TOPIK.find((t) => t.id === id)?.nama ?? id;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
/** Teks soal → HTML; {3/4} dan {1 1/2} menjadi pecahan bersusun. */
const fmt = (s) => esc(s).replace(/\{(?:(\d+) (?=\d))?([^{}/]+)\/([^{}/]+)\}/g, (_, a, b, c) => `<span class="fc">${a ?? ''}<span class="f"><span>${b}</span><span>${c}</span></span></span>`);
const waktu = (d) => { const h = Math.floor(d / 3600), m = Math.floor(d / 60) % 60, s = d % 60; return [h, m, s].slice(h ? 0 : 1).map((x) => String(x).padStart(2, '0')).join(':'); };
const tanggal = (t) => new Date(t).toLocaleString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
const koma = (x) => String(x).replace('.', ',');
let atur = {}, aiAktif = false, aiAda = false, bersihkan = () => {};

const WEB = 'web' in document.documentElement.dataset; // versi web: tanpa server sendiri
async function api(url, method = 'GET', isi) {
  if (WEB) return apiLokal(url, method, isi);
  const r = await fetch(url, { method, headers: isi ? { 'content-type': 'application/json' } : {}, body: isi && JSON.stringify(isi) }).catch(() => { throw new Error('Tidak tersambung ke komputer. Pastikan server menyala dan Wi-Fi sama.'); });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.pesan || 'Ada gangguan. Coba lagi.');
  return j;
}
let tPesan;
function pesan(s) { const p = $('#pesan'); p.textContent = s; p.classList.add('ada'); clearTimeout(tPesan); tPesan = setTimeout(() => p.classList.remove('ada'), 4000); }
function buka(html) { dialog.innerHTML = html; if (!dialog.open) dialog.showModal(); dialog.querySelectorAll('[data-tutup]').forEach((b) => { b.onclick = () => dialog.close(); }); }

/* ===== Pekerjaan yang sedang berjalan (tersimpan di tablet) ===== */
const KUNCI = 'jagosoal:kerja';
const muatKerja = () => { try { return JSON.parse(localStorage.getItem(KUNCI)); } catch { return null; } };
let sudahPeringat = false;
function simpanKerja(k) {
  try { localStorage.setItem(KUNCI, JSON.stringify(k)); } catch { if (!sudahPeringat) pesan('Memori tablet penuh. Jangan tutup halaman ini sebelum selesai.'); sudahPeringat = true; }
}
function mulai(mode, judul, soal, menit) {
  const n = soal.length, kosong = (v) => Array.from({ length: n }, v);
  simpanKerja({ id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`, mapel: M.id, mode, judul, soal, menit, mulai: Date.now(), lama: 0, idx: 0, jawab: kosong(() => null), coret: kosong(() => []), ragu: kosong(() => false), waktu: kosong(() => 0) });
  if (location.hash === '#kerja') tampil(); else location.hash = '#kerja';
}
/** Jangan menimpa pekerjaan yang belum selesai tanpa bertanya. */
function mulaiAman(fn) {
  const k = muatKerja();
  if (!k) return fn();
  buka(`<h2>Masih ada yang belum selesai</h2><p>${esc(k.judul)} belum kamu selesaikan. Kalau mulai yang baru, jawaban itu hilang.</p><div class="kaki"><button class="tb" id="baru">Mulai yang baru</button><a class="tb utama" href="#kerja" id="terus">Lanjutkan yang tadi</a></div>`);
  $('#baru').onclick = () => { dialog.close(); fn(); };
  $('#terus').onclick = () => dialog.close();
}

/* ===== Beranda ===== */
async function beranda() {
  const k = muatKerja();
  app.innerHTML = `<header class="atas"><div class="lebar">
    <div class="baris"><span class="merek">Jago Soal ${esc(M.nama)}</span><button class="tb kecil" id="atur">Pengaturan</button></div>
    <h1>${atur.nama ? `Halo, ${esc(atur.nama)}! ` : ''}Mau latihan apa hari ini?</h1>
    ${k ? `<div class="lanjut"><p>${esc(k.judul)}: sudah dijawab ${k.jawab.filter(terisi).length} dari ${k.soal.length} soal.</p><a class="tb kecil" style="color:inherit;border-color:currentColor" href="#kerja">Lanjutkan</a></div>` : ''}
    <div class="ujian">${M.UJIAN.map((u) => `<button data-u="${u.id}"><b>${esc(u.nama)}</b><span>${esc(u.ket)}</span><i>25 pilihan ganda, 5 uraian, ${u.menit} menit</i></button>`).join('')}</div>
  </div></header>
  <div class="lebar"><section class="bagian"><h2>Latihan per materi</h2><p>Yang berwarna kuning perlu lebih sering dilatih.</p>
    <div class="topik">${M.TOPIK.map((t) => `<button data-t="${t.id}" class="${t.fokus ? 'fokus' : ''}"><b>${esc(t.nama)}</b><span>${esc(t.ket)}</span></button>`).join('')}</div></section>
  <section class="bagian"><h2>Hasil latihan</h2>${WEB ? '<p>Tersimpan di perangkat ini saja. Kirim PDF-nya kalau ingin disimpan orang tua.</p>' : ''}<div id="riwayat"><p class="kosong">Memuat…</p></div></section></div>`;
  $('#atur').onclick = pengaturan;
  app.querySelectorAll('[data-u]').forEach((b) => { b.onclick = () => siapUjian(b.dataset.u); });
  app.querySelectorAll('[data-t]').forEach((b) => { b.onclick = () => siapLatihan(b.dataset.t); });
  const el = $('#riwayat');
  try {
    const d = await api('/api/hasil');
    el.innerHTML = d.length ? `<ul class="riwayat">${d.map((h) => {
      const j = Object.entries(h.ringkas.jenis).sort((a, b) => b[1] - a[1])[0];
      return `<li><a href="#hasil/${esc(h.id)}"><strong>${koma(h.ringkas.nilai)}</strong><span>${esc(h.judul)}<small>${tanggal(h.selesai)}</small></span><small>${j ? `Terbanyak: ${JENIS[j[0]].nama.toLowerCase()} (${j[1]})` : 'Semua benar'}</small></a></li>`;
    }).join('')}</ul>` : '<p class="kosong">Belum ada. Hasil latihanmu akan muncul di sini.</p>';
  } catch (e) { el.innerHTML = `<p class="kosong">${esc(e.message)}</p>`; }
}
function siapUjian(id) {
  const u = M.UJIAN.find((x) => x.id === id);
  buka(`<h2>${esc(u.nama)}</h2><p>25 pilihan ganda dan 5 uraian dalam ${u.menit} menit. Soalnya baru setiap kali mulai.</p><p>Baca soal dengan teliti, tulis hitunganmu di kertas coretan, dan periksa lagi sebelum selesai.</p><div class="kaki"><button class="tb" data-tutup>Batal</button><button class="tb utama" id="ya">Mulai ujian</button></div>`);
  $('#ya').onclick = () => { dialog.close(); mulaiAman(() => mulai('ujian', u.nama, susunUjian(M, id), u.menit)); };
}
function siapLatihan(id) {
  const t = M.TOPIK.find((x) => x.id === id), pil = (n, j, d, a) => `<fieldset class="pil"><legend>${j}</legend>${d.map(([v, l]) => `<label><input type="radio" name="${n}" value="${v}" ${v === a ? 'checked' : ''}><span>${l}</span></label>`).join('')}</fieldset>`;
  buka(`<h2>Latihan ${esc(t.nama)}</h2><p>${esc(t.ket)}.</p><form>${pil('n', 'Banyak soal', [[5, '5'], [10, '10'], [15, '15'], [20, '20']], 10)}${pil('l', 'Tingkat', [[0, 'Campur'], [1, 'Mudah'], [2, 'Sedang'], [3, 'Sulit']], 0)}<div class="kaki"><button type="button" class="tb" data-tutup>Batal</button><button class="tb utama">Mulai latihan</button></div></form>`);
  $('form', dialog).onsubmit = (e) => {
    e.preventDefault();
    const f = new FormData(e.target); dialog.close();
    mulaiAman(() => mulai('latihan', `Latihan ${t.nama}`, susunLatihan(M, id, +f.get('n'), +f.get('l'))));
  };
}
const IZIN = 'Bila aktif, gambar coretan, soal, dan jawaban dikirim ke Groq, layanan AI di luar Indonesia. Nama, nomor WhatsApp, dan email tidak dikirim. Jangan menulis nama atau sekolah di kertas coretan.';
const cekAi = () => api('/api/status').then((s) => { aiAktif = s.ai; aiAda = Boolean(s.ada); });
/** Tautan undangan …/#kode/XXXX: orang tua menyetujui sekali, lalu kodenya tersimpan. */
function undangan(kode) {
  history.replaceState(null, '', location.pathname);
  if (!aiAda || aiAktif) return;
  buka(`<h2>Aktifkan pemeriksa coretan?</h2><p>Untuk orang tua: AI bisa membaca coretan anak dan menunjukkan langkah yang salah.</p><p>${IZIN}</p><div class="kaki"><button class="tb" data-tutup>Tidak sekarang</button><button class="tb utama" id="ya">Saya orang tua, aktifkan</button></div>`);
  $('#ya').onclick = async () => { try { atur = await api('/api/pengaturan', 'PUT', { ...atur, kode }); await cekAi(); dialog.close(); pesan('Pemeriksa coretan aktif'); } catch (x) { pesan(x.message); } };
}
function pengaturan() {
  buka(`<h2>Pengaturan</h2><form><label>Nama anak<input name="nama" value="${esc(atur.nama)}" autocomplete="off" maxlength="60"></label><label>Nomor WhatsApp orang tua<input name="wa" inputmode="tel" placeholder="0812…" value="${esc(atur.wa)}"></label><label>Email orang tua<input name="email" type="email" value="${esc(atur.email)}"></label>${aiAda ? `<label>Kode akses pemeriksa AI<input name="kode" value="${esc(atur.kode)}" autocomplete="off" autocapitalize="characters" maxlength="40"></label><p>${IZIN}</p>` : ''}<p>Pemeriksa coretan: <b>${aiAktif ? 'aktif' : 'belum aktif'}</b>${aiAktif ? '' : WEB ? (aiAda ? '. Isi kode akses untuk mengaktifkannya.' : '. Coretan disimpan tetapi tidak diperiksa AI.') : '. Cara mengaktifkannya ada di README.'}</p><div class="kaki"><button type="button" class="tb" data-tutup>Batal</button><button class="tb utama">Simpan</button></div></form>`);
  $('form', dialog).onsubmit = async (e) => {
    e.preventDefault();
    try { atur = await api('/api/pengaturan', 'PUT', Object.fromEntries(new FormData(e.target))); await cekAi(); dialog.close(); pesan('Pengaturan disimpan'); tampil(); } catch (x) { pesan(x.message); }
  };
}

/* ===== Mengerjakan soal ===== */
const terisi = (j) => (Array.isArray(j) ? j.some((x) => String(x ?? '').trim()) : j != null);
function kerjakan() {
  const k = muatKerja();
  if (!k) { location.replace('#'); return; }
  let terbuka = localStorage.getItem('jagosoal:papan') === '1', papan = null, selesaiKah = false;
  app.innerHTML = `<div class="kerja"><div class="palang"><button class="tb kecil" id="keluar">Keluar</button><b>${esc(k.judul)}</b><time></time><button class="tb kecil" id="selesai">Selesai</button></div>
    <nav class="nomor" aria-label="Nomor soal"></nav><div class="ruang"><section class="soal"></section><section class="papan" aria-label="Coretan"></section></div>
    <div class="bawah"><button class="tb" id="mundur">Sebelumnya</button><div><button class="tb" id="ragu">Ragu-ragu</button><button class="tb coret" id="coret"></button></div><button class="tb utama" id="maju"></button></div></div>`;
  const akar = $('.kerja'), nav = $('.nomor'), el = $('.soal'), jam = $('time', akar);
  const simpan = () => { if (!selesaiKah) simpanKerja(k); };
  const tandaNomor = () => { [...nav.children].forEach((b, i) => { b.className = k.ragu[i] ? 'ragu' : terisi(k.jawab[i]) ? 'isi' : ''; if (i === k.idx) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }); };
  const tombolCoret = () => { $('#coret').textContent = terbuka ? 'Tutup coretan' : k.coret[k.idx].length ? 'Lihat coretan' : 'Coret-coretan'; };
  nav.innerHTML = k.soal.map((_, i) => `<button aria-label="Soal ${i + 1}">${i + 1}</button>`).join('');
  [...nav.children].forEach((b, i) => { b.onclick = () => pindah(i); });

  function pasangPapan() {
    papan?.tutup(); papan = null; akar.classList.toggle('buka', terbuka);
    if (terbuka) { const i = k.idx; papan = new Coret($('.papan'), { garis: k.coret[i], panduan: k.soal[i].cerita, ubah: (g) => { k.coret[i] = g; simpan(); } }); }
    tombolCoret();
  }
  function pindah(i) {
    k.idx = i; simpan();
    const s = k.soal[i];
    el.innerHTML = `<h2>Soal ${i + 1} dari ${k.soal.length}</h2><div class="teks-soal">${fmt(s.soal)}</div>${s.gambar ? `<div class="gambar" role="img" aria-label="${esc(s.alt)}">${s.gambar}</div>` : ''}${s.tipe === 'pg'
      ? `<div class="opsi" role="radiogroup" aria-label="Pilihan jawaban">${s.opsi.map((o, j) => `<button role="radio" aria-checked="${k.jawab[i] === j}"><b>${'ABCD'[j]}</b><span>${fmt(o.t)}</span></button>`).join('')}</div>`
      : `<div class="isian">${s.bagian.map((b, j) => b.jenis === 'teks' ? `<label>${fmt(b.tanya)}<textarea rows="3" data-j="${j}">${esc(k.jawab[i]?.[j])}</textarea></label>` : `<label>${fmt(b.tanya)}<span><input data-j="${j}" autocomplete="off" inputmode="${b.jenis === 'jam' ? 'text' : 'decimal'}" placeholder="${b.jenis === 'jam' ? 'contoh: 13.30' : ''}" value="${esc(k.jawab[i]?.[j])}">${esc(b.satuan)}</span></label>`).join('')}</div>`}`;
    el.scrollTop = 0;
    el.querySelectorAll('[role=radio]').forEach((b, j) => { b.onclick = () => { k.jawab[i] = j; simpan(); tandaNomor(); el.querySelectorAll('[role=radio]').forEach((x, y) => x.setAttribute('aria-checked', y === j)); }; });
    el.querySelectorAll('[data-j]').forEach((inp) => { inp.oninput = () => { (k.jawab[i] ??= s.bagian.map(() => ''))[+inp.dataset.j] = inp.value; simpan(); tandaNomor(); }; });
    $('#mundur').disabled = !i;
    $('#maju').textContent = i === k.soal.length - 1 ? 'Selesai' : 'Berikutnya';
    $('#ragu').setAttribute('aria-pressed', k.ragu[i]);
    tandaNomor(); pasangPapan();
    nav.scrollTo({ left: nav.children[i].offsetLeft - nav.clientWidth / 2 });
  }
  $('#mundur').onclick = () => pindah(k.idx - 1);
  $('#maju').onclick = () => (k.idx === k.soal.length - 1 ? tanyaSelesai() : pindah(k.idx + 1));
  $('#ragu').onclick = (e) => { k.ragu[k.idx] = !k.ragu[k.idx]; e.currentTarget.setAttribute('aria-pressed', k.ragu[k.idx]); simpan(); tandaNomor(); };
  $('#coret').onclick = () => { terbuka = !terbuka; localStorage.setItem('jagosoal:papan', terbuka ? '1' : '0'); pasangPapan(); };
  $('#keluar').onclick = () => { location.hash = '#'; };
  $('#selesai').onclick = tanyaSelesai;

  function tanyaSelesai() {
    const no = (f) => k.soal.map((_, i) => i).filter(f), kosong = no((i) => !terisi(k.jawab[i])), ragu = no((i) => k.ragu[i]), cepat = no((i) => terisi(k.jawab[i]) && k.waktu[i] < 12 && !k.coret[i].length);
    const daftar = (j, a) => (a.length ? `<p><b>${j}</b></p><div class="nomor" style="flex-wrap:wrap;padding:0 0 12px;border:0">${a.map((i) => `<button data-i="${i}" aria-label="Ke soal ${i + 1}">${i + 1}</button>`).join('')}</div>` : '');
    buka(`<h2>Sudah diperiksa lagi?</h2>${kosong.length + ragu.length + cepat.length ? '<p>Ketuk nomornya untuk kembali ke soal itu.</p>' : '<p>Semua soal sudah terjawab. Kalau masih ada waktu, hitung ulang satu atau dua soal.</p>'}${daftar('Belum dijawab', kosong)}${daftar('Masih ragu-ragu', ragu)}${daftar('Dijawab sangat cepat tanpa coretan', cepat)}<div class="kaki"><button class="tb" data-tutup>Periksa lagi</button><button class="tb utama" id="kumpul">Kumpulkan</button></div>`);
    dialog.querySelectorAll('[data-i]').forEach((b) => { b.onclick = () => { dialog.close(); pindah(+b.dataset.i); }; });
    $('#kumpul').onclick = kumpul;
  }
  async function kumpul() {
    const tb = $('#kumpul'); if (tb) tb.disabled = true;
    const h = { ...k, selesai: Date.now(), ai: k.soal.map(() => null), manual: {} };
    delete h.idx; h.ringkas = ringkas(h);
    try {
      await api(`/api/hasil/${h.id}`, 'PUT', h);
      selesaiKah = true; clearInterval(detak);
      localStorage.removeItem(KUNCI);
      if (aiAktif) localStorage.setItem('jagosoal:periksa', h.id);
      dialog.close(); location.hash = `#hasil/${h.id}`;
    } catch (e) { pesan(`${e.message} Jawabanmu masih aman di tablet.`); if (tb) tb.disabled = false; }
  }
  const total = k.menit * 60;
  const tik = () => {
    jam.textContent = waktu(k.menit ? Math.max(0, total - k.lama) : k.lama);
    jam.className = k.menit && total - k.lama < 600 ? 'mepet' : '';
  };
  let habis = false;
  const detak = setInterval(() => {
    if (document.hidden) return;
    k.lama++; k.waktu[k.idx]++; tik();
    if (k.lama % 10 === 0) simpan();
    if (k.menit && k.lama >= total && !habis) { habis = true; simpan(); buka('<h2>Waktu habis</h2><p>Kerja bagus sudah sampai sini. Kumpulkan jawabanmu untuk melihat hasilnya.</p><div class="kaki"><button class="tb utama" id="kumpul">Kumpulkan</button></div>'); dialog.oncancel = (e) => e.preventDefault(); $('#kumpul').onclick = kumpul; }
  }, 1000);
  bersihkan = () => { clearInterval(detak); papan?.tutup(); simpan(); dialog.oncancel = null; if (dialog.open) dialog.close(); };
  tik(); pindah(Math.min(k.idx, k.soal.length - 1));
}

/* ===== Hasil dan ulasan ===== */
async function hasil(id) {
  app.innerHTML = '<p class="muat">Memuat hasil…</p>';
  let h, aktif = true, saring = 'semua';
  bersihkan = () => { aktif = false; if (dialog.open) dialog.close(); };
  try { h = await api(`/api/hasil/${id}`); } catch (e) { app.innerHTML = `<p class="muat">${esc(e.message)}<br><br><a class="tb" href="#">Ke beranda</a></p>`; return; }
  if (!aktif) return;
  h.manual ??= {};
  const perlu = (i) => h.coret[i]?.length || (h.soal[i].tipe === 'uraian' && terisi(h.jawab[i]));
  const antre = new Set(); // nomor yang sedang/akan diperiksa AI
  let simpanan = Promise.resolve();
  const simpan = () => { h.ringkas = ringkas(h); simpanan = simpanan.then(() => api(`/api/hasil/${id}`, 'PUT', h)).catch((e) => pesan(e.message)); return simpanan; };

  function kepala() {
    const r = (h.ringkas = ringkas(h)), jenis = Object.entries(r.jenis).sort((a, b) => b[1] - a[1]), mx = jenis[0]?.[1];
    const belum = h.soal.map((_, i) => i).filter((i) => perlu(i) && !h.ai[i]?.penilaian);
    $('#kepala').innerHTML = `<header class="rapor"><div class="lebar"><a href="#">Ke beranda</a><div class="isi"><div class="angka">${koma(r.nilai)}</div><div><h1>${esc(h.judul)}</h1><p>${tanggal(h.selesai)}, ${Math.max(1, Math.round(h.lama / 60))} menit</p><p>Benar ${r.benar} dari ${r.dari} soal${h.mode === 'ujian' ? `. Pilihan ganda ${r.pgBenar}/${r.pgDari}, uraian ${r.skorUraian}/${r.uraianMaks}` : ''}</p>
      <div class="aksi"><button class="tb utama" id="kirim" ${antre.size ? 'disabled' : ''}>Kirim hasil</button>${aiAktif && belum.length ? `<button class="tb" id="semua" ${antre.size ? 'disabled' : ''}>${antre.size ? `Memeriksa coretan, sisa ${antre.size}…` : `Periksa ${belum.length} coretan`}</button>` : ''}</div>
      ${!WEB && !aiAktif && belum.length ? '<p style="margin-top:12px">Coretan tersimpan, tetapi pemeriksa coretan belum aktif. Minta orang tua melihat README.</p>' : ''}</div></div></div></header>
    <div class="lebar dua"><section><h2>Pola kesalahan</h2>${jenis.length ? jenis.map(([k, n]) => `<div class="bar"><span>${JENIS[k].nama}</span><i style="--p:${(100 * n) / mx}%;--w:var(--merah)"></i><span>${n} soal</span></div>`).join('') + `<p class="saran">${JENIS[jenis[0][0]].saran}</p>` : '<p>Tidak ada kesalahan. Hebat!</p>'}</section>
    <section><h2>Hasil per materi</h2>${Object.entries(r.topik).map(([k, t]) => { const p = Math.round((100 * t.benar) / t.dari); return `<div class="bar"><span>${esc(namaTopik(k))}</span><i style="--p:${p}%"></i><span>${p}%</span></div>`; }).join('')}</section></div>`;
    $('#kirim').onclick = () => kirim(h);
    if ($('#semua')) $('#semua').onclick = () => periksaBanyak(belum);
  }
  function kartu(i) {
    const s = h.soal[i], j = h.jawab[i], n = nilaiSoal(h, i), ai = h.ai[i], el = document.createElement('article');
    el.className = 'ulas'; el.id = `soal-${i}`; el.hidden = saring === 'salah' && n.benar;
    const kiri = `<div><div class="teks-soal">${fmt(s.soal)}</div>${s.gambar ? `<div class="gambar">${s.gambar}</div>` : ''}${s.tipe === 'pg'
      ? `<div class="opsi">${s.opsi.map((o, x) => `<div class="${x === s.kunci ? 'kunci' : x === j ? 'pilih' : ''}"><b>${'ABCD'[x]}</b><span>${fmt(o.t)}</span>${x === s.kunci ? `<small>${x === j ? 'Jawabanmu, benar' : 'Kunci'}</small>` : x === j ? '<small>Jawabanmu</small>' : ''}</div>`).join('')}</div>`
      : `<ul class="jawab-bagian">${s.bagian.map((b, x) => { const v = n.bagian[x], isi = String(j?.[x] ?? '').trim(); return `<li class="${v === true ? 'ok' : v === false ? 'no' : ''}">${fmt(b.tanya)}<br><b>${isi ? esc(isi) + (b.satuan ? ` ${esc(b.satuan)}` : '') : '(kosong)'}</b>${b.jenis === 'teks' ? `<br><small>Contoh jawaban: ${esc(b.contoh)}</small>${isi && !ai?.penilaian ? `<br><button class="tb kecil" data-m="${x}">${v ? 'Batalkan nilai benar' : 'Orang tua: nilai benar'}</button>` : ''}` : ''}</li>`; }).join('')}</ul>`}</div>`;
    let fb = '';
    if (antre.has(i)) fb += '<div class="blok"><p>AI sedang memeriksa coretanmu…</p></div>';
    else if (ai?.penilaian) fb += `<div class="blok ${ai.penilaian === 'ada_kesalahan' ? 'no' : ai.penilaian === 'cara_benar' ? 'ok' : ''}"><h4>Feedback dari AI</h4>${ai.pujian ? `<p>${esc(ai.pujian)}</p>` : ''}${ai.letak_salah ? `<p><b>Letak salahnya:</b> ${esc(ai.letak_salah)}</p>` : ''}${ai.perbaikan ? `<p>${esc(ai.perbaikan)}</p>` : ''}<p><small>Diperiksa oleh AI, bukan guru. AI bisa keliru. Kalau ragu, tanyakan ke orang tua atau guru.</small></p></div>`;
    else if (ai?.gagal) fb += `<div class="blok"><p>${esc(ai.gagal)}</p></div>`;
    if (s.tipe === 'pg' && !n.benar && j != null) fb += `<div class="blok no"><h4>Kemungkinan salahnya</h4><p>${fmt(s.opsi[j].e)}</p></div>`;
    if (terlaluCepat(h, i)) fb += `<div class="blok"><p>Soal ini kamu jawab dalam ${h.waktu[i]} detik. Coba baca soalnya dua kali.</p></div>`;
    el.innerHTML = `<header><h3>Soal ${i + 1}</h3><span class="tanda">${esc(namaTopik(s.topik))}</span>${n.jenis ? `<span class="tanda no">${JENIS[n.jenis].nama}</span>` : ''}<span class="tanda ${n.benar ? 'ok' : n.menunggu ? '' : 'no'}">${s.tipe === 'pg' ? (n.benar ? 'Benar' : 'Belum benar') : `Skor ${n.skor}/20${n.menunggu ? ', penjelasan belum dinilai' : ''}`}</span></header>${kiri}
      <div><div data-foto></div>${fb}<div class="blok"><h4>Langkah penyelesaian</h4>${s.langkah.map((l) => `<p>${fmt(l)}</p>`).join('')}${s.ingat ? `<p><b>${esc(s.ingat)}</b></p>` : ''}</div>
      <div class="aksi" style="margin:0">${aiAktif && perlu(i) && !antre.has(i) ? `<button class="tb kecil" data-ai>${ai?.penilaian ? 'Periksa ulang' : 'Periksa coretan'}</button>` : ''}${n.benar ? '' : '<button class="tb kecil" data-serupa>Latih 5 soal serupa</button>'}</div></div>`;
    el.querySelectorAll('.aksi .tb').forEach((b) => { b.style.borderColor = 'var(--tinta)'; });
    const c = gambarCoretan(h.coret[i]);
    if (c) {
      const f = $('[data-foto]', el); f.className = 'foto'; f.append(c); c.setAttribute('aria-label', 'Coretanmu');
      if (ai?.kotak) { const [a, b, x, y] = ai.kotak, u = document.createElement('u'); u.style.cssText = `left:${a * 100}%;top:${b * 100}%;width:${(x - a) * 100}%;height:${(y - b) * 100}%`; f.append(u); }
    }
    el.querySelectorAll('[data-m]').forEach((b) => { b.onclick = () => { const m = (h.manual[i] ??= {}); m[b.dataset.m] = !m[b.dataset.m]; simpan(); segar(i); }; });
    const pa = $('[data-ai]', el); if (pa) pa.onclick = () => periksaBanyak([i]);
    const se = $('[data-serupa]', el); if (se) se.onclick = () => mulaiAman(() => mulai('latihan', `Latihan ${namaTopik(s.topik)}`, Array.from({ length: 5 }, () => buatSoal(M, s.template))));
    return el;
  }
  const segar = (i) => { if (!aktif) return; $(`#soal-${i}`)?.replaceWith(kartu(i)); kepala(); };

  async function periksaSatu(i) {
    const s = h.soal[i], c = gambarCoretan(h.coret[i]);
    try {
      h.ai[i] = await api('/api/periksa', 'POST', {
        soal: { tipe: s.tipe, soal: s.soal, alt: s.alt, opsi: s.opsi?.map((o) => ({ t: o.t })), kunci: s.kunci, langkah: s.langkah, kunciBagian: s.bagian?.map((b) => `${b.tanya.trim()} ${b.jenis === 'teks' ? b.contoh : b.jenis === 'jam' ? '(lihat pembahasan)' : `${b.jawab} ${b.satuan}`}`) },
        jawaban: jawabanTeks(s, h.jawab[i]), gambar: c && { data: c.toDataURL('image/png').split(',')[1], w: c.width, h: c.height },
      });
    } catch (e) { if (!h.ai[i]?.penilaian) h.ai[i] = { gagal: e.message }; else pesan(e.message); }
    antre.delete(i); await simpan(); segar(i);
  }
  async function periksaBanyak(daftar) {
    const baru = daftar.filter((i) => !antre.has(i));
    baru.forEach((i) => antre.add(i)); baru.forEach(segar);
    const giliran = [...baru];
    await Promise.all((WEB ? [1] : [1, 2, 3]).map(async () => { while (giliran.length && aktif) await periksaSatu(giliran.shift()); }));
  }

  app.innerHTML = `<div id="kepala"></div><div class="lebar"><div class="saring"><h2>Ulasan tiap soal</h2><button class="tb kecil" data-s="semua" aria-pressed="true">Semua</button><button class="tb kecil" data-s="salah" aria-pressed="false">Yang salah saja</button></div><div id="daftar"></div><div style="padding:24px 0 60px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px"><a class="tb" href="#">Ke beranda</a><button class="tb kecil" id="buang">Hapus hasil ini</button></div></div>`;
  kepala(); $('#daftar').append(...h.soal.map((_, i) => kartu(i)));
  app.querySelectorAll('[data-s]').forEach((b) => { b.onclick = () => { saring = b.dataset.s; app.querySelectorAll('[data-s]').forEach((x) => x.setAttribute('aria-pressed', x === b)); h.soal.forEach((_, i) => { $(`#soal-${i}`).hidden = saring === 'salah' && nilaiSoal(h, i).benar; }); }; });
  $('#buang').onclick = () => {
    buka('<h2>Hapus hasil ini?</h2><p>Nilai, coretan, dan feedbacknya akan hilang dan tidak bisa dikembalikan.</p><div class="kaki"><button class="tb" data-tutup>Batal</button><button class="tb utama" id="ya">Hapus</button></div>');
    $('#ya').onclick = async () => { try { await api(`/api/hasil/${id}`, 'DELETE'); dialog.close(); location.hash = '#'; } catch (e) { pesan(e.message); } };
  };
  scrollTo(0, 0);
  if (aiAktif && localStorage.getItem('jagosoal:periksa') === id) {
    await periksaBanyak(h.soal.map((_, i) => i).filter((i) => perlu(i) && !h.ai[i]?.penilaian).sort((a, b) => nilaiSoal(h, a).benar - nilaiSoal(h, b).benar)); // yang salah dulu, kalau-kalau jatah AI habis
    if (aktif) localStorage.removeItem('jagosoal:periksa');
  }
}

/* ===== Kirim PDF ===== */
async function kirim(h) {
  buka('<h2>Kirim hasil</h2><p>Menyiapkan PDF…</p>');
  let file;
  try { file = await buatPdf(h, atur.nama, namaTopik); } catch (e) { console.error(e); buka('<h2>Kirim hasil</h2><p>PDF gagal dibuat. Coba lagi.</p><div class="kaki"><button class="tb" data-tutup>Tutup</button></div>'); return; }
  if (!dialog.open) return;
  const r = h.ringkas, judul = `Hasil ${h.judul}${atur.nama ? ` - ${atur.nama}` : ''}`, isi = `${judul}\nNilai: ${koma(r.nilai)} (benar ${r.benar} dari ${r.dari} soal)\n${Object.entries(r.jenis).map(([k, n]) => `${JENIS[k].nama}: ${n} soal`).join('\n')}`.trim();
  const bisa = Boolean(navigator.canShare?.({ files: [file] })), url = URL.createObjectURL(file), wa = (atur.wa ?? '').replace(/^0/, '62');
  const unduh = () => { const a = document.createElement('a'); a.href = url; a.download = file.name; a.click(); };
  buka(`<h2>Kirim hasil</h2><p>${esc(file.name)} (${Math.max(1, Math.round(file.size / 1024))} KB) sudah siap.</p><p>${bisa ? 'Pilih WhatsApp atau Gmail di daftar yang muncul. PDF-nya langsung terlampir.' : 'PDF akan tersimpan di folder Unduhan dulu, lalu lampirkan lewat ikon klip di WhatsApp atau email.'}</p><div class="kaki" style="justify-content:flex-start"><button class="tb utama" data-k="wa">WhatsApp</button><button class="tb utama" data-k="email">Email</button><button class="tb" data-k="simpan">Simpan PDF</button><button class="tb" data-tutup>Tutup</button></div>`);
  dialog.querySelectorAll('[data-k]').forEach((b) => {
    b.onclick = async () => {
      const k = b.dataset.k;
      if (k === 'simpan') return unduh();
      if (bisa) { try { await navigator.share({ files: [file], title: judul, text: isi }); } catch (e) { if (e.name !== 'AbortError') { unduh(); pesan('Tidak bisa membagikan langsung. PDF disimpan di Unduhan.'); } } return; }
      unduh();
      const q = encodeURIComponent(isi);
      if (k === 'wa') window.open(`https://wa.me/${wa}?text=${q}`, '_blank', 'noopener');
      else location.href = `mailto:${encodeURIComponent(atur.email ?? '')}?subject=${encodeURIComponent(judul)}&body=${q}`;
    };
  });
  dialog.addEventListener('close', () => setTimeout(() => URL.revokeObjectURL(url), 60_000), { once: true });
}

/* ===== Navigasi ===== */
function tampil() {
  bersihkan(); bersihkan = () => {};
  const [r, id] = location.hash.slice(1).split('/');
  if (r === 'kode' && id) undangan(decodeURIComponent(id));
  if (r === 'kerja') kerjakan(); else if (r === 'hasil' && id) hasil(id); else beranda();
  if (r !== 'kerja') scrollTo(0, 0);
}
addEventListener('hashchange', tampil);
await Promise.all([cekAi(), api('/api/pengaturan').then((p) => { atur = p; })]).catch((e) => pesan(e.message));
tampil();
