// Menyusun versi web tanpa server ke folder situs/ (dipakai GitHub Pages).
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
const D = new URL('../', import.meta.url), f = (p) => new URL(p, D);
rmSync(f('situs/'), { recursive: true, force: true });
cpSync(f('public/'), f('situs/'), { recursive: true });
mkdirSync(f('situs/vendor/'));
for (const [a, b] of [['jspdf/dist/jspdf.umd.min.js', 'jspdf.js'], ['jspdf/LICENSE', 'jspdf.LICENSE.txt'], ['@fontsource-variable/lexend/files/lexend-latin-wght-normal.woff2', 'lexend.woff2'], ['@fontsource-variable/lexend/LICENSE', 'lexend.LICENSE.txt']]) cpSync(f(`node_modules/${a}`), f(`situs/vendor/${b}`));
const h = readFileSync(f('situs/index.html'), 'utf8'), baru = h.replace('<html lang="id">', '<html lang="id" data-web>');
if (baru === h) throw new Error('Penanda versi web tidak terpasang');
writeFileSync(f('situs/index.html'), baru);
