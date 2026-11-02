# Implementation Plan: NUSA-PANGAN (Spatio-Temporal Graph Intelligence & Prescriptive Market Operations Engine)

## Overview
Membangun platform intelijen geospasial dan optimasi preskriptif **NUSA-PANGAN** untuk 38 provinsi di Indonesia secara menyeluruh (*end-to-end*) guna memenangkan kompetisi nasional **Satria Data (Big Data Challenge)** dan **GEMASTIK (Divisi Penambangan Data)**. Sistem memadukan arsitektur data Medallion (*Polars + DuckDB*), model prediktif kuantil (*LightGBM Quantile + ST-GCN Residual*), detektor asimetri transmisi harga (*ECM + Isolation Forest*), solver riset operasi (*HiGHS Linear Programming*), backend *FastAPI*, dan *Command Center WebGIS* taktis layar penuh (*Next.js 14 + MapLibre GL JS + Deck.gl*).

---

## Architecture Decisions & Constraints
- **Zero AI-Slop & 100% Bahasa Indonesia Baku:** Seluruh UI/UX, format angka (`tabular-nums`, Rupiah, Tonase), metrik, dan narasi kebijakan menggunakan terminologi resmi instansi Indonesia (BPS, Bapanas, Bank Indonesia, Kemendagri).
- **Free, Open-Source, and Self-Hostable:** Menggunakan DuckDB (serverless analytical store), SciPy HiGHS (C++ LP solver), MapLibre GL JS + Deck.gl dengan basemap bebas token (Carto Dark Matter / OpenFreeMap / bundled offline GeoJSON).
- **High Performance on Modest Hardware:** Ringan di laptop (RAM 8-16 GB, inferensi CPU), waktu inferensi model < 150 ms, dan waktu solver LP < 20 ms.
- **Zero Data Leakage:** Menggunakan *Expanding Window Split* dengan *Purge Gap* ($h$ hari) untuk deret waktu.

---

## Task List

### Phase 0: Workspace Foundation & Inisialisasi Standar
- [x] **Task 1: Project Setup, Dependencies, & Indonesian Formatting Utilities**
  - Setup folder struktur (`backend/`, `frontend/`, `data/bronze/`, `data/silver/`, `data/gold/`, `specs/`).
  - Salin `.antigravityrules` ke akar proyek.
  - Setup `backend/requirements.txt` dan skrip utilitas `backend/utils/indonesian_formatter.py`.
  - Buat unit test `backend/tests/test_indonesian_formatter.py`.

### Checkpoint: Foundation
- [x] Folder siap, utilitas pemformat teruji 100% lolos unit test.

### Phase 1: Medallion Data Engine & Graf Logistik 38 Provinsi
- [x] **Task 2: Master Data 38 Provinsi, 8 Komoditas, & Graf Koridor Perdagangan**
  - Buat `backend/data_engine/indonesia_38_provinces.py` (Kode BPS `11`-`96`, koordinat centroid, luas sawah, indeks H3, tipologi surplus/defisit, 8 komoditas strategis, dan koridor perdagangan darat & Tol Laut).
  - Buat unit test `backend/tests/test_38_provinces.py`.
- [x] **Task 3: Medallion Pipeline (Bronze -> Silver -> Gold) & DuckDB Analytical Store**
  - Buat `backend/data_engine/medallion_pipeline.py` menggunakan Polars + DuckDB.
  - Terapkan generator dinamis realistis 365 hari (musim tanam, curah hujan ekstrem, NDVI Sentinel-2, hari raya, rambatan harga, dan anomali APT) + adaptor CSV/API.
  - Eksekusi pipeline ke `backend/data/nusa_pangan.duckdb` dan buat unit test `backend/tests/test_medallion_pipeline.py`.

### Checkpoint: Data Engine
- [x] Database DuckDB terisi data 38 provinsi x 8 komoditas x 365 hari (Bronze -> Silver -> Gold) terverifikasi.

### Phase 2: Hybrid Spatio-Temporal AI, APT Anomaly Detector, & Prescriptive LP Solver
- [x] **Task 4: Hybrid Spatio-Temporal Forecasting Model (LightGBM Quantile + Graph Residual)**
  - Buat `backend/ml_engine/spatio_temporal_forecaster.py` (fitur lag autoregresif, spatial lag $W \cdot X$, quantile loss P10/P50/P90, dan ST-GCN residual propagation).
  - Skema evaluasi Expanding Window (WMAPE < 4.5%, RMSE, Pinball Loss).
  - Buat unit test `backend/tests/test_forecaster.py`.
- [x] **Task 5: APT Anomaly Detector & Indonesian SHAP Explainability Engine**
  - Buat `backend/ml_engine/apt_anomaly_detector.py` (Error Correction Model + Isolation Forest).
  - Buat `backend/ml_engine/shap_indonesia_explainer.py` (TreeSHAP dengan output atribusi Rp/Kg dalam narasi Bahasa Indonesia).
  - Buat unit test `backend/tests/test_apt_and_shap.py`.
- [x] **Task 6: Prescriptive Operations Research Engine (HiGHS LP Solver)**
  - Buat `backend/ml_engine/prescriptive_lp_solver.py` (Minimum-Cost Network Flow dengan HiGHS solver, simulasi what-if anggaran subsidi, shock panen, penutupan koridor).
  - Buat unit test `backend/tests/test_lp_solver.py`.

