# UI/UX DESIGN SPECIFICATION: NUSA-PANGAN COMMAND CENTER

## 1. Filosofi Desain: High-Contrast Tactical Geospatial Intelligence (Anti-AI-Slop)
Untuk memukau dewan juri Satria Data dan GEMASTIK sejak detik pertama demo dibuka, antarmuka pengguna **dilarang keras** menggunakan pola template generik (*AI slop*).
- **Aturan Ketat Anti-AI-Slop:**
  1. **Tanpa Hero Banner Promosi:** Aplikasi langsung membuka **Tactical Full-Screen Viewport (`100vw x 100vh`)** dengan kanvas peta *WebGIS* interaktif 38 Provinsi sebagai pusat gravitasi visual.
  2. **Tanpa Gradien Ungu/Neon Generik:** Menggunakan palet warna **Obsidian Slate & High-Contrast Semantic Tokens** yang terinspirasi dari ruang kendali operasi logistik dan Bloomberg Terminal.
  3. **Tipografi Presisi Numerik:** Semua angka harga, tonase, persentase inflasi, dan koordinat wajib menggunakan `font-variant-numeric: tabular-nums` dengan font *monospace* agar sejajar sempurna saat nilai berubah secara *real-time*.

---

## 2. Sistem Token Warna & Tipografi (Design System)

### 2.1 Color Palette (Dark Tactical Theme)
| Peran Elemen | Nama Token | Kode Hex | Aturan Penggunaan |
| :--- | :--- | :--- | :--- |
| **Canvas Base** | `bg-obsidian-950` | `#090D16` | Latar belakang utama aplikasi dan warna dasar lautan pada peta *MapLibre*. |
| **Panel Surface** | `bg-slate-900/90` | `#111827` | Panel mengambang (*floating HUD panels*) dengan `backdrop-filter: blur(12px)` dan border `1px solid #1F2937`. |
| **Elevated Card** | `bg-slate-800` | `#1E293B` | Kartu metrik mikro, baris tabel aktif, dan kontrol *slider*. |
| **Text Primary** | `text-slate-100` | `#F8FAFC` | Judul metrik utama, nilai Rupiah, dan label provinsi. |
| **Text Muted** | `text-slate-400` | `#94A3B8` | Label sekunder, satuan (`Rp/Kg`, `Ton`), dan catatan kaki metodologi. |
| **Surplus / Optimal** | `accent-emerald` | `#10B981` | Provinsi sentra surplus produksi & busur rute Operasi Pasar optimal. |
| **Watch / Warning** | `accent-amber` | `#F59E0B` | Provinsi dengan tren kenaikan harga moderat ($5\% - 10\%$ di atas HAP). |
| **Deficit / Anomaly** | `accent-crimson` | `#EF4444` | Provinsi defisit kritis ($>10\%$ di atas HAP) & koridor yang terdeteksi *Asymmetric Price Anomaly*. |
| **Prescriptive Action**| `accent-cyan` | `#06B6D4` | Indikator intervensi aktif, simulasi *What-If*, dan atribusi SHAP positif. |

### 2.2 Tipografi
- **Heading & UI Labels:** `Plus Jakarta Sans` atau `Inter` (SemiBold 600, tracking `-0.02em`).
- **Data, Metrik, Harga & Koordinat:** `JetBrains Mono` (`tabular-nums`, Medium 500).

---

## 3. Tata Letak Ruang Kendali (Viewport Architecture)

