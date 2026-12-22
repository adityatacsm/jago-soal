// Kunci di .env kadang tertempel di baris bawah "NAMA_KEY=". Baca juga susunan itu.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export function kunciTurun(isi) {
  const b = isi.split(/\r?\n/).map((x) => x.trim()), h = {};
  b.forEach((x, i) => {
    const nama = /^([A-Z_]+_KEY)\s*=\s*$/.exec(x)?.[1], n = b.slice(i + 1).find(Boolean);
    if (nama && /^[\w-]{20,}$/.test(n ?? '')) h[nama] = n;
  });
  return h;
}
try {
  for (const [k, v] of Object.entries(kunciTurun(readFileSync(join(import.meta.dirname, '.env'), 'utf8')))) process.env[k] ||= v;
} catch (e) { if (e.code !== 'ENOENT') throw e; }
