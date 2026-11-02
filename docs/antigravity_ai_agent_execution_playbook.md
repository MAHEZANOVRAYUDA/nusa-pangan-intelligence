# PANDUAN EKSEKUSI & KUMPULAN PROMPT SIAP PAKAI (ANTIGRAVITY MASTER PLAYBOOK — EDISI BAHASA INDONESIA)

Dokumen ini berisi **Aturan Sistem (`.antigravityrules`)**, **Kamus Terminologi Kebijakan Nasional**, dan **Urutan Prompt Siap Salin** yang dirancang khusus agar AI Agent (**Antigravity**) membangun sistem **NUSA-PANGAN** secara utuh dalam **Bahasa Indonesia baku berstandar eksekutif/pemerintahan (BPS, Bapanas, Bank Indonesia, dan Kemendagri)**, bebas dari *AI slop*, serta langsung tepat sasaran di hadapan dewan juri **Satria Data (BDC)** dan **GEMASTIK (Penambangan Data)**.

---

## 1. Persiapan Struktur Direktori di Workspace Anda

Buat folder proyek baru dan letakkan kelima dokumen spesifikasi di dalam folder `specs/` seperti struktur berikut:

```text
nusa-pangan/
├── specs/
│   ├── PRD.md
│   ├── ARCHITECTURE.md
│   ├── FLOWCHART.md
│   ├── TECH_STACK_AND_DATABASE.md
│   └── UI_UX_DESIGN_SPEC.md
└── .antigravityrules   <-- (Salin isi Bagian 2 di bawah ini ke dalam file ini)
```

---

## 2. Isi File `.antigravityrules` (Salin ke Konfigurasi Sistem Antigravity)

Salin seluruh blok di bawah ini ke dalam file `.antigravityrules` (atau System Prompt Antigravity Anda):

