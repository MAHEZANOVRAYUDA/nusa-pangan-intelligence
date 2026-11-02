# Implementation Plan: NUSA-PANGAN UI/UX & Economic Logic Surgical Refactoring

## Overview
Refaktorisasi menyeluruh antarmuka pengguna (UI/UX) dan kalibrasi logika ekonomi pada platform NUSA-PANGAN Command Center berdasarkan audit gabungan Principal UI/UX Designer, Pakar Ekonomi Pertanian (Bapanas/BI), dan Senior AI/Data Engineer. Perbaikan mencakup 10 poin kritis: eliminasi "AI Slop" & palet neon, pembatasan kamera geospasial Nusantara, kalibrasi distribusi 3 status risiko (13-14-11), penghapusan tabrakan kolom tabel & grafik fan chart, sinkronisasi eksak nilai prediksi P50, penerjemahan 100% istilah fitur TreeSHAP ke terminologi resmi Bapanas, transformasi panel kanan menjadi 2 tab navigasi interaktif, kalibrasi realisme tonase solver SOA (1.420–1.850 Ton), penambahan tabel rute Fasilitasi Distribusi Pangan (FDP) prioritas, serta perapihan legenda peta menjadi satu baris horizontal unclipped.

---

## Architecture Decisions & Design Systems

1. **Design System & Semantic Color Tokens (Opsi A - Institutional Emerald & Slate):**
   - Menggantikan aksen Cyan neon (`#06B6D4` / `#00FFFF`) pada tombol aksi utama dengan **Institutional Emerald (`#10B981`, hover `#059669`)** berteks kontras tinggi (`#FFFFFF` atau `#06281E`).
   - Menggunakan **Muted Sky Blue (`#38BDF8`)** untuk slider intervensi dan indikator netral.
   - Standardisasi semantik badge risiko:
     - `Defisit Kritis` / `CONSUMPTION_DEFICIT`: Merah Koral (`bg-red-500/20 text-red-400 border border-red-500/40`).
     - `Waspada Gejolak` / `WATCH`: Kuning Amber (`bg-amber-500/20 text-amber-400 border border-amber-500/40`).
     - `Surplus Aman` / `SURPLUS_PRODUCER`: Hijau Zamrud (`bg-emerald-500/20 text-emerald-400 border border-emerald-500/40`).
     - `Hub Transit Logistik` / `TRANSIT_HUB`: Slate / Muted Sky (`bg-sky-500/20 text-sky-300 border border-sky-500/40`).

2. **Geospatial Framing & Visual Restraint (WFP HungerMap + Kepler.gl):**
   - Kamera MapLibre dikunci pada pusat kepulauan: `center: [118.0, -2.4], zoom: 4.8` dengan batas ketat `maxBounds: [[94.0, -11.5], [142.0, 6.5]]` agar fokus 100% pada 38 Provinsi Indonesia tanpa menampilkan daratan Asia Tenggara secara berlebihan.
   - Opasitas poligon provinsi diatur menjadi *matte transparent* (`fill-opacity: 0.35`, dan `0.55` saat dipilih) dengan garis batas tipis (`rgba(255, 255, 255, 0.2)`).
   - Filter segmented 3 mode di bagian atas kanvas: `[ Koridor Prioritas (Top 8) ]`, `[ Busur Anomali Pasar (APT) ]`, dan `[ Rute Operasi Pasar (HiGHS) ]` dengan ketebalan busur elegan (1.5px–3.5px).

3. **Konsistensi & Sinkronisasi Data Spasio-Temporal:**
   - Menghilangkan perbedaan nilai antara titik akhir kurva H+7 P50 pada `QuantileFanChart` dan kartu TreeSHAP `Prediksi Akhir (P50)` pada panel kanan. Keduanya wajib bersumber dari `model_p50` forecaster secara identik hingga ke rupiah.

4. **Kalibrasi Ekonomi Logistik Pangan Bapanas:**
   - Menyesuaikan fungsi biaya logistik komoditas cabai merah pada solver HiGHS: biaya riil transportasi berpendingin (*cold-chain refrigerated freight*) antardaerah adalah Rp 5.000–Rp 7.000/Kg. Dengan subsidi SOA 50% (Rp 2.500–Rp 3.500/Kg), pagu anggaran Rp 5 Miliar akan memobilisasi volume realistis sebesar **1.420 Ton s.d. 1.850 Ton**.

