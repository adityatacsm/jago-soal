// Pengganti server untuk versi web (GitHub Pages): semua data disimpan di browser perangkat ini.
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

export async function apiLokal(url, method = 'GET', isi) {
  if (url === '/api/status') return { ai: false };
  if (url === '/api/pengaturan') {
    if (method === 'GET') return (await toko('atur', 'readonly', (o) => o.get('atur'))) ?? {};
    const s = (x) => String(x ?? '').slice(0, 120), a = { nama: s(isi.nama), wa: s(isi.wa).replace(/\D/g, ''), email: s(isi.email) };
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
