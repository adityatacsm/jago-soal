// Gambar soal (SVG). Warna ditulis langsung supaya sama persis di layar dan di PDF.
const INK = '#1d2b53', LINE = '#c9d2e6', FILL = '#e6ecfa', RED = '#c8202f';
const svg = (w, h, isi) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Arial, sans-serif" fill="${INK}"><rect width="${w}" height="${h}" fill="#fff"/>${isi}</svg>`;
const teks = (x, y, s, o = '') => `<text x="${x}" y="${y}" text-anchor="middle" font-size="16" font-weight="700" ${o}>${s}</text>`;

function sumbu(maks, step, kat, sbY) {
  let s = '';
  const y = (v) => 250 - (v / maks) * 210;
  for (let v = 0; v <= maks; v += step) {
    s += `<line x1="60" x2="510" y1="${y(v)}" y2="${y(v)}" stroke="${v ? LINE : INK}"/>`;
    s += `<text x="50" y="${y(v) + 5}" text-anchor="end" font-size="14">${v}</text>`;
  }
  s += `<line x1="60" x2="60" y1="40" y2="250" stroke="${INK}"/>`;
  s += `<text transform="translate(16 145) rotate(-90)" text-anchor="middle" font-size="14">${sbY}</text>`;
  kat.forEach((k, i) => { s += `<text x="${105 + i * 90}" y="272" text-anchor="middle" font-size="14">${k}</text>`; });
  return [s, y];
}
export function batang(kat, data, maks, step, sbY) {
  let [s, y] = sumbu(maks, step, kat, sbY);
  data.forEach((v, i) => {
    s += `<rect x="${78 + i * 90}" y="${y(v)}" width="54" height="${250 - y(v)}" fill="#3f63b5"/>` + teks(105 + i * 90, y(v) - 7, v);
  });
  return svg(530, 285, s);
}
export function garis(kat, data, maks, step, sbY) {
  let [s, y] = sumbu(maks, step, kat, sbY);
  s += `<polyline fill="none" stroke="#3f63b5" stroke-width="3" points="${data.map((v, i) => `${105 + i * 90},${y(v)}`).join(' ')}"/>`;
  data.forEach((v, i) => {
    s += `<circle cx="${105 + i * 90}" cy="${y(v)}" r="5" fill="#fff" stroke="#3f63b5" stroke-width="3"/>` + teks(105 + i * 90, y(v) - 12, v);
  });
  return svg(530, 285, s);
}
export function bangunL(W, H, a, b) {
  const k = Math.min(300 / W, 210 / H), x0 = 80, y0 = 40;
  const X = (v) => x0 + v * k, Y = (v) => y0 + v * k;
  return svg(X(W) + 85, Y(H) + 40,
    `<path d="M${X(0)} ${Y(0)}H${X(W - a)}V${Y(b)}H${X(W)}V${Y(H)}H${X(0)}Z" fill="${FILL}" stroke="${INK}" stroke-width="3"/>` +
    teks(X((W - a) / 2), Y(0) - 12, `${W - a} cm`) + teks(X(0) - 38, Y(H / 2) + 5, `${H} cm`) +
    teks(X(W - a) + 32, Y(b / 2) + 2, `${b} cm`) + teks(X(W - a / 2) + 12, Y(b) - 9, `${a} cm`) +
    teks(X(W) + 38, Y(b + (H - b) / 2) + 5, `${H - b} cm`) + teks(X(W / 2), Y(H) + 26, `${W} cm`));
}
export function papan(p, l, t) {
  const k = Math.min(280 / p, 230 / (l + t)), x = 60, y = 20, w = p * k, m = x + w / 2, yt = y + t * k, yb = yt + l * k;
  return svg(w + 150, yb + 40,
    `<path d="M${x} ${yt}L${m} ${y}L${x + w} ${yt}Z" fill="#d3def5" stroke="${INK}" stroke-width="3"/><rect x="${x}" y="${yt}" width="${w}" height="${l * k}" fill="${FILL}" stroke="${INK}" stroke-width="3"/>` +
    `<path d="M${m} ${y}V${yt}" stroke="${RED}" stroke-width="2" stroke-dasharray="6 5"/><path d="M${m} ${yt - 12}h12v12" fill="none" stroke="${RED}" stroke-width="2"/>` +
    teks(m + 32, yt - Math.max(16, t * k * 0.3), `${t} cm`) + teks(x + w + 38, yt + (l * k) / 2 + 5, `${l} cm`) + teks(m, yb + 27, `${p} cm`));
}
/** tempat: [{n, k, b}] kolom & baris mulai 1. Baris 1 di bawah. */
export function denah(tempat, kol = 6, bar = 6) {
  const S = 62, x0 = 40, y0 = 12;
  let s = '';
  for (let i = 0; i <= kol; i++) s += `<line x1="${x0 + i * S}" x2="${x0 + i * S}" y1="${y0}" y2="${y0 + bar * S}" stroke="${LINE}" stroke-width="2"/>`;
  for (let i = 0; i <= bar; i++) s += `<line y1="${y0 + i * S}" y2="${y0 + i * S}" x1="${x0}" x2="${x0 + kol * S}" stroke="${LINE}" stroke-width="2"/>`;
  for (let i = 0; i < kol; i++) s += teks(x0 + (i + 0.5) * S, y0 + bar * S + 24, 'ABCDEFGH'[i], `fill="${RED}"`);
  for (let i = 0; i < bar; i++) s += teks(20, y0 + (bar - i - 0.5) * S + 6, i + 1, `fill="${RED}"`);
  for (const t of tempat) {
    const x = x0 + (t.k - 1) * S, y = y0 + (bar - t.b) * S;
    const kata = t.n.split(' ');
    s += `<rect x="${x + 2}" y="${y + 2}" width="${S - 4}" height="${S - 4}" fill="${FILL}" stroke="${INK}" stroke-width="2"/>`;
    kata.forEach((w, i) => { s += teks(x + S / 2, y + S / 2 + 5 + (i - (kata.length - 1) / 2) * 15, w, `style="font-size:${w.length > 7 ? 10.5 : 12.5}px"`); });
  }
  const ux = x0 + kol * S + 32;
  s += teks(ux, 30, 'U') + `<path d="M${ux} 90V42M${ux - 8} 52L${ux} 40L${ux + 8} 52" fill="none" stroke="${INK}" stroke-width="3"/>`;
  return svg(x0 + kol * S + 62, y0 + bar * S + 36, s);
}
export function jamAnalog(m) {
  let s = `<circle cx="130" cy="130" r="120" fill="#fff" stroke="${INK}" stroke-width="5"/>`;
  for (let i = 0; i < 60; i++) {
    const a = (i * Math.PI) / 30, q = i % 5 ? 109 : 102;
    s += `<line x1="${130 + Math.sin(a) * q}" y1="${130 - Math.cos(a) * q}" x2="${130 + Math.sin(a) * 116}" y2="${130 - Math.cos(a) * 116}" stroke="${INK}" stroke-width="${i % 5 ? 1.5 : 4}"/>`;
  }
  for (let i = 1; i <= 12; i++) { const a = (i * Math.PI) / 6; s += teks(130 + Math.sin(a) * 85, 137 - Math.cos(a) * 85, i, 'style="font-size:20px"'); }
  const h = ((m % 720) / 720) * 2 * Math.PI, n = ((m % 60) / 60) * 2 * Math.PI;
  s += `<line x1="130" y1="130" x2="${130 + Math.sin(h) * 55}" y2="${130 - Math.cos(h) * 55}" stroke="${RED}" stroke-width="8" stroke-linecap="round"/>`;
  s += `<line x1="130" y1="130" x2="${130 + Math.sin(n) * 98}" y2="${130 - Math.cos(n) * 98}" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><circle cx="130" cy="130" r="7"/>`;
  return svg(260, 260, s);
}
export const jamDigital = (t) => svg(300, 120,
  `<rect x="8" y="8" width="284" height="104" rx="12" fill="${INK}"/><text x="150" y="84" text-anchor="middle" font-size="66" font-weight="700" font-family="Courier New, monospace" fill="#fff">${t.replace('.', ':')}</text>`);
export function benda(namaA, a, namaB, b) {
  const kel = (x, nama, n, w) => {
    let s = teks(x + 110, 22, nama) + `<rect x="${x}" y="34" width="220" height="${Math.ceil(12 / 4) * 50 + 14}" fill="none" stroke="${INK}" stroke-width="2" stroke-dasharray="7 5"/>`;
    for (let i = 0; i < n; i++) {
      const cx = x + 35 + (i % 4) * 50, cy = 68 + Math.floor(i / 4) * 50;
      s += `<circle cx="${cx}" cy="${cy}" r="18" fill="${w}" stroke="${INK}" stroke-width="1.5"/><path d="M${cx} ${cy - 17}q2 -8 8 -9" stroke="#3b6b2e" stroke-width="3" fill="none"/>`;
    }
    return s;
  };
  return svg(490, 210, kel(10, namaA, a, '#d8434c') + kel(260, namaB, b, '#f0a13a'));
}