```text
+--------------------------------------------------------------------------------------------------+
| [LOGO] NUSA-PANGAN | Komoditas: [Cabai Merah v] | Horison: [H+1][H+7][H+14][H+30] | Mode: [LIVE] |
+---------------------------+------------------------------------------+---------------------------+
| PANEL KIRI (340px)        |                                          | PANEL KANAN (380px)       |
| 1. Indeks Makro Nasional  |          KANVAS PETA UTAMA               | 1. What-If Policy Engine  |
|    - Harga Rata-rata & HET|     (MapLibre GL JS + Deck.gl)           |    - Slider Anggaran SOA  |
|    - WMAPE & CV Disparitas|                                          |    - Simulasi Shock Panen |
|                           |   * Layer 1: Choropleth 38 Provinsi      |    - Simulasi Putus Jalur |
| 2. Peringkat Anomali APT  |     (Status Surplus vs Defisit)          |    [TOMBOL: OPTIMALKAN]   |
|    & Disparitas Provinsi  |   * Layer 2: Deck.gl ArcLayer            |                           |
|    [Tabel Padat 38 Prov]  |     (Aliran Pasokan & Anomali Koridor)   | 2. Rencana Distribusi     |
|                           |   * Layer 3: H3 Hexagon Agro-Zone        |    Preskriptif (LP Output)|
| 3. Detail Wilayah Terpilih|     (NDVI & Curah Hujan Sentra)          |    - Rute Asal -> Tujuan  |
|    - Grafik Fan Chart     |                                          |    - Tonase & Penghematan |
|      (Aktual + P10/50/90) |   +----------------------------------+   |                           |
|                           |   | Legenda Spasial & Filter Layer   |   | 3. SHAP Explainability    |
|                           |   +----------------------------------+   |    (Horizontal Bar Chart) |
+---------------------------+------------------------------------------+---------------------------+
```

---

## 4. Spesifikasi Komponen Visual Utama

### 4.1 Kanvas Geospasial Multi-Layer (MapLibre + Deck.gl)
1. **Layer Poligon Provinsi (`GeoJsonLayer`):** Mewarnai 38 provinsi berdasarkan selisih prediksi harga $\hat{P}_{i, t+h}$ terhadap Harga Acuan Pemerintah (HAP) atau skor anomali.
2. **Layer Busur Jaringan Logistik (`ArcLayer` / `AnimatedArcLayer`):**
   - **Mode Diagnostik:** Menampilkan koridor dengan **Skor Anomali Asimetri Harga ($\text{APT}_{ij} > 2.5$)** dalam warna merah menyala (`#EF4444`) untuk memperlihatkan jalur distribusi yang mengalami *bottleneck* atau permainan margin.
   - **Mode Preskriptif:** Menampilkan rute pengiriman komoditas hasil optimasi *Linear Programming* ($q_{ij}^* > 0$) dalam busur hijau-sian (`#10B981` $\to$ `#06B6D4`) di mana ketebalan busur sebanding dengan volume tonase yang dikirim.
3. **Tooltip Mikro saat Hover:** Menampilkan kartu ringkas berisi: Nama Provinsi/Koridor, Harga Produsen vs. Konsumen, Prediksi $H+7$, Status Neraca Pangan (Ton), dan Indeks NDVI Sentra.

### 4.2 Fan Chart Prediksi Kuantil & SHAP Waterfall (Panel Kiri & Kanan Bawah)
- Ketika juri mengklik salah satu provinsi di peta (misal: **Sumatera Barat** atau **DKI Jakarta**), grafik deret waktu menampilkan:
  - Garis solid putih untuk harga historis 60 hari terakhir.
  - Garis putus-putus sian untuk prediksi median ($\hat{y}_{50}$) hingga 30 hari ke depan.
  - Area berbayang transparan untuk rentang ketidakpastian $\hat{y}_{10}$ hingga $\hat{y}_{90}$.
- Di panel kanan bawah, **SHAP Feature Attribution** menampilkan 5 faktor pendorong utama dalam satuan Rupiah (contoh: `+Rp 2.400/kg akibat Spatial Lag Harga Jawa Timur`, `+Rp 1.150/kg akibat Anomali Curah Hujan Ekstrem`, `-Rp 600/kg akibat Panen Lokal NDVI Tinggi`).

### 4.3 Simulator Kebijakan Preskriptif ("What-If Policy Simulator")
- Terdiri dari 3 kontrol interaktif utama:
  1. **Plafon Anggaran Subsidi Ongkos Angkut (Rp):** Slider dari `Rp 500 Juta` hingga `Rp 25 Miliar`.
  2. **Simulasi Guncangan Pasokan Hulu (%):** Dropdown provinsi sentra + slider $(-50\% \text{ s.d. } +50\%)$.
  3. **Toggle Penutupan Koridor Logistik:** Memungkinkan pengguna mematikan koridor tertentu (simulasi jalan putus/cuaca buruk di laut) dan melihat bagaimana algoritma *Network Flow* secara otomatis mengalihkan rute pasokan dari provinsi alternatif terdekat.