// Memeriksa coretan lewat layanan yang memakai format OpenAI: Groq (gratis) atau OpenRouter.
import { z } from 'zod';

// Groq didahulukan. Pada OpenRouter, data_collection 'deny' menolak penyedia yang memakai kiriman
// untuk melatih AI, termasuk versi gratis Particle-1. Lihat README.
const groq = {
  nama: 'Groq', kunci: () => process.env.GROQ_API_KEY,
  alamat: process.env.GROQ_URL || 'https://api.groq.com/openai/v1/chat/completions',
  // Jatah gratis per menit: 8.000 token, dan hanya 1.000 token keluar. Karena itu jawabannya pendek dan tanpa penalaran.
  keluarPerMenit: 1000,
  isi: { model: process.env.GROQ_MODEL || 'qwen/qwen3.8-27b', max_completion_tokens: 900, reasoning_effort: 'none' },
};
const openrouter = {
  nama: 'OpenRouter', kunci: () => process.env.OPENROUTER_API_KEY,
  alamat: process.env.OPENROUTER_URL || 'https://openrouter.ai/api/v1/chat/completions',
  isi: { model: process.env.OPENROUTER_MODEL || 'particle-ai/particle-1:free', max_tokens: 12000, reasoning: { effort: 'medium' }, provider: { require_parameters: true, data_collection: 'deny' } },
};
export const layanan = () => [groq, openrouter].find((l) => l.kunci()?.trim());

const tunggu = (ms) => new Promise((r) => setTimeout(r, ms));
let habisSampai = 0; // jatah harian habis: jangan terus mencoba

const gagal = (pesan, detail) => { console.error('[AI]', detail); return Object.assign(new Error(pesan), { untukSiswa: true }); };
const HABIS = 'Jatah gratis pemeriksa AI hari ini sudah habis. Coretanmu tersimpan. Coba lagi besok.';

// '1m2.5s' atau '7.66s' menjadi milidetik
const lama = (s) => { const m = /^(?:(\d+)m(?!s))?(?:([\d.]+)s)?$/.exec(s ?? ''); return m ? (Number(m[1] ?? 0) * 60 + Number(m[2] ?? 0)) * 1000 : 0; };

/** Satu per satu, supaya batas per menit tidak terlampaui. Mengembalikan jawaban yang cocok dengan skema. */
let antrean = Promise.resolve();
export function tanya(p) {
  const h = antrean.then(() => kirim(p));
  antrean = h.catch(() => {});
  return h;
}
let bolehLagi = 0;
let keluar = []; // [waktu, token] pemeriksaan dalam semenit terakhir
const BUTUH = 4200; // token masuk + keluar satu pemeriksaan
const CADANGAN = 350; // perkiraan token keluar satu pemeriksaan

async function kirim({ sistem, teks, gambar, skema }) {
  const L = layanan();
  if (Date.now() < habisSampai) throw gagal(HABIS, 'jatah harian habis');
  const isi = JSON.stringify({
    ...L.isi,
    messages: [
      { role: 'system', content: sistem },
      { role: 'user', content: [{ type: 'text', text: teks }, ...(gambar ? [{ type: 'image_url', image_url: { url: `data:image/png;base64,${gambar.data}` } }] : [])] },
    ],
    response_format: { type: 'json_schema', json_schema: { name: 'hasil_periksa', strict: true, schema: z.toJSONSchema(skema) } },
  });
  for (let coba = 1; ; coba++) {
    let r, j;
    while (L.keluarPerMenit) {
      keluar = keluar.filter(([w]) => w > Date.now() - 61_000);
      if (!keluar.length || keluar.reduce((a, [, n]) => a + n, CADANGAN) <= L.keluarPerMenit) break;
      await tunggu(keluar[0][0] + 61_050 - Date.now());
    }
    if (Date.now() < bolehLagi) await tunggu(bolehLagi - Date.now());
    try {
      r = await fetch(L.alamat, { method: 'POST', headers: { authorization: `Bearer ${L.kunci().trim()}`, 'content-type': 'application/json' }, body: isi, signal: AbortSignal.timeout(180_000) });
      j = await r.json();
      if (j.usage?.completion_tokens) keluar.push([Date.now(), j.usage.completion_tokens]);
      // Sisa token menit ini kurang untuk satu pemeriksaan lagi: tunggu sampai pulih.
      const sisa = r.headers.get('x-ratelimit-remaining-tokens');
      if (sisa != null && Number(sisa) < BUTUH) bolehLagi = Date.now() + Math.min(60_000, lama(r.headers.get('x-ratelimit-reset-tokens')));
    } catch (e) {
      if (e.name === 'TimeoutError') throw gagal('Pemeriksa AI terlalu lama menjawab. Coba lagi.', 'waktu habis');
      if (r) throw gagal('Coretan belum berhasil diperiksa. Coba lagi.', `${r.status} balasan bukan JSON`);
      throw gagal('Tidak ada sambungan internet ke pemeriksa AI.', e.message);
    }
    // OpenRouter bisa mengirim kesalahan di dalam balasan 200.
    const salah = j.error ?? j.choices?.[0]?.error, kode = Number(salah?.code) || r.status;
    if (!salah && r.ok) {
      const p = j.choices?.[0], s = String(p?.message?.content ?? ''), a = s.indexOf('{'), b = s.lastIndexOf('}');
      try { return skema.parse(JSON.parse(s.slice(a, b + 1))); } catch { /* bentuk jawaban tidak sesuai */ }
      if (coba < 2) continue;
      throw gagal('Coretan belum berhasil diperiksa. Coba lagi.', `jawaban tidak sesuai skema (${p?.finish_reason})`);
    }
    const ket = `${L.nama} ${kode} ${salah?.message ?? ''}`;
    if (kode === 429) {
      if (/per[- ]day|daily|\b[RT]PD\b/i.test(ket)) { habisSampai = Date.now() + 10 * 60_000; throw gagal(HABIS, ket); }
      if (coba < 4) { await tunggu(Math.min(60, Number(r.headers.get('retry-after')) || 15) * 1000); continue; }
      throw gagal('Pemeriksa AI sedang ramai. Coba lagi beberapa menit lagi.', ket);
    }
    if (kode === 401) throw gagal(`Kunci ${L.nama} tidak diterima. Minta orang tua memeriksanya.`, ket);
    if (kode === 402) throw gagal(`Saldo ${L.nama} bermasalah. Minta orang tua memeriksanya.`, ket);
    if (kode === 404) throw gagal('Model AI-nya sedang tidak tersedia. Minta orang tua melihat README.', ket);
    if (kode >= 500 && coba < 2) { await tunggu(2000); continue; }
    throw gagal('Coretan belum berhasil diperiksa. Coba lagi.', ket);
  }
}
