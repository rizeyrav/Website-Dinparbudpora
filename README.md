# Website Informasi & Hub Integrasi Aplikasi — Dinparbudpora

Mockup desain website resmi pemerintahan bidang urusan **Pariwisata, Kebudayaan, Kepemudaan, dan Olahraga (Dinparbudpora)** yang menggabungkan **Portal Informasi Publik** dan **Hub Integrasi Aplikasi SPBE (Single Sign-On & Interoperabilitas API)**.

## Struktur Berkas

- `index.html` — Struktur semantik portal informasi, topbar aksesibilitas, hero smart search, hub integrasi aplikasi, arsitektur SPBE, layanan 4 bidang, dasbor Satu Data, berita/agenda, dan PPID.
- `styles/tokens.css` — Token desain (palet warna civic & aksen 4 bidang, tipografi, skala aksesibilitas WCAG/SPBE).
- `styles/main.css` — Tata letak responsif desktop, tablet, dan mobile.
- `scripts/data.js` — Dataset mockup aplikasi terintegrasi (`SI-WISATA`, `SIM-BUDAYA`, `SIDA-PEMUDA`, `E-SPORTA`, `SI-EKRAF`, `E-Rekomendasi`, `Dashboard Eksekutif`, `PPID & SP4N-LAPOR!`), topologi API, data 4 bidang, statistik, berita, dan dokumen PPID.
- `scripts/app.js` — Logika interaktif pencarian cepat (`Ctrl+K`), filter aplikasi, simulasi SSO & pratinjau layanan, inspektor JSON arsitektur SPBE, simulasi booking jadwal sarana olahraga, dan mode aksesibilitas.
- `assets/images/` — Aset visual editorial untuk hero dan masing-masing bidang urusan.

## Cara Membuka Mockup

Buka berkas `index.html` langsung di peramban modern (Chrome, Edge, Firefox) melalui protokol `file://` atau melalui local development server (mis. VS Code Live Server). Tidak memerlukan dependensi build atau runtime tambahan.
