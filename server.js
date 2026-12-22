import './env.js';
import http from 'node:http';
import https from 'node:https';
import { execFileSync } from 'node:child_process';
import { createReadStream, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { readFile, readdir, rename, stat, unlink, writeFile } from 'node:fs/promises';
import { networkInterfaces } from 'node:os';
import { dirname, extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { AiGagal, aiSiap, periksa } from './ai.js';
import { layanan } from './layanan.js';

const DIR = dirname(fileURLToPath(import.meta.url));
const DATA = process.env.DATA_DIR || join(DIR, 'data');
const HASIL = join(DATA, 'hasil');
const PORT = Number(process.env.PORT || 3000), PORT_AMAN = Number(process.env.PORT_AMAN || 3443);
mkdirSync(HASIL, { recursive: true });

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const VENDOR = {
  '/vendor/jspdf.js': 'node_modules/jspdf/dist/jspdf.umd.min.js',
  '/vendor/lexend.woff2': 'node_modules/@fontsource-variable/lexend/files/lexend-latin-wght-normal.woff2',
};

const json = (res, kode, isi) => {
  res.writeHead(kode, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  res.end(JSON.stringify(isi));
};
class Salah extends Error { constructor(kode, pesan) { super(pesan); this.kode = kode; } }
async function badan(req, maks = 12e6) {
  // Hanya terima JSON, supaya situs lain tidak bisa mengirim data diam-diam lewat formulir.
  if (!/^application\/json/.test(req.headers['content-type'] ?? '')) throw new Salah(415, 'Harus JSON');
  const b = []; let n = 0;
  for await (const c of req) { n += c.length; if (n > maks) throw new Salah(413, 'Data terlalu besar'); b.push(c); }
  try { return JSON.parse(Buffer.concat(b).toString('utf8')); } catch { throw new Salah(400, 'JSON tidak sah'); }
}
async function simpan(file, isi) {
  const t = `${file}.${process.pid}.${Date.now()}.tmp`;
  await writeFile(t, JSON.stringify(isi));
  await rename(t, file);
}
const baca = async (file, cadangan) => { try { return JSON.parse(await readFile(file, 'utf8')); } catch (e) { if (e.code === 'ENOENT') return cadangan; throw e; } };

async function api(req, res, path) {
  const m = req.method;
  if (path === '/api/status') return json(res, 200, { ai: aiSiap() });
  if (path === '/api/pengaturan') {
    const f = join(DATA, 'pengaturan.json');
    if (m === 'GET') return json(res, 200, await baca(f, {}));
    if (m === 'PUT') {
      const b = await badan(req, 1e4), s = (x) => String(x ?? '').slice(0, 120);
      const isi = { nama: s(b.nama), wa: s(b.wa).replace(/\D/g, ''), email: s(b.email) };
      await simpan(f, isi);
      return json(res, 200, isi);
    }
  }
  if (path === '/api/hasil' && m === 'GET') {
    const semua = await Promise.all((await readdir(HASIL)).filter((f) => f.endsWith('.json')).map((f) => baca(join(HASIL, f), null).catch(() => null)));
    return json(res, 200, semua.filter(Boolean).map((h) => ({ id: h.id, judul: h.judul, mode: h.mode, selesai: h.selesai, ringkas: h.ringkas })).sort((a, b) => b.selesai - a.selesai));
  }
  const id = path.match(/^\/api\/hasil\/([a-z0-9-]{6,40})$/)?.[1];
  if (id) {
    const f = join(HASIL, `${id}.json`);
    if (m === 'GET') { const h = await baca(f, null); return h ? json(res, 200, h) : json(res, 404, { pesan: 'Hasil tidak ditemukan' }); }
    if (m === 'PUT') { const b = await badan(req); if (b.id !== id || !Array.isArray(b.soal)) throw new Salah(400, 'Data hasil tidak sah'); await simpan(f, b); return json(res, 200, { ok: true }); }
    if (m === 'DELETE') { await unlink(f).catch((e) => { if (e.code !== 'ENOENT') throw e; }); return json(res, 200, { ok: true }); }
  }
  if (path === '/api/periksa' && m === 'POST') {
    if (!aiSiap()) throw new Salah(503, 'Pemeriksa coretan belum aktif.');
    const b = await badan(req, 6e6), g = b.gambar;
    if (!b.soal?.soal || !Array.isArray(b.soal.langkah)) throw new Salah(400, 'Soal tidak sah');
    if (g && !(typeof g.data === 'string' && /^iVBOR[\w+/=]+$/.test(g.data) && g.w > 0 && g.h > 0)) throw new Salah(400, 'Gambar tidak sah');
    try { return json(res, 200, await periksa(b)); } catch (e) { if (e instanceof AiGagal) throw new Salah(502, e.message); throw e; }
  }
  json(res, 404, { pesan: 'Tidak ada' });
}

async function layani(req, res) {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (path.startsWith('/api/')) return await api(req, res, path);
    const akar = join(DIR, 'public');
    const file = VENDOR[path] ? join(DIR, VENDOR[path]) : normalize(join(akar, path === '/' ? 'index.html' : path));
    if (!VENDOR[path] && !file.startsWith(akar + sep)) throw new Salah(404, 'Tidak ada');
    const s = await stat(file).catch(() => null);
    if (!s?.isFile()) throw new Salah(404, 'Tidak ada');
    res.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream', 'content-length': s.size, 'cache-control': VENDOR[path] ? 'max-age=604800' : 'no-cache' });
    createReadStream(file).pipe(res);
  } catch (e) {
    if (!(e instanceof Salah)) console.error(e);
    if (!res.headersSent) json(res, e instanceof Salah ? e.kode : e instanceof URIError ? 400 : 500, { pesan: e instanceof Salah ? e.message : 'Ada gangguan di server' });
    else res.end();
  }
}

const ip = Object.values(networkInterfaces()).flat().filter((n) => n.family === 'IPv4' && !n.internal).map((n) => n.address);

// HTTPS dibutuhkan Android supaya PDF bisa dibagikan langsung ke WhatsApp/Gmail.
function sertifikat() {
  const d = join(DATA, 'sertifikat'), key = join(d, 'key.pem'), cert = join(d, 'cert.pem'), daftar = join(d, 'alamat.txt');
  const san = ['DNS:localhost', 'IP:127.0.0.1', ...ip.map((x) => `IP:${x}`)].join(',');
  if (!existsSync(cert) || !existsSync(daftar) || readFileSync(daftar, 'utf8') !== san) {
    mkdirSync(d, { recursive: true, mode: 0o700 });
    execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '825', '-subj', '/CN=Jago Soal', '-addext', `subjectAltName=${san}`, '-keyout', key, '-out', cert], { stdio: 'ignore' });
    writeFileSync(daftar, san);
  }
  return { key: readFileSync(key), cert: readFileSync(cert) };
}

http.createServer(layani).listen(PORT, () => {
  console.log(`\nJago Soal berjalan.\n  Di komputer ini : http://localhost:${PORT}`);
});
if (process.env.TANPA_HTTPS !== '1') {
  try {
    https.createServer(sertifikat(), layani).listen(PORT_AMAN, () => {
      for (const a of ip) console.log(`  Di tablet       : https://${a}:${PORT_AMAN}`);
      console.log(`\nPemeriksa coretan (AI): ${aiSiap() ? `aktif lewat ${layanan()?.nama ?? 'Claude'}` : 'BELUM aktif. Lihat README.md'}\n`);
    });
  } catch (e) {
    console.warn('HTTPS tidak bisa disiapkan:', e.message);
    for (const a of ip) console.log(`  Di tablet       : http://${a}:${PORT}`);
  }
}
