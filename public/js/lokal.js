// Pengganti server untuk versi web: semua data disimpan di browser perangkat ini.
// Hanya pemeriksaan coretan yang dikirim ke server Cloudflare, dan hanya bila kode aksesnya diisi.
const db = () => new Promise((ya, tidak) => {
  const r = indexedDB.open('jagosoal', 1);
  r.onupgradeneeded = () => { r.result.createObjectStore('hasil', { keyPath: 'id' }); r.result.createObjectStore('atur'); };
  r.onsuccess = () => ya(r.result); r.onerror = () => tidak(r.error);
});
let buka;
async function toko(nama, mode, fn) {
  try {
    const d = await (buka ??= db());
    return await new Promise((ya, tidak) => {
      const t = d.transaction(nama, mode), q = fn(t.objectStore(nama));
      t.oncomplete = () => ya(q.result); t.onerror = t.onabort = () => tidak(t.error);
    });
  } catch (e) { buka = null; console.error(e); throw new Error('Data tidak bisa disimpan di perangkat ini. Jangan pakai mode penyamaran, dan pastikan memori masih cukup.'); }
}

const alat = () => { let a = localStorage.getItem('jagosoal:alat'); if (!a) localStorage.setItem('jagosoal:alat', a = crypto.randomUUID()); return a; };
async function awan(url, kode, isi) {
  const r = await fetch(url, { method: isi ? 'POST' : 'GET', cache: 'no-store', headers: { 'x-kode': kode ?? '', 'x-alat': alat(), ...(isi && { 'content-type': 'application/json' }) }, body: isi && JSON.stringify(isi) }).catch(() => { throw new Error('Tidak ada sambungan internet. Coba lagi.'); });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.pesan || 'Ada gangguan. Coba lagi.');
  return j;
}
const kodeTersimpan = async () => (await toko('atur', 'readonly', (o) => o.get('atur')))?.kode;

export async function apiLokal(url, method = 'GET', isi) {
  // Di GitHub Pages alamat ini tidak ada, jadi pemeriksa AI dianggap tidak tersedia.
  if (url === '/api/status') { const j = await awan(url, await kodeTersimpan()).catch(() => ({})); return { ai: j.ai === true, ada: j.ada === true }; }
  if (url === '/api/periksa') return awan(url, await kodeTersimpan(), isi);
  if (url === '/api/pengaturan') {
    if (method === 'GET') return (await toko('atur', 'readonly', (o) => o.get('atur'))) ?? {};
    const s = (x) => String(x ?? '').slice(0, 120), a = { nama: s(isi.nama), wa: s(isi.wa).replace(/\D/g, ''), email: s(isi.email), kode: s(isi.kode).replace(/[^a-z0-9-]/gi, '').toUpperCase() };
    if (a.kode && (await awan('/api/status', a.kode)).ai !== true) throw new Error('Kode akses AI tidak cocok.');
    await toko('atur', 'readwrite', (o) => o.put(a, 'atur'));
    return a;
  }
  if (url === '/api/hasil') return (await toko('hasil', 'readonly', (o) => o.getAll())).map(({ id, judul, mode, selesai, ringkas }) => ({ id, judul, mode, selesai, ringkas })).sort((a, b) => b.selesai - a.selesai);
  const id = url.match(/^\/api\/hasil\/([a-z0-9-]{6,40})$/)?.[1];
  if (!id) throw new Error('Tidak tersedia di versi web.');
  if (method === 'PUT') { await toko('hasil', 'readwrite', (o) => o.put(isi)); return { ok: true }; }
  if (method === 'DELETE') { await toko('hasil', 'readwrite', (o) => o.delete(id)); return { ok: true }; }
  const h = await toko('hasil', 'readonly', (o) => o.get(id));
  if (!h) throw new Error('Hasil tidak ditemukan di perangkat ini.');
  return h;
}
