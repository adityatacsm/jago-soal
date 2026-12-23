# Jago Soal

Aplikasi latihan ujian untuk siswa kelas 6 SD: simulasi ujian, latihan per materi, coretan tangan, dan laporan PDF. Saat ini berisi Matematika.

## Coba langsung

https://adityatacsm.github.io/jago-soal/

Versi web berjalan sepenuhnya di browser: tanpa akun, dan jawaban, coretan, serta Pengaturan hanya tersimpan di perangkat itu. Menghapus data browser ikut menghapus hasilnya. Pemeriksa coretan (AI) tidak tersedia di alamat ini, karena GitHub Pages hanya menyajikan berkas dan tidak punya tempat rahasia untuk kunci API. Untuk itu ada versi Cloudflare di bawah.

Situs diperbarui otomatis setiap ada perubahan di cabang `main`.

## Versi web dengan pemeriksa coretan (Cloudflare)

https://jagosoal.pages.dev

Situsnya sama (`laman/`), ditambah server kecil (`awan/worker.js`) yang menyimpan kunci Groq dan meneruskan coretan. Browser tidak pernah menerima kuncinya. Perlu akun Cloudflare (paket gratis cukup).

```bash
npx wrangler@4.177.0 login
npx wrangler@4.177.0 pages project create jagosoal --production-branch main --force   # sekali saja
npm run awan    # menerbitkan server dan situs
npm run kunci   # memasang kunci dari .env, lalu menampilkan tautan untuk orang tua
```

- Bagikan tautan berkode itu hanya kepada orang tua. Tanpa kode, latihan tetap bisa dipakai, tetapi AI tidak aktif.
- Bila kode bocor, jalankan `npm run kunci -- --kode-baru`. Kode lama langsung tidak berlaku.
- Jatah gratis Groq (sekitar 50 coretan per hari) dibagi semua anak dan versi rumah. Batas per perangkat diatur lewat `JATAH_PER_ANAK` di `wrangler.jsonc`.
- Coretan diteruskan ke Groq dan tidak disimpan di Cloudflare. Orang tua diminta persetujuan sebelum AI aktif.

## Menjalankan di komputer sendiri

Perlu [Node.js](https://nodejs.org) versi 22 atau lebih baru.

```bash
npm install
npm start
```

Terminal menampilkan dua alamat:

- **Di komputer ini**: `http://localhost:3000`
- **Di tablet**: `https://<alamat IP komputer>:3443`

Di tablet Android:

1. Sambungkan tablet ke Wi-Fi yang sama dengan komputer.
2. Buka alamat tablet di Chrome, lengkap dengan `https://`.
3. Chrome memberi peringatan "Koneksi Anda tidak bersifat pribadi", karena sertifikatnya dibuat oleh komputer sendiri. Pilih **Lanjutan**, lalu **Lanjutkan**.
4. Isi nama anak, nomor WhatsApp, dan email di **Pengaturan**.

Komputer harus tetap menyala selama aplikasi dipakai. Bila alamat IP komputer berubah, pakai alamat baru yang tampil di terminal.

Aplikasi ini tidak memakai kata sandi. Pakai hanya di Wi-Fi rumah, jangan dibuka ke internet.

## Mengaktifkan pemeriksa coretan (AI)

Tanpa AI, aplikasi tetap menilai jawaban, menjelaskan kemungkinan penyebab salah dari pilihan yang dipilih, dan menampilkan langkah penyelesaian. AI diperlukan untuk membaca tulisan tangan dan menandai langkah yang salah. AI bisa keliru, jadi cocokkan hasilnya sesekali.

### Gratis: Groq (disarankan)

1. Buat kunci di https://console.groq.com/keys.
2. Salin `.env.example` menjadi `.env`, lalu isi kuncinya di baris yang sama, tanpa spasi atau baris baru: `GROQ_API_KEY=gsk_...`
3. Matikan penyimpanan data: aktifkan Zero Data Retention di https://console.groq.com/settings/data-controls. Tanpa ini, kiriman bisa dicatat sampai 30 hari bila ada gangguan atau dugaan penyalahgunaan.
4. Jalankan ulang `npm start`. Terminal akan menulis `aktif lewat Groq`.

Batas gratisnya 100 permintaan per hari, 200.000 token per hari, 8.000 token per menit, dan 1.000 token keluar per menit. Dalam praktik: sekitar 2 coretan per menit dan 50 coretan per hari. Biarkan halaman hasil terbuka selama pemeriksaan. Jawaban yang salah diperiksa lebih dulu.

AI hanya menyalin tiap baris coretan dan menandai benar atau salah. Kalimat feedback disusun aplikasi, dan angka yang tidak ada di soal atau pembahasan tidak ditampilkan. Kotak merah di gambar hanya tersedia dengan Claude.

### OpenRouter

1. Buat akun di https://openrouter.ai, lalu buat kunci di https://openrouter.ai/settings/keys.
2. Salin `.env.example` menjadi `.env`, lalu isi `OPENROUTER_API_KEY`.
3. Jalankan ulang `npm start`.

**Model gratisnya belum bisa dipakai (diuji 22 Desember 2026).** Aplikasi hanya mau mengirim ke penyedia yang tidak mengumpulkan data, sedangkan OpenRouter menandai Particle-1 gratis boleh memakai kiriman untuk melatih AI. Akibatnya permintaan ditolak. Saat pengaman itu dilonggarkan khusus untuk coretan buatan, modelnya tetap selalu penuh. Gemma gratis dijalankan Google AI Studio, yang melarang aplikasi untuk anak, dan model NVIDIA gratis memakai kiriman untuk melatih AI.

Versi berbayarnya tercatat tidak menyimpan data. Untuk memakainya, isi saldo OpenRouter dan tulis `OPENROUTER_MODEL=particle-ai/particle-1` di `.env`. Ketepatannya belum diuji.

Jangan menulis nama, alamat, atau sekolah di kertas coretan.

### Berbayar: Claude

Dipakai bila kunci Groq dan OpenRouter kosong. Perlu akun Claude Console yang memiliki saldo (terpisah dari akun claude.ai).

```bash
ant auth login   # atau isi ANTHROPIC_API_KEY, ant CLI: https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart
```

Model bawaannya Claude Opus 5.6, yang menyimpan data selama 30 hari.

### Yang dikirim

Hanya gambar coretan, soal, kunci, dan jawaban. Isi Pengaturan (nama anak, nomor WhatsApp, email) tidak dikirim.

## Penilaian

Simulasi mengikuti kunci sekolah: 25 pilihan ganda (masing-masing 2 poin) ditambah skor 5 uraian (masing-masing maksimal 20) dikali 0,5. Nilai maksimal 100.

Jawaban uraian berupa penjelasan dinilai AI, atau oleh orang tua lewat tombol di halaman hasil.

## Menambah mata pelajaran

1. Buat berkas baru di `public/js/soal/` dengan bentuk seperti `matematika.js` (mengekspor `T`, `TOPIK`, `UJIAN`).
2. Daftarkan di `MAPEL` dalam `public/js/soal/index.js`.
3. Jalankan `npm test`.

## Data

Hasil dan coretan tersimpan di folder `data/` pada komputer ini. Salin folder itu untuk cadangan.