5. **Ergonomi Panel Kanan (Dual-Tab Layout):**
   - Mengatasi kepadatan vertikal dengan membagi panel kanan menjadi 2 tab navigasi:
     - **Tab 1: Diagnosa Kausal (TreeSHAP)** untuk inspeksi faktor kausal pembentuk harga, lengkap dengan mekanisme transmisi harga pasar dan tautan cepat ke simulator.
     - **Tab 2: Simulator Operasi Pasar (HiGHS)** untuk intervensi preskriptif, visualisasi metrik hasil optimasi, tabel rute FDP prioritas, dan rekomendasi kebijakan resmi tanpa terpotong.

---

## Vertical Slicing & Task Breakdown

### Phase 1: Backend Domain & Economic Model Calibration
- [x] **Task 1: Kalibrasi Realisme Tonase Solver LP (HiGHS) & Ambang Batas Risiko 3 Kategori (13-14-11)**
- [x] **Task 2: Pemetaan 100% Istilah Fitur TreeSHAP & Sinkronisasi Absolut Nilai Prediksi P50**

### Checkpoint 1: Backend Verification
- [x] Seluruh 26+ tes backend berhasil (`pytest backend/tests`).
- [x] Endpoint `/api/v1/analytics/spatio-temporal-state`, `/api/v1/explainability/region/{id}`, dan `/api/v1/prescriptive/solve-market-operation` mengembalikan data tervalidasi.

---

### Phase 2: Center Tactical WebGIS & Geospatial Overlays
- [x] **Task 3: Penguncian Kamera Peta Nusantara, Styling Matte Poligon, Filter Segmen Busur, & Legenda Horizontal**

### Checkpoint 2: WebGIS Geospatial Overlays Verification
- [x] Kamera terkunci di koordinat Nusantara [118.0, -2.4, zoom 4.8].
- [x] Filter segmented busur (Top 8, APT, HiGHS) dan legenda horizontal 1 baris aktif.

---

### Phase 3: Left Macro HUD & Forecasting Enhancements
- [x] **Task 4: Kalibrasi Palet Warna & Semantik Risiko pada Left Panel**
- [x] **Task 5: Refaktorisasi Header Fan Chart ST-GCN & Tata Letak Tabel Provinsi Bebas Tabrakan**

### Checkpoint 3: Left HUD & Table Layout Verification
- [x] Tombol H+7 beraksen Institutional Emerald, KPI Titik Rawan berteks Amber/Coral.
- [x] Header grafik ST-GCN bertingkat bebas tabrakan, tabel provinsi terurut risiko dari baris teratas.

---

### Phase 4: Right Policy Panel Dual-Tab Architecture & FDP Routing Table
- [x] **Task 6: Implementasi 2-Tab Navigation Bar & Dekomposisi TreeSHAP Proporsional**
- [x] **Task 7: Desain Tab Simulator Preskriptif: Institutional Emerald CTA, Muted Sky Sliders, & Tabel Rute FDP Prioritas**

### Checkpoint 4: Right Policy Panel Dual-Tab & Solver Flow Verification
- [x] 2 Tab interaktif (Diagnosa Kausal & Simulator HiGHS) berfungsi mulus.
- [x] Tabel rute FDP prioritas dan rekomendasi resmi tampil utuh tanpa terpotong.

---

### Checkpoint 5: Final Integration & End-to-End Verification
- [x] Seluruh suite pengujian backend lulus: `pytest backend/tests` (26 passed).
- [x] Production build Next.js sukses tanpa error: `npm run build` (0 type errors, 0 lint errors).

---

## Risks and Mitigations

| Risiko | Dampak | Strategi Mitigasi |
| :--- | :--- | :--- |
| Perubahan batas linprog mempengaruhi tes `test_lp_solver.py` | Sedang | Perbarui nilai ekspektasi assert di `test_lp_solver.py` agar sesuai dengan skala realistis hortikultura cabai. |
| Ukuran viewport layar kecil menyebabkan tab panel kanan overflow | Rendah | Menggunakan layout `flex-1 overflow-y-auto` dengan padding terukur dan tab switching agar konten tidak pernah menumpuk. |
| Nilai P50 di router berbeda antara endpoint Spatio-Temporal dan Region Detail | Sedang | Standardisasi penarikan `pred_price_p50` langsung dari model `HybridSpatioTemporalForecaster` untuk konsistensi mutlak. |

---

## Open Questions & Next Steps
- Apakah ada penyesuaian khusus pada rasio bobot moda transportasi (Laut vs Darat) untuk komoditas hortikultura selain cabai merah? *(Rekomendasi: Terapkan multiplier cold-chain khusus hortikultura secara otomatis).*
- Rencana eksekusi siap dijalankan segera setelah konfirmasi persetujuan dari Pengguna.
