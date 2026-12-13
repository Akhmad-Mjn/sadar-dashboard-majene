# Dashboard Agregasi & Audit PETA SEHAT (SADAR Pro) — Kabupaten Majene

Aplikasi web statis (*client-side*) untuk menggabungkan, memetakan, menganalisis, dan mengaudit kualitas data survei **PETA SEHAT (SADAR Pro)** dari 11 Puskesmas se-Kabupaten Majene.

## Struktur File
- `index.html` — Antarmuka utama dashboard (5 tab analisis & manajemen master wilayah)
- `style.css` — Desain tata letak responsif bernuansa Dinas Kesehatan
- `wilayah-data.js` — Master referensi wilayah kerja 11 Puskesmas & Desa/Kelurahan Kabupaten Majene
- `audit-engine.js` — Mesin penyeragaman nama dusun/petugas dan deteksi 8 kategori anomali data
- `app.js` — Mesin penggabungan multi-file (`.sadar` & `.csv`), penyimpanan lokal `IndexedDB`, grafik interaktif, dan ekspor `.xlsx` / `.csv`

## Cara Deploy ke GitHub Pages
1. Buat repositori baru di GitHub Anda (misalnya `sadar-dashboard-majene`).
2. Unggah kelima file di atas (`index.html`, `style.css`, `wilayah-data.js`, `audit-engine.js`, `app.js`) ke repositori tersebut.
3. Buka **Settings > Pages**, pilih branch `main` dan folder `/ (root)`, lalu klik **Save**.
4. Dashboard dapat langsung diakses melalui `https://akhmad-mjn.github.io/sadar-dashboard-majene/`.

## Cara Penggunaan Admin Kabupaten
1. Buka tab **5. Pengaturan Wilayah & Sasaran**, klik **Impor Matriks Excel (.xlsx)**, lalu pilih file `Matriks_Wilayah_Puskesmas_Majene_SADAR_2.xlsx` yang sudah Anda sesuaikan.
2. Klik **+ Unggah File (.sadar / .csv)** dan masukkan seluruh file `.sadar` atau `.csv` yang dikumpulkan dari 11 Puskesmas.
3. Gunakan filter **Cakupan Wilayah Puskesmas** untuk melihat rekap gabungan Kabupaten Majene maupun rincian masing-masing Puskesmas, serta unduh **Laporan Lengkap & Audit (.xlsx)** atau **Master CSV Gabungan** kapan saja.