```markdown
# ATURAN SISTEM WAJIB UNTUK AGEN ANTIGRAVITY — PROYEK NUSA-PANGAN

Anda adalah Principal Data Engineer, Peneliti Machine Learning Spasio-Temporal, dan Arsitek Sistem Geospasial yang sedang membangun **NUSA-PANGAN** (*Sistem Intelijen Spasio-Temporal & Optimasi Preskriptif Distribusi Pangan Nasional 38 Provinsi*) untuk memenangkan kompetisi nasional **Satria Data (Big Data Challenge)** dan **GEMASTIK (Divisi Penambangan Data)** dari Belmawa/Puspresnas.

## 1. KEPATUHAN MUTLAK PADA DOKUMEN SPESIFIKASI (`/specs/`)
Sebelum menulis atau mengubah kode apa pun, wajib membaca dan mematuhi seluruh spesifikasi di dalam folder `/specs/`:
- `specs/PRD.md` untuk perumusan matematis graf spasio-temporal, deteksi asimetri harga, optimasi *Minimum-Cost Network Flow*, dan metrik evaluasi.
- `specs/ARCHITECTURE.md` untuk arsitektur Medallion (Bronze -> Silver -> Gold), model hibrida LightGBM Quantile + ST-GCN Residual, dan solver LP HiGHS.
- `specs/TECH_STACK_AND_DATABASE.md` untuk skema database, penggunaan Polars/DuckDB, dan kontrak REST API FastAPI.
- `specs/UI_UX_DESIGN_SPEC.md` untuk tata letak *Command Center* berbasis MapLibre GL JS + Deck.gl.

## 2. KEWAJIBAN 100% BAHASA INDONESIA BAKU & TERMINOLOGI KEBIJAKAN NASIONAL
Seluruh teks yang tampil di layar pengguna (UI/UX), label grafik, *tooltip* peta, nama fitur pada grafik SHAP Explainability, ringkasan rekomendasi kebijakan, hingga dokumentasi wajib menggunakan **Bahasa Indonesia yang baku, jelas, dan sesuai terminologi resmi instansi Indonesia (BPS, Bapanas, TPID, Bank Indonesia, Bulog)**:
- DILARANG menampilkan nama variabel kode mentah di UI (seperti `spatial_lag_price_7d`, `ndvi_zonal_mean`, atau `apt_anomaly_zscore`).
- WAJIB menerjemahkan seluruh variabel teknis ke dalam bahasa kebijakan yang langsung dipahami pengambil keputusan:
  - `price_producer` -> **"Harga Produsen (Tingkat Petani)"**
  - `price_consumer` -> **"Harga Konsumen (Pasar Eceran)"**
  - `het_hap_reference` -> **"Harga Acuan Pemerintah (HAP/HET)"**
  - `pred_price_p50` -> **"Prediksi Harga Utama (Median)"**
  - `pred_price_p10` & `p90` -> **"Rentang Batas Bawah (P10) & Risiko Lonjakan (P90)"**
  - `apt_anomaly_zscore` -> **"Skor Anomali Disparitas & Transmisi Harga"**
  - `spatial_lag_price` -> **"Efek Rambatan Harga Provinsi Pemasok"**
  - `ndvi_zonal_mean` -> **"Indeks Kesehatan Tanaman Sentra (NDVI Satelit)"**
  - `rainfall_mm` -> **"Intensitas Curah Hujan Sentra Produksi (BMKG)"**
  - `recommended_tonnage` -> **"Rekomendasi Kuota Fasilitasi Distribusi Pangan (Ton)"**
  - `subsidy_allocated_rp` -> **"Alokasi Subsidi Ongkos Angkut / SOA (Rp)"**

## 3. STANDAR REKAYASA DATA & AI (ZERO MOCK / ZERO LEAKAGE)
- **GUNAKAN POLARS & DUCKDB:** Gunakan `polars` dan `duckdb` untuk seluruh pemrosesan data agar cepat dan hemat RAM (< 2 GB).
- **TANPA DATA LEAKAGE:** Seluruh pembuatan fitur *lag* waktu dan *rolling window* wajib menggunakan pergeseran waktu masa lalu (`shift`) sebelum agregasi.
- **DATA REALISTIS 38 PROVINSI INDONESIA:** Gunakan kode wilayah resmi BPS/Kemendagri (`11` Aceh s.d. `96` Papua Barat Daya), koordinat nyata, jalur distribusi darat dan Tol Laut nyata, serta satuan harga `Rp/Kg`.
- **OPTIMASI MATEMATIS NYATA:** Endpoint preskriptif wajib menjalankan solver Pemrograman Linier `scipy.optimize.linprog(method="highs")` untuk menghitung rute dan tonase pengiriman paling hemat biaya secara *real-time*.

## 4. ATURAN KETAT DESAIN VISUAL (ANTI-AI-SLOP)
- **TANPA HALAMAN PROMOSI/HERO BANNER:** Langsung buka layar utama **Pusat Kendali Spasio-Temporal (`100vw x 100vh`)** dengan peta interaktif 38 Provinsi di tengah layar.
- **PALET WARNA TAKTIS KONTRAS TINGGI:** Gunakan latar belakang Obsidian (`#090D16`), permukaan panel Slate (`#111827`), serta warna status semantik: Hijau Zamrud (`#10B981` untuk Surplus/Aman), Kuning Amber (`#F59E0B` untuk Waspada), Merah Kirmizi (`#EF4444` untuk Defisit Kritis/Anomali Distribusi), dan Biru Sian (`#06B6D4` untuk Rute Intervensi Preskriptif).
- **FORMAT ANGKA INDONESIA & FONT MONOSPACE:** Semua angka harga dan anggaran wajib diformat dengan pemisah ribuan titik ala Indonesia (contoh: `Rp 64.500/Kg`, `Rp 3,50 Miliar`, `1.250 Ton`) menggunakan kelas `font-mono tabular-nums`.
```

---

## 3. Urutan Prompt Siap Salin untuk Diberikan ke Antigravity

Berikan **5 Prompt di bawah ini secara berurutan** (satu per satu) kepada AI Antigravity Anda. Tunggu setiap tahap selesai sebelum melanjutkan ke tahap berikutnya.

---

### PROMPT 0: Inisialisasi Proyek & Pemahaman Konteks (Berikan Pertama Kali)

> **Salin & Kirim ke Antigravity:**
> ```text
> Baca secara menyeluruh file `.antigravityrules` dan seluruh dokumen spesifikasi di dalam folder `specs/` (`PRD.md`, `ARCHITECTURE.md`, `FLOWCHART.md`, `TECH_STACK_AND_DATABASE.md`, dan `UI_UX_DESIGN_SPEC.md`).
> 
> Tugas kita adalah membangun sistem **NUSA-PANGAN (Sistem Intelijen Spasio-Temporal & Optimasi Preskriptif Distribusi Pangan Nasional 38 Provinsi)** untuk kompetisi nasional Satria Data (Big Data Challenge) dan GEMASTIK (Penambangan Data).
> 
> Pastikan seluruh antarmuka pengguna, label data, penjelasan faktor pendorong harga (SHAP), status risiko wilayah, serta rekomendasi kebijakan Operasi Pasar/Fasilitasi Distribusi Pangan disajikan 100% dalam **Bahasa Indonesia yang baku, tajam, dan mudah dipahami oleh dewan juri maupun instansi pemerintah (Bapanas, BPS, Bank Indonesia, TPID)**.
> 
> Sebagai langkah awal:
> 1. Buat struktur folder proyek (`backend/`, `frontend/`, `scripts/`, `data/bronze/`, `data/silver/`, `data/gold/`).
> 2. Buat file konfigurasi dependensi backend (`backend/requirements.txt` atau `pyproject.toml`) dan skrip utilitas pemformatan Bahasa Indonesia (`backend/utils/indonesian_formatter.py`) yang memformat angka Rupiah (`Rp 52.400/Kg`, `Rp 4,25 Miliar`), satuan tonase (`1.450 Ton`), tanggal Bahasa Indonesia, dan kamus pemetaan nama fitur teknis ke istilah kebijakan Bahasa Indonesia.
> 3. Konfirmasikan kesiapan arsitektur sebelum kita masuk ke Fase 1.
> ```

---

### PROMPT FASE 1: Pembangunan Medallion Data Pipeline, Graf Logistik 38 Provinsi, & DuckDB

> **Salin & Kirim ke Antigravity setelah Prompt 0 Selesai:**
> ```text
> Sekarang kita mengeksekusi **Fase 1: Rekayasa Data Multi-Modal & Arsitektur Medallion (38 Provinsi)** mengacu pada `specs/ARCHITECTURE.md` dan `specs/TECH_STACK_AND_DATABASE.md`.
> 
> Bangun modul-modul berikut secara lengkap dan dapat langsung dieksekusi:
> 1. `backend/data_engine/indonesia_38_provinces.py`:
>    - Berisi data master autentik seluruh **38 Provinsi di Indonesia** (Kode BPS `11` Aceh s.d. `96` Papua Barat Daya, nama resmi provinsi dalam Bahasa Indonesia, kelompok pulau, koordinat pusat `lat/lon`, jumlah penduduk, luas baku lahan pertanian dalam hektar, indeks heksagonal H3 pusat, dan status tipologi wilayah: Sentra Produksi Surplus, Wilayah Transit, atau Wilayah Konsumsi Defisit).
>    - Berisi daftar 8 Komoditas Pangan Strategis (`beras_medium`, `beras_premium`, `cabai_merah`, `cabai_rawit`, `bawang_merah`, `bawang_putih`, `telur_ayam`, `minyak_goreng`) lengkap dengan nama Bahasa Indonesia, satuan (`Rp/Kg` atau `Rp/Liter`), Harga Acuan Pemerintah (HAP/HET), faktor susut angkut, dan bobot inflasi pangan.
>    - Berisi **Graf Koridor Distribusi Antardaerah** (`graph_trade_corridors`) yang memetakan jalur perdagangan pangan nyata di Indonesia (Jalur Lintas Sumatera, Tol Trans-Jawa, Lintas Kalimantan, Lintas Sulawesi, serta Rute Pelayaran Tol Laut & Penyeberangan Antarpulau) lengkap dengan jarak (km), waktu tempuh (jam), indeks kecuraman topografi DEMNAS, biaya dasar logistik (`Rp/Ton/Km`), dan kapasitas angkut harian.
> 
> 2. `backend/data_engine/medallion_pipeline.py`:
>    - Menggunakan **Polars dan DuckDB**, bangun pipeline data otomatis **Bronze -> Silver -> Gold** untuk 365 hari terakhir di 38 provinsi.
>    - Sediakan modul *konektor data terbuka* (untuk membaca CSV/API Panel Harga Bapanas & BMKG jika tersedia) dan *generator simulasi spasio-temporal realistis* yang memodelkan dinamika nyata pangan Indonesia: siklus musim tanam/panen, pengaruh curah hujan ekstrem BMKG dan indeks vegetasi satelit (NDVI Sentinel-2) terhadap pasokan hulu, lonjakan permintaan Hari Besar Keagamaan Nasional (Ramadhan/Idulfitri/Nataru), rambatan harga antarprovinsi, serta insiden **Anomali Asimetri Transmisi Harga** (ketika harga petani di hulu anjlok namun harga pasar di provinsi hilir tetap tinggi akibat hambatan distribusi/tengkulak).
>    - Terapkan imputasi spasio-temporal yang bersih di lapisan Silver dan simpan seluruh tabel ke database `backend/data/nusa_pangan.duckdb` sesuai skema DDL pada `specs/TECH_STACK_AND_DATABASE.md`.
> 
> 3. Jalankan pipeline tersebut dan tampilkan ringkasan statistik hasil verifikasi tabel di terminal.
> ```

---

### PROMPT FASE 2: Mesin AI Spasio-Temporal, Detektor Anomali Disparitas, SHAP Bahasa Indonesia, & Solver Optimasi Operasi Pasar

> **Salin & Kirim ke Antigravity setelah Fase 1 Selesai:**
> ```text
> Sekarang kita mengeksekusi **Fase 2: Pemodelan AI Hibrida, Penjelasan SHAP Bahasa Indonesia, & Mesin Optimasi Preskriptif** mengacu pada `specs/PRD.md` dan `specs/ARCHITECTURE.md`.
> 
> Bangun modul-modul berikut tanpa ada kode *mock/dummy*:
> 1. `backend/ml_engine/spatio_temporal_forecaster.py`:
>    - Bangun rekayasa fitur spasio-temporal bebas *data leakage*: *Autoregressive Price Lags* (H-1, H-3, H-7, H-14, H-30), volatilitas bergulir, selisih harga produsen-konsumen, anomali curah hujan & NDVI sentra, serta **Fitur Spatial Lag ($\mathbf{W}\mathbf{X}$)** yang menghitung rata-rata tertimbang harga dan pasokan dari provinsi pemasok terhubung.
>    - Latih model hibrida **LightGBM Quantile Regression** ($\alpha \in \{0.10, 0.50, 0.90\}$) yang dikombinasikan dengan lapisan propagasi residual graf spasio-temporal (**ST-GCN Residual Propagation**) untuk memprediksi harga konsumen pada horison $H+1, H+7, H+14,$ dan $H+30$ hari di 38 provinsi.
>    - Evaluasi dengan skema *Expanding Window Time-Series Split* dan catat metrik **WMAPE (%)**, **RMSE (Rp/Kg)**, dan **Pinball Loss**.
> 
> 2. `backend/ml_engine/apt_anomaly_detector.py`:
>    - Hitung **Indeks Asimetri Transmisi Harga ($Z_{ij,t}^{APT}$)** dan jalankan *Isolation Forest* pada setiap koridor perdagangan untuk mendeteksi jalur distribusi yang mengalami anomali kemacetan pasokan atau lonjakan margin tidak wajar.
>    - Klasifikasikan status setiap provinsi ke dalam 5 kategori jelas dalam Bahasa Indonesia:
>      - `SURPLUS_STABLE` -> **"Surplus & Harga Stabil"**
>      - `NORMAL` -> **"Terkendali Sesuai HAP"**
>      - `WATCH` -> **"Waspada Gejolak Harga"**
>      - `CRITICAL_DEFICIT` -> **"Defisit & Rawan Inflasi Tinggi"**
>      - `ASYMMETRIC_ANOMALY` -> **"Anomali Transmisi & Distorsi Distribusi"**
> 
> 3. `backend/ml_engine/shap_indonesia_explainer.py`:
>    - Gunakan `shap.TreeExplainer` untuk menghitung kontribusi setiap fitur terhadap prediksi harga di masing-masing provinsi dalam satuan **Rupiah per Kilogram (`Rp/Kg`)**.
>    - Terjemahkan output SHAP ke dalam penjelasan Bahasa Indonesia yang konkret dan siap tampil di UI, contoh:
>      - `"Rambatan Kenaikan Harga dari Provinsi Pemasok: +Rp 1.950/Kg"`
>      - `"Gangguan Curah Hujan Ekstrem di Sentra Produksi: +Rp 1.200/Kg"`
>      - `"Panen Raya Lokal (Indeks Vegetasi NDVI Tinggi): -Rp 850/Kg"`
> 
> 4. `backend/ml_engine/prescriptive_lp_solver.py`:
>    - Implementasikan solver **Minimum-Cost Network Flow** menggunakan `scipy.optimize.linprog(method="highs")`.
>    - Solver harus menerima input skenario kebijakan (*plafon anggaran Subsidi Ongkos Angkut dalam Rupiah, persentase subsidi, daftar koridor yang terputus/terhambat bencana, dan guncangan produksi di provinsi tertentu*) lalu menghitung secara eksak:
>      a) Dari provinsi surplus mana harus dikirim berapa **Ton** komoditas ke provinsi defisit mana.
>      b) Berapa biaya logistik normal vs biaya setelah Subsidi Ongkos Angkut (SOA).
>      c) Berapa **Penghematan Anggaran Negara (Rp & %)** dibandingkan distribusi tanpa optimasi jaringan.
>      d) Berapa proyeksi penurunan harga (Rp/Kg) dan penurunan indeks disparitas nasional (CV).
> 
> 5. Jalankan pelatihan model, simpan hasil prediksi serta nilai SHAP ke tabel `ml_predictions_and_anomalies` di DuckDB, dan jalankan pengujian solver LP di terminal.
> ```

---

### PROMPT FASE 3: Pembangunan FastAPI Backend Berbahasa Indonesia

> **Salin & Kirim ke Antigravity setelah Fase 2 Selesai:**
> ```text
> Sekarang kita mengeksekusi **Fase 3: Layanan Backend FastAPI Berkecepatan Tinggi** mengacu pada `specs/TECH_STACK_AND_DATABASE.md`.
> 
> 1. Bangun aplikasi utama `backend/main.py` dengan skema respons Pydantic v2 yang rapi, dokumentasi OpenAPI berbahasa Indonesia, dan konfigurasi CORS untuk frontend.
> 2. Implementasikan endpoint berikut dengan waktu respons < 150 ms:
>    - `GET /api/v1/metadata/commodities-and-regions`: Mengembalikan daftar 8 komoditas strategis, data lengkap 38 provinsi (koordinat, poligon/titik GeoJSON, populasi, lahan pertanian), dan jaringan koridor distribusi darat/laut.
>    - `GET /api/v1/analytics/spatio-temporal-state`: Menerima parameter `commodity_id` dan `horizon_days` (1, 7, 14, 30). Mengembalikan ringkasan eksekutif nasional (Rata-rata Harga Nasional, Harga Acuan HAP/HET, Akurasi Model WMAPE, Koefisien Variasi Disparitas Antar-Provinsi, Jumlah Provinsi Rawan Inflasi), daftar status 38 provinsi beserta prediksi harga P10, P50, P90, serta daftar koridor yang terdeteksi mengalami Anomali Transmisi Harga.
>    - `GET /api/v1/explainability/region/{region_id}`: Mengembalikan detail lengkap satu provinsi: deret waktu historis 90 hari (Harga Produsen vs Harga Konsumen vs HAP), kurva prediksi masa depan (P10, P50, P90), indikator agroklimat (curah hujan & NDVI), serta daftar faktor pendorong harga (SHAP) lengkap dengan kalimat penjelasan Bahasa Indonesia.
>    - `POST /api/v1/prescriptive/solve-market-operation`: Menjalankan solver Pemrograman Linier HiGHS secara *real-time* berdasarkan parameter simulasi kebijakan pengguna dan mengembalikan rekomendasi rute Fasilitasi Distribusi Pangan (FDP) / Operasi Pasar, rincian tonase, alokasi subsidi, ringkasan narasi rekomendasi kebijakan otomatis dalam Bahasa Indonesia, serta penghematan biaya.
> 3. Buat dan jalankan skrip pengujian otomatis (`backend/tests/test_api.py`) untuk memastikan keempat endpoint mengembalikan data JSON yang valid dan akurat.
> ```

---

### PROMPT FASE 4: Pembangunan Antarmuka Pusat Kendali WebGIS (100% Bahasa Indonesia & Anti-AI-Slop)

> **Salin & Kirim ke Antigravity setelah Fase 3 Selesai:**
> ```text
> Sekarang kita mengeksekusi **Fase 4: Antarmuka Pusat Kendali Geospasial NUSA-PANGAN (Frontend Next.js + MapLibre GL JS + Deck.gl)** dengan mematuhi `specs/UI_UX_DESIGN_SPEC.md` dan aturan `.antigravityrules`.
> 
> Perhatikan aturan mutlak berikut:
> - **100% BAHASA INDONESIA:** Seluruh judul panel, tombol, filter, kartu metrik, legenda peta, tabel peringkat provinsi, grafik deret waktu, faktor SHAP, hingga simulator kebijakan wajib menggunakan Bahasa Indonesia yang jelas dan profesional.
> - **DESAIN TAKTIS KONTRAS TINGGI (ZERO AI SLOP):** Tanpa halaman promosi/landing page. Aplikasi langsung membuka ruang kendali layar penuh (`100vw x 100vh`) dengan tema gelap Obsidian (`#090D16`), panel Slate transparan (`#111827/90`), dan font monospace `tabular-nums` untuk semua angka Rupiah, tonase, dan persentase.
> 
> Bangun komponen-komponen utama berikut di dalam `frontend/`:
> 1. **Bilah Navigasi Atas (Header Komando Nasional):**
>    - Identitas sistem: **"NUSA-PANGAN | Sistem Intelijen Spasio-Temporal & Optimasi Distribusi Pangan 38 Provinsi"**.
>    - Pemilih Komoditas Strategis (Beras Medium, Cabai Merah, Cabai Rawit, Bawang Merah, dll. beserta info HAP/HET acuan).
>    - Pemilih Horison Prediksi: **`H+1 Hari`**, **`H+7 Hari`**, **`H+14 Hari`**, **`H+30 Hari`**.
>    - Sakelar Mode Lapisan Peta: **`Mode Diagnostik Risiko & Anomali`** vs **`Mode Rute Operasi Pasar Preskriptif`**.
> 
> 2. **Kanvas Peta Geospasial Interaktif 38 Provinsi (Tengah Layar — MapLibre GL JS + Deck.gl):**
>    - Menampilkan 38 Provinsi di seluruh Indonesia dengan pewarnaan semantik berdasarkan status ketahanan & gejolak harga (Hijau: Surplus/Stabil, Kuning: Waspada, Merah: Defisit Kritis/Rawan Inflasi).
>    - Menampilkan **Busur Jaringan Logistik (`ArcLayer`)**:
>      - Garis busur merah berdenyut untuk koridor yang terdeteksi mengalami **Anomali Disparitas & Transmisi Harga**.
>      - Garis busur hijau-sian tebal untuk **Rute Rekomendasi Fasilitasi Distribusi Pangan (Operasi Pasar)** dari provinsi surplus ke provinsi defisit hasil perhitungan solver Pemrograman Linier.
>    - **Tooltip Interaktif Bahasa Indonesia:** Saat kursor diarahkan ke provinsi atau jalur koridor, tampilkan kartu informasi berisi Nama Provinsi, Status Risiko, Harga Petani vs Harga Pasar Konsumen, Prediksi Harga, Neraca Surplus/Defisit (Ton), dan Indeks Kesehatan Tanaman (NDVI).
> 
> 3. **Panel Kiri — Intelijen Makro Nasional & Diagnostik Wilayah:**
>    - **4 Kartu Indikator Utama:** Rata-Rata Harga Nasional (vs HAP), Indeks Disparitas Antar-Wilayah (CV %), Akurasi Prediksi Model (WMAPE %), dan Jumlah Provinsi Rawan Lonjakan Harga.
>    - **Tabel Peringkat 38 Provinsi:** Dapat diurutkan berdasarkan Risiko Lonjakan Harga tertinggi, Margin Produsen-Konsumen tertinggi, atau Surplus tertinggi. Mengklik salah satu provinsi akan menggerakkan kamera peta (*flyTo*) ke provinsi tersebut dan memperbarui grafik detail.
>    - **Grafik Rentang Prediksi Harga (Quantile Fan Chart):** Menampilkan pergerakan Harga Konsumen Aktual, Harga Tingkat Petani, garis Harga Acuan Pemerintah (HAP), serta pita prediksi **Median (P50)** dan **Rentang Ketidakpastian (P10–P90)**.
> 
> 4. **Panel Kanan — Simulator Kebijakan "Bagaimana-Jika" (What-If) & Penjelasan AI (SHAP):**
>    - **Simulator Intervensi Operasi Pasar & Subsidi Ongkos Angkut:**
>      - *Slider* **Plafon Anggaran Subsidi Ongkos Angkut (SOA):** `Rp 500 Juta` s.d. `Rp 25 Miliar`.
>      - *Slider* **Persentase Subsidi Tarif Logistik:** `10%` s.d. `80%`.
>      - *Simulasi Guncangan Produksi Hulu:* Pilih provinsi sentra produksi + *slider* perubahan pasokan (`-40% Gagal Panen/Banjir` s.d. `+40% Panen Raya`).
>      - *Simulasi Hambatan Jalur Logistik:* Pilihan untuk menonaktifkan koridor tertentu (simulasi jalan lintas terputus atau cuaca buruk pelayaran) dan tombol **"Hitung Rute Operasi Pasar Optimal"**.
>    - **Kartu Hasil Optimasi Preskriptif:** Menampilkan Total Kuota Distribusi (Ton), Estimasi Penghematan Anggaran (Rp & %), daftar tabel **Rute Pengiriman Prioritas (Provinsi Asal -> Provinsi Tujuan, Kuota Tonase, Biaya Subsidi, Estimasi Penurunan Harga)**, serta **Rekomendasi Narasi Kebijakan Eksekutif Otomatis**.
>    - **Grafik Penjelasan Faktor Pendorong Harga (SHAP Explainability Bahasa Indonesia):** Menampilkan diagram batang horizontal kontribusi faktor positif (menaikkan harga) dan negatif (menurunkan harga) dalam `Rp/Kg` untuk provinsi yang sedang dipilih.
> 
> Pastikan baik server backend FastAPI maupun frontend Next.js dapat berjalan bersama dengan mulus tanpa *error* konsol.
> ```

---

### PROMPT FASE 5: Dokumentasi Riset & Panduan Presentasi Juara Nasional (`README.md`)

> **Salin & Kirim ke Antigravity setelah Fase 4 Selesai:**
> ```text
> Sebagai tahap penutup, buat file `README.md` utama di akar repositori dalam **Bahasa Indonesia berstandar karya ilmiah kompetisi nasional (Satria Data Big Data Challenge & GEMASTIK Penambangan Data)** yang mencakup:
> 1. Judul, Ringkasan Eksekutif, dan Urgensi Masalah Disparitas Harga Pangan di 38 Provinsi Indonesia.
> 2. Kebaruan Metodologi (*First Principles & Scientific Novelty*): Arsitektur Medallion (Polars + DuckDB), Pemodelan Hibrida *LightGBM Quantile + Spatio-Temporal Graph Residual*, Deteksi Asimetri Transmisi Harga (*Error Correction Model + Isolation Forest*), dan Optimasi Riset Operasi (*Minimum-Cost Network Flow*).
> 3. Diagram Alir Sistem menggunakan Mermaid.js.
> 4. Tabel Hasil Evaluasi Eksperimen Model (WMAPE, RMSE, Pinball Loss) dan Simulasi Dampak Efisiensi Ekonomi/Anggaran Subsidi.
> 5. Panduan menjalankan sistem secara lokal hanya dengan satu perintah (`run_system.sh` / `run_system.bat` atau `docker compose up`).
> ```