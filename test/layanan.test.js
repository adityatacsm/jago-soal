import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';

const antre = [], masuk = [];
const srv = http.createServer(async (q, r) => { let b = ''; for await (const c of q) b += c; masuk.push(JSON.parse(b)); const [kode, isi, kepala] = antre.shift(); r.writeHead(kode, { 'content-type': 'application/json', ...kepala }); r.end(JSON.stringify(isi)); });
await new Promise((s) => srv.listen(0, s));
delete process.env.GROQ_API_KEY;
process.env.OPENROUTER_API_KEY = 'uji';
process.env.OPENROUTER_URL = `http://localhost:${srv.address().port}`;
process.env.GROQ_URL = process.env.OPENROUTER_URL;
const { aiSiap, periksa, polosLatex, susunFeedback } = await import('../ai.js');
test.after(() => srv.close());

const hasil = { baris: [{ tulis: '2 x 3', benar: true }, { tulis: '= 5', benar: false }], seharusnya: '= 6', jenis: 'teliti', skor_uraian: 25 };
const balas = (o) => [200, { choices: [{ finish_reason: 'stop', message: { content: typeof o === 'string' ? o : JSON.stringify(o) } }] }];
const kirim = () => periksa({ soal: { tipe: 'uraian', soal: '2 x 3', langkah: ['6'] }, jawaban: '5', gambar: { data: 'iVBOR', w: 200, h: 100 } });

test('OpenRouter: jawaban, kotak, dan permintaan', async () => {
  assert.equal(aiSiap(), true);
  antre.push(balas(hasil));
  const h = await kirim(), m = masuk.at(-1);
  assert.equal(h.kotak, null); // kotak hanya dari Claude
  assert.equal(h.skor_uraian, 20);
  assert.equal(m.provider.data_collection, 'deny');
  assert.match(m.model, /:free$/);
  assert.equal(m.messages[1].content[1].image_url.url, 'data:image/png;base64,iVBOR');
});
test('OpenRouter: JSON dibungkus teks', async () => {
  antre.push(balas('```json\n' + JSON.stringify(hasil) + '\n```'));
  assert.equal((await kirim()).kotak, null);
});
test('OpenRouter: jawaban rusak dan batas per menit dicoba lagi', async () => {
  antre.push(balas('maaf'), [429, { error: { code: 429, message: 'Rate limit exceeded: free-models-per-min' } }, { 'retry-after': '1' }], balas(hasil));
  assert.equal((await kirim()).jenis, 'teliti');
});
test('OpenRouter: kesalahan di dalam balasan 200', async () => {
  antre.push([200, { error: { code: 401, message: 'x' } }]);
  await assert.rejects(kirim, /Kunci OpenRouter/);
});
test('Groq: didahulukan, satu per satu, menunggu token pulih', async () => {
  process.env.GROQ_API_KEY = 'uji';
  antre.push([...balas(hasil), { 'x-ratelimit-remaining-tokens': '500', 'x-ratelimit-reset-tokens': '1.2s' }], balas(hasil));
  const t = Date.now();
  await Promise.all([kirim(), kirim()]);
  assert.ok(Date.now() - t >= 1100);
  assert.match(masuk.at(-1).model, /^qwen/);
  assert.equal(masuk.at(-1).provider, undefined);
  delete process.env.GROQ_API_KEY;
});
test('OpenRouter: jatah harian habis tidak dicoba terus', async () => {
  antre.push([429, { error: { code: 429, message: 'Rate limit exceeded: free-models-per-day' } }]);
  await assert.rejects(kirim, /besok/);
  const n = masuk.length;
  await assert.rejects(kirim, /besok/);
  assert.equal(masuk.length, n);
});
test('Feedback disusun aplikasi dari tanda AI', () => {
  const f = (o, salah = true) => susunFeedback({ ...hasil, ...o }, 'Kunci 6', salah);
  assert.equal(f({}).letak_salah, 'baris ke-2, "= 5". Seharusnya: = 6.');
  assert.equal(f({ seharusnya: '= 77' }).letak_salah, 'baris ke-2, "= 5".'); // angka karangan dibuang
  // hanya kutipan utuh dari pembahasan yang boleh tampil, bukan susunan angka yang kebetulan mirip
  const g = (seharusnya) => susunFeedback({ ...hasil, seharusnya }, '4/5 − 1/2 = 3/10\nSisa = 16 kg', true).letak_salah;
  assert.match(g('4/5 - 1/2'), /Seharusnya: 4\/5 - 1\/2\./);
  for (const x of ['4/5 x 1/2 = 1/5', 'Kunci jawaban: b. 4/5 x 1/2 = 1/5', '= 1', '6 kg', '5 − 1/2']) assert.doesNotMatch(g(x), /Seharusnya/, x);
  assert.equal(f({ baris: [{ tulis: 'pusing', benar: false }] }).penilaian, 'tidak_cukup');
  const b = { baris: [{ tulis: '= 6', benar: true }] };
  assert.equal(f(b, false).penilaian, 'cara_benar');
  assert.equal(f(b, true).penilaian, 'tidak_cukup');
  const r = f({}, false); // jawaban benar: tidak boleh menuduh ada baris salah
  assert.equal(r.letak_salah, '');
  assert.match(r.perbaikan, /^Jawabanmu sudah benar/);
});
test('Kode LaTeX diubah menjadi tulisan biasa', () => {
  assert.equal(polosLatex('4 \\frac{1}{2} \\times \\stackrel{...}{1 \\frac{2}{4}} ='), '4 1/2 × 1 2/4 =');
});
