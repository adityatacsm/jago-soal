// Server kecil di Cloudflare untuk versi web. Kunci Groq disimpan sebagai secret, tidak pernah dikirim ke browser.
// Coretan hanya diteruskan ke Groq, tidak disimpan di sini.
import { DurableObject } from 'cloudflare:workers';
import { AiGagal, periksa } from '../ai.js';

const json = (kode, isi) => Response.json(isi, { status: kode, headers: { 'cache-control': 'no-store' } });
const sidik = async (s) => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
async function cocok(kiriman, kode) {
  if (!kode || !kiriman) return false;
  const [a, b] = await Promise.all([sidik(kiriman.trim().toUpperCase()), sidik(kode.trim().toUpperCase())]);
  return a.reduce((n, x, i) => n | (x ^ b[i]), 0) === 0;
}

export default {
  async fetch(req, env) {
    const path = new URL(req.url).pathname, sah = await cocok((req.headers.get('x-kode') ?? '').slice(0, 60), env.KODE_AKSES);
    if (path === '/api/status' && req.method === 'GET') return json(200, { ada: Boolean(env.GROQ_API_KEY && env.KODE_AKSES), ai: Boolean(env.GROQ_API_KEY) && sah });
    if (path !== '/api/periksa' || req.method !== 'POST') return json(404, { pesan: 'Tidak ada' });
    if (!sah) return json(403, { pesan: 'Kode akses tidak cocok. Minta orang tua memeriksanya di Pengaturan.' });
    if (!/^application\/json/.test(req.headers.get('content-type') ?? '')) return json(415, { pesan: 'Harus JSON' });
    // Satu objek untuk semua anak, supaya antrean dan jatah Groq dihitung bersama.
    return env.PEMERIKSA.getByName('utama').fetch(req);
  },
};

const MAKS = 1_500_000, MAKS_ANTRE = 8;
const teks = (x, n) => typeof x === 'string' && x.length <= n;

export class Pemeriksa extends DurableObject {
  antre = 0;
  async fetch(req) {
    const isi = await req.text();
    if (isi.length > MAKS) return json(413, { pesan: 'Coretan terlalu besar' });
    let b; try { b = JSON.parse(isi); } catch { return json(400, { pesan: 'JSON tidak sah' }); }
    const s = b?.soal, g = b?.gambar;
    if (!s || !teks(s.soal, 2000) || !Array.isArray(s.langkah) || !teks(b.jawaban, 2000) || JSON.stringify(s).length > 8000) return json(400, { pesan: 'Soal tidak sah' });
    if (g && !(typeof g.data === 'string' && /^iVBOR[\w+/=]+$/.test(g.data) && g.w > 0 && g.h > 0)) return json(400, { pesan: 'Gambar tidak sah' });

    const alat = (req.headers.get('x-alat') ?? '').replace(/[^\w-]/g, '').slice(0, 40) || 'tanpa-nama', maks = Number(this.env.JATAH_PER_ANAK) || 10;
    const hari = new Date().toISOString().slice(0, 10);
    let j = await this.ctx.storage.get('jatah');
    if (j?.hari !== hari) j = { hari, alat: {} };
    if ((j.alat[alat] ?? 0) >= maks) return json(429, { pesan: `Hari ini sudah ${maks} coretan yang diperiksa AI. Sisanya bisa besok. Langkah penyelesaiannya ada di bawah.` });
    if (this.antre >= MAKS_ANTRE) return json(503, { pesan: 'Pemeriksa AI sedang ramai. Coba lagi beberapa menit lagi.' });
    const hitung = async (n) => { const k = await this.ctx.storage.get('jatah'), x = k?.hari === hari ? k : { hari, alat: {} }; x.alat[alat] = Math.max(0, (x.alat[alat] ?? 0) + n); await this.ctx.storage.put('jatah', x); };
    this.antre++;
    try {
      await hitung(1);
      try { return json(200, await periksa(b)); } catch (e) {
        await hitung(-1);
        if (e instanceof AiGagal) return json(502, { pesan: e.message });
        console.error(e?.message); return json(500, { pesan: 'Coretan belum berhasil diperiksa. Coba lagi.' });
      }
    } finally { this.antre--; }
  }
}
