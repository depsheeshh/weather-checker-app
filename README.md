# Langit — Prakiraan Cuaca & Kualitas Udara

Aplikasi web pengecek cuaca real-time yang ringan, responsif, dan ramah mesin pencari (SEO-ready) untuk memantau kondisi cuaca, prakiraan 24 jam dan 7 hari, kualitas udara (AQI), indeks UV, serta rekomendasi aktivitas harian di seluruh kota di Indonesia dan dunia.

Live demo (GitHub Pages): [depsheeshh.github.io/weather-checker-app](https://depsheeshh.github.io/weather-checker-app/)

## Fitur Utama

- **Pencarian Kota dengan Autocomplete**: Saran lokasi otomatis (*keyboard-friendly*) serta tombol **Lokasi Saya** menggunakan Browser Geolocation.
- **Kartu Cuaca Adaptif**: Latar kartu utama menyesuaikan kondisi cuaca dan waktu siang/malam setempat, dilengkapi suhu terasa (*feels like*), suhu tertinggi/terendah, peluang hujan, serta ringkasan kualitas udara.
- **Prakiraan 24 Jam & Grafik SVG**: Grafik interaktif untuk memantau tren **Suhu**, **Peluang Hujan (%)**, dan **Kecepatan Angin (km/j)** per jam.
- **Prakiraan 7 Hari Interaktif**: Rentang suhu mingguan yang dapat diklik untuk melihat rincian curah hujan, angin maksimum, UV maksimum, dan jam matahari terbit/terbenam.
- **Indikator Atmosfer & Kualitas Udara**: US AQI (`PM2.5` & `PM10`), Indeks UV, kompas arah & kecepatan angin, kelembapan & titik embun, busur matahari, serta tekanan udara & jarak pandang.
- **Indeks Aktivitas Harian**: Rekomendasi otomatis untuk olahraga luar ruang, menjemur pakaian, berkendara, dan perlindungan sinar UV.
- **Personalisasi Lokal**: Pengalih satuan `°C` / `°F`, simpan kota favorit ke bilah akses cepat (`localStorage`), dan tautan kota yang bisa dibagikan (`?kota=Bandung`).

## Standar SEO & Teknis

- **Semantic HTML5 & Aksesibilitas**: Struktur `header`, `nav`, `main`, `section`, `article`, `aside`, `footer`, *skip link*, serta atribut ARIA (`combobox`, `aria-live`, `aria-expanded`).
- **Dynamic Metadata**: Pembaruan otomatis `<title>`, `meta description`, `canonical`, dan tag Open Graph saat kota berganti melalui parameter URL `?kota=...`.
- **Structured Data (JSON-LD)**: Skema `WebSite` (`SearchAction`), `WebApplication`, dan `FAQPage`.
- **Crawlability & PWA-ready**: Dilengkapi [robots.txt](robots.txt), [sitemap.xml](sitemap.xml), [site.webmanifest](site.webmanifest), favicon SVG, serta gambar pratinjau Open Graph (`img/og-cover.png`).

## Teknologi yang Digunakan

- **HTML5** semantik
- **CSS3** kustom (CSS Grid, Flexbox, CSS Variables, tanpa framework eksternal)
- **Vanilla JavaScript** (ES6+, Fetch API, SVG dinamis, `localStorage`, History API)
- **[Open-Meteo API](https://open-meteo.com/)** (Weather Forecast, Geocoding, dan Air Quality API — tanpa API key di sisi klien)
- **[BigDataCloud Reverse Geocoding](https://www.bigdatacloud.com/)** untuk penamaan lokasi dari koordinat GPS

## Struktur Proyek

```text
weather-app/
├── index.html          # Halaman utama, markup semantik, meta SEO & JSON-LD
├── styles.css          # Stylesheet responsif & tema atmosfer
├── scripts.js          # Logika fetch cuaca, AQI, grafik SVG & manajemen state
├── robots.txt          # Aturan perayapan mesin pencari
├── sitemap.xml         # Peta situs untuk kota-kota utama
├── site.webmanifest    # Metadata web app & ikon
├── README.md
└── img/
    ├── favicon.svg     # Ikon aplikasi vektor
    ├── og-cover.png    # Gambar pratinjau Open Graph (1200x630)
    └── bg.jpg
```

## Cara Menjalankan Secara Lokal

Karena aplikasi menggunakan parameter URL dan `fetch` modern, jalankan melalui server lokal (bukan `file://` langsung):

```bash
# Menggunakan Python
python -m http.server 8765
```

Lalu buka `http://localhost:8765/` di browser (atau gunakan ekstensi **Live Server** di VS Code).

## Developer

Muhamad Rifky Depiputra  
Mahasiswa Manajemen Informatika Semester 4 UCIC  
Backend Web Developer enthusiast