### Checkpoint: AI & Optimization Core
- [x] Model terlatih, inferensi kuantil aktif, deteksi APT berjalan, dan solver LP menghasilkan rute pengiriman optimal < 20 ms.

### Phase 3: High-Performance FastAPI Backend
- [x] **Task 7: FastAPI Core, Pydantic v2 Contracts, & REST Endpoints**
  - Buat `backend/main.py` dan router API (`/metadata`, `/analytics/spatio-temporal-state`, `/explainability/region/{region_id}`, `/prescriptive/solve-market-operation`).
  - Terapkan skema Pydantic v2 ketat dan OpenAPI docs berbahasa Indonesia.
  - Buat integration test `backend/tests/test_api.py`.

### Checkpoint: Backend Service
- [x] Seluruh endpoint REST API merespons dengan format data valid dan latensi < 150 ms.

### Phase 4: Tactical WebGIS Command Center (Next.js 14 + MapLibre + Deck.gl)
- [x] **Task 8: Next.js 14 Scaffold, Design Tokens, & Indonesia 38 Provinces GeoJSON**
  - Inisialisasi frontend Next.js 14 (App Router, Tailwind CSS, TypeScript).
  - Terapkan tema Obsidian Slate (`#090D16`), font JetBrains Mono `tabular-nums`.
  - Siapkan file GeoJSON poligon 38 provinsi di `frontend/public/data/indonesia_38_provinces.geojson`.
- [x] **Task 9: Geospatial Canvas & Deck.gl 3D ArcLayer Visualization**
  - Buat komponen peta MapLibre GL JS + Deck.gl (`GeoJsonLayer` dan `ArcLayer`).
  - Render busur merah untuk Anomali Transmisi Harga dan busur hijau-sian untuk Rute Operasi Pasar Preskriptif beserta tooltip interaktif.
- [x] **Task 10: National Macro HUD, Quantile Fan Chart, & Ranking Table (Left Panel)**
  - Buat 4 kartu indikator makro (Rata-rata Nasional vs HAP, Disparitas CV %, WMAPE %, Provinsi Rawan).
  - Buat tabel peringkat padat 38 provinsi dengan interaksi klik *flyTo*.
  - Buat grafik fan chart (harga historis, median P50, rentang kuantil P10-P90).
- [x] **Task 11: What-If Policy Simulator, SHAP Waterfall, & Action Cards (Right Panel)**
  - Buat kontrol slider anggaran Subsidi Ongkos Angkut, slider guncangan panen, dan toggle pemutusan jalur.
  - Integrasikan pemicu tombol optimasi preskriptif secara *real-time*.
  - Tampilkan tabel rute pengiriman prioritas, penghematan anggaran (Rp & %), dan grafik SHAP Waterfall dalam Bahasa Indonesia.

### Checkpoint: Interactive Command Center
- [x] Antarmuka WebGIS interaktif berjalan mulus 60 FPS di browser dengan visualisasi taktis 100% Bahasa Indonesia.

### Phase 5: Final Polish, Verification, & Competition Scientific Documentation
- [x] **Task 12: Comprehensive Scientific README, Evaluation Report, & One-Click Runner**
  - Buat `README.md` berstandar karya ilmiah Satria Data / GEMASTIK.
  - Sediakan skrip eksekusi satu perintah (`run_system.bat` / `run_system.sh`).
  - Jalankan end-to-end audit dan verifikasi akhir seluruh sistem.

### Phase 6: WebGIS Modernization & Realtime Ingestion Engine (Audited Upgrades)
- [x] **Task 13: Genuine Indonesia 38 Provinces Official Boundaries**
  - Ganti poligon lingkaran buatan dengan dataset batas resmi Kemendagri 38 Provinsi (termasuk 4 DOB Papua).
  - Terapkan pewarnaan dwimoda: Status Risiko Pangan (HAP) vs Gugus Kepulauan (Sumatera, Jawa, dll.).
- [x] **Task 14: Zero-Watermark OpenFreeMap Dark Vector Basemap**
  - Mengeliminasi watermark "API key required" CARTO dengan migrasi ke OpenFreeMap Dark Style native MapLibre GL JS.
- [x] **Task 15: Realtime Pangan Ingestion Engine (Bapanas / PIHPS)**
  - Implementasikan `RealtimePanganHarvester` dengan arsitektur tangguh "Resilient Cache-Aside with Graceful Fallback".
  - Sambungkan endpoint `/api/v1/sync/realtime` dan tombol sinkronisasi taktis di UI.
- [x] **Task 16: Test Suite Hardening & Pytest Configuration**
  - Atur `LOKY_MAX_CPU_COUNT` untuk Windows 11 dan buat `pyproject.toml` (26/26 tests passing).

---

## Risks and Mitigations
| Risiko | Tingkat | Strategi Mitigasi |
| :--- | :--- | :--- |
| Keterbatasan memori saat agregasi data besar | Sedang | Menggunakan Polars & DuckDB dengan eksekusi *zero-copy Arrow* (< 2 GB RAM). |
| Mapbox API key rate-limit/berbayar | Rendah | Menggunakan MapLibre GL JS + Carto Dark Matter / OpenFreeMap / offline fallback (100% bebas token). |
| Latensi solver LP jika graf membesar | Rendah | Menggunakan solver HiGHS berbasis C++ terkompilasi (< 20 ms untuk 38 simpul). |
| Data leakage pada time-series cross-validation | Tinggi | Menerapkan *Expanding Window Split* dengan *Purge Gap* berjarak $h$ hari. |
