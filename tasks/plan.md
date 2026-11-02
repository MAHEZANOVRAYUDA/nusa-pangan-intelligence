# Implementation Plan: NUSA-PANGAN Independent Audit & Feature Streamlining

## Overview
Rencana perbaikan berdasarkan audit independen menyeluruh terhadap antarmuka aktif NUSA-PANGAN Command Center. Perbaikan berfokus pada:
1. Eliminasi redundansi tombol busur peta (`Semua Koridor` vs `Anomali APT` yang bernilai sama).
2. Perbaikan bug kritis presedensi logika JavaScript pada tipologi wilayah di panel kanan (Jambi yang defisit $-1.509\text{ Ton}$ sebelumnya salah terlabel sebagai *Produsen Surplus*).
3. Sinkronisasi dinamis header kolom tabel provinsi (`H+3 P50`, `H+7 P50`, dll.) sesuai horison yang dipilih (menghilangkan teks hardcoded `H+7`).
4. Standardisasi semantik status risiko pada tabel provinsi agar 100% selaras dengan 3 kategori legenda peta (*Defisit Kritis*, *Waspada Gejolak*, *Surplus Aman*).
5. Penyempurnaan alur aksi solver agar status rute FDP informatif dan memandu pengguna dengan jelas.

---

## Audit Temuan & Architecture Decisions

### 1. Eliminasi Redundansi Filter Busur di Status Bar Peta:
- **Temuan**: Sebelum solver preskriptif dijalankan, tombol `Semua Koridor (29)` dan `Anomali APT (29)` bernilai sama persis (29) dan menampilkan busur merah yang identik. Pengguna bingung karena mengira keduanya adalah data berbeda.
- **Solusi**: Satukan menjadi satu struktur kontrol yang logis tanpa duplikasi:
  1. `[ Semua Koridor Anomali (29) ]` (atau `Semua Jalur APT`): Menampilkan seluruh jalur asimetri transmisi pasar nasional.
  2. `[ Prioritas Kritis (Top 8) ]`: Menyaring hanya 8 koridor dengan dampak disparitas terbesar.
  3. `[ Rute Rekomendasi FDP (X) ]`: Khusus menampilkan rute intervensi hasil solver HiGHS. Jika belum dijalankan, bertuliskan `Rute FDP (0)` dengan tooltip edukatif: *"Jalankan solver di panel kanan untuk menghitung alokasi pengiriman pangan"*.
  - Menghilangkan tombol duplikat `Semua Koridor (29)` sehingga tidak ada lagi dua tombol dengan angka dan fungsi yang sama.

### 2. Perbaikan Bug Kritis Tipologi Wilayah (Operator Precedence Bug):
- **Temuan**: Di `RightPolicyPanel.tsx` L85, ekspresi:
  `const typology = regionDetail?.typology || selectedProvinceState?.risk_status === "SURPLUS_STABLE" ? "SURPLUS_PRODUCER" : "CONSUMPTION_DEFICIT";`
  Secara keliru selalu mengevaluasi ke `"SURPLUS_PRODUCER"` karena operator `||` dievaluasi mendahului ternary `? :`. Akibatnya, provinsi Jambi yang memiliki neraca stok negatif $-1.509\text{ Ton}$ dan bertipologi `CONSUMPTION_DEFICIT` salah diberi label hijau *Produsen Surplus*.
- **Solusi**: Perbaiki pengelompokan tanda kurung dan fallback tipologi:
  `const typology = regionDetail?.typology ?? (selectedProvinceState?.risk_status === "SURPLUS_STABLE" ? "SURPLUS_PRODUCER" : "CONSUMPTION_DEFICIT");`
  Sehingga Jambi dan wilayah defisit lainnya tampil akurat sebagai **`Konsumen Defisit`** (badge Merah Koral).

### 3. Dinamisasi Header Kolom Tabel Provinsi (`ProvinceTable.tsx`):
- **Temuan**: Header kolom tabel di panel kiri tertulis mati `H+7 P50`, padahal pengguna sedang memilih horison `H+1`, `H+3`, atau `H+14`.
- **Solusi**: Teruskan prop `horizonDays` dari `LeftMacroPanel` ke `ProvinceTable` sehingga teks header menjadi: `H+${horizonDays} P50` (misal `H+3 P50`).

### 4. Harmonisasi Status Risiko Tabel dengan Legenda Peta:
- **Temuan**: Di tabel provinsi, baris berstatus `ASYMMETRIC_ANOMALY` diberi badge `Anomali APT`, padahal di legenda peta hanya ada 3 status: *Defisit Kritis (11)*, *Waspada Gejolak (14)*, dan *Surplus Aman (13)*. Ini menimbulkan kebingungan.
- **Solusi**: Ubah badge di tabel menjadi **`Defisit Kritis`** dengan penanda ikon atau sub-label kecil `APT`, sehingga 100% konsisten dengan legenda dan metrik KPI nasional.

---

## Task Breakdown

### Phase 1: Ribbon & Map Controls Streamlining
- [ ] **Task 1: Eliminasi Tombol Redundan di Ribbon Peta (`TacticalMap.tsx`)**
  - Menggabungkan `Semua Koridor` dan `Anomali APT` menjadi satu tombol jelas: `Semua Koridor Anomali (X)`.
  - Mempertahankan `Prioritas (Top 8)` dan `Rute FDP (X)`.
  - Menambahkan tooltip informatif pada `Rute FDP (0)` jika solver belum dijalankan.

### Phase 2: Bug Fix Tipologi & Sinkronisasi Tabel
- [ ] **Task 2: Perbaikan Bug Tipologi Wilayah di Panel Kanan (`RightPolicyPanel.tsx`)**
  - Memperbaiki operator presedensi logika tipologi agar Jambi tampil sebagai *Konsumen Defisit* merah koral.
- [ ] **Task 3: Dinamisasi Kolom Horison & Standardisasi Status di Tabel (`ProvinceTable.tsx`)**
  - Menerima prop `horizonDays` dan mengubah header menjadi `H+${horizonDays} P50`.
  - Menyelaraskan status `ASYMMETRIC_ANOMALY` menjadi `Defisit Kritis` agar selaras dengan legenda peta.

### Phase 3: Verifikasi & Build Gate
- [ ] **Task 4: Pengujian Menyeluruh (Backend Tests & Production Build)**
  - Verifikasi `pytest backend/tests`.
  - Verifikasi `npm --prefix frontend run build`.
  - Verifikasi tampilan runtime di browser.
