// Memasang kunci Groq dari .env dan kode akses ke Cloudflare. Kuncinya tidak pernah ditampilkan.
// npm run kunci                  → pasang kunci; kode akses dibuat bila belum ada
// npm run kunci -- --kode-baru   → ganti kode akses (kode lama langsung tidak berlaku)
import { spawnSync } from 'node:child_process';
import { randomInt } from 'node:crypto';
import { existsSync } from 'node:fs';
const akar = new URL('../', import.meta.url), SITUS = 'https://jagosoal.pages.dev';
if (existsSync(new URL('.env', akar))) process.loadEnvFile(new URL('.env', akar));
await import('../env.js');
const berhenti = (s) => { console.error(`\n${s}\n`); process.exit(1); };
const kunci = process.env.GROQ_API_KEY?.trim();
if (!/^gsk_\w{20,}$/.test(kunci ?? '')) berhenti('Kunci Groq (gsk_…) tidak ditemukan di .env.');

const env = { ...process.env, WRANGLER_SEND_METRICS: 'false', WRANGLER_HIDE_BANNER: 'true' };
delete env.GROQ_API_KEY;
const wrangler = (arg, input) => spawnSync(process.env.WRANGLER_UJI || 'npx', ['wrangler@4.177.0', ...arg], { cwd: akar, env, input, encoding: 'utf8' });
const d = wrangler(['secret', 'list', '--format', 'json']);
if (d.status !== 0) berhenti('Tidak bisa membuka Cloudflare. Jalankan dulu: npx wrangler@4.177.0 login');
const buat = process.argv.includes('--kode-baru') || !d.stdout.includes('"KODE_AKSES"');
const HURUF = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', acak = () => Array.from({ length: 5 }, () => HURUF[randomInt(HURUF.length)]).join('');
const kode = buat && `${acak()}-${acak()}`;
const r = wrangler(['secret', 'bulk'], JSON.stringify({ GROQ_API_KEY: kunci, ...(kode && { KODE_AKSES: kode }) }));
if (r.status !== 0) berhenti('Kunci gagal dipasang. Coba lagi sebentar lagi.');
console.log('\nKunci Groq terpasang di Cloudflare.');
console.log(kode ? `\nTautan untuk orang tua (simpan baik-baik, tidak bisa ditampilkan lagi):\n\n  ${SITUS}/#kode/${kode}\n` : '\nKode akses lama tetap berlaku. Untuk menggantinya: npm run kunci -- --kode-baru\n');
