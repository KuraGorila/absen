# Jadwal Cuci — Generator Report (PWA)

Aplikasi web (PWA) untuk input jadwal tugas harian (nama, tugas, tanggal, dll)
dan generate report PDF yang formatnya menyerupai jadwal cuci mingguan
Auto Plus Carwash.

## Isi folder
```
jadwal-cuci-pwa/
├── index.html
├── style.css
├── app.js
├── manifest.json
├── service-worker.js
├── icons/
│   ├── icon-192.png
│   └── icon-512.png
└── README.md
```

## Cara menjalankan / deploy (pilih salah satu, gratis)

### Opsi 1 — GitHub Pages (paling gampang, direkomendasikan)
1. Buat repository baru di GitHub, upload semua file di folder ini (drag & drop lewat web GitHub juga bisa).
2. Buka **Settings → Pages** di repo tersebut.
3. Pada "Branch", pilih `main` dan folder `/root`, lalu Save.
4. Setelah 1-2 menit, GitHub akan memberi URL seperti
   `https://namakamu.github.io/nama-repo/` — itu link yang bisa dibagikan
   ke kepala cabang lain.

### Opsi 2 — Netlify Drop (paling cepat, tanpa akun GitHub)
1. Buka https://app.netlify.com/drop
2. Drag & drop folder `jadwal-cuci-pwa` ke halaman tersebut.
3. Netlify langsung memberi URL live. Bisa diklik "Site settings" untuk
   mengganti nama domain jadi lebih rapi.

### Opsi 3 — Vercel
1. Install Vercel CLI atau upload lewat https://vercel.com/new
2. Deploy folder ini sebagai static site (tidak perlu build command).

> Catatan: PWA butuh **HTTPS** untuk bisa di-install ke HP (kecuali di
> localhost). Ketiga opsi di atas otomatis pakai HTTPS.

## Cara install ke HP (setelah online)
- **Android (Chrome):** buka link report → menu titik tiga → "Add to Home
  screen" / "Install app".
- **iPhone (Safari):** buka link report → tombol Share → "Add to Home
  Screen".

Setelah di-install, ikon aplikasi muncul di layar HP seperti aplikasi biasa
dan bisa dibuka tanpa browser.

## Cara pakai aplikasinya
1. **Tab Input**
   - Isi "Pengaturan Umum": judul report, nama perusahaan, dan **tanggal
     mulai (Senin)** — tanggal untuk hari lainnya otomatis terisi.
   - Klik tab hari (Senin–Minggu) untuk mengisi data tiap hari: siapa libur,
     siapa cuci, siapa pegang R.mesin/Pel, dst — sesuai kolom yang ada di
     report aslinya.
   - Isi bagian "Diperhatikan" (satu poin per baris) dan "Keterangan"
     (format `Singkatan = Arti`, satu per baris).
   - Semua data otomatis tersimpan di HP/browser masing-masing (localStorage) —
     tidak hilang walau app ditutup, TAPI **tidak otomatis sinkron** antar
     device (lihat bagian "Keterbatasan" di bawah).
2. Klik **"Generate Report"** → pindah ke tab Preview, tampilan akan
   menyerupai layout report asli.
3. Klik **"⬇ Download PDF"** → file PDF langsung terunduh ke HP/laptop,
   siap dibagikan lewat WA/print.

## Keterbatasan versi ini
- **Data tersimpan per-device** (localStorage browser), bukan di server
  bersama. Kalau kepala cabang lain buka linknya dari HP masing-masing,
  data yang mereka isi tidak akan otomatis sama dengan punya kamu.
  Kalau ke depan butuh semua cabang **melihat/mengisi data yang sama**
  secara real-time, itu perlu ditambahkan backend/database kecil
  (misalnya Firebase atau Supabase) — beri tahu saya kalau mau
  dikembangkan ke arah situ.
- PDF dibuat dari "screenshot" tampilan (html2canvas), jadi teksnya berupa
  gambar, bukan teks yang bisa di-select/copy di dalam PDF.
- Butuh koneksi internet saat pertama kali membuka (untuk memuat library
  pembuat PDF); setelah itu, karena sudah di-cache oleh service worker,
  form input tetap bisa dibuka offline.

## Kustomisasi lanjutan
- Warna, font, dan tata letak diatur di `style.css` (variabel warna di
  bagian atas file: `--navy`, `--gold`, `--blue-bg`, `--yellow-bg`).
- Struktur kolom per hari (Cuci, R.mesin, Kanan, dll) diatur di `app.js`
  pada bagian `FIELD_SCHEMA` — bisa ditambah/dikurangi sesuai kebutuhan.
