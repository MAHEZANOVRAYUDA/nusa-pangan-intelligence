# ARCHITECTURE: NUSA-PANGAN — Hybrid Medallion & Spatio-Temporal Graph System

## 1. Prinsip Desain Arsitektur (Hardware-Conscious & Free-Tier Native)
Sistem dirancang menggunakan pendekatan **High-Throughput Local-First + Serverless Cloud Serving** agar:
1. **Ringan di Mesin Lokal:** Seluruh proses *Data Engineering*, ekstraksi fitur geospasial, dan pelatihan model untuk 38 Provinsi dapat dijalankan di laptop dengan **RAM 8–16 GB dan GPU 4 GB VRAM (misal RTX 3050)** dalam hitungan menit menggunakan **Polars + DuckDB** (*zero-copy Arrow memory*) tanpa pernah mengalami *Out-of-Memory (OOM)*.
2. **Cepat Saat Demo Live di Depan Juri:** Inferensi model diekspor ke **ONNX Runtime** dan *solver* optimasi preskriptif dijalankan di atas **FastAPI** dengan waktu respons API $< 150\text{ ms}$.

---

## 2. Lapisan Arsitektur Data (Medallion Architecture: Bronze $\to$ Silver $\to$ Gold)

### 2.1 Lapisan 1: Multi-Modal Data Sources & Automated Ingestion
| Sumber Data | Modalitas | Variabel yang Diambil | Strategi Akuisisi & Frekuensi |
| :--- | :--- | :--- | :--- |
| **Panel Harga Bapanas & PIHPS BI** | Tabular Time-Series | Harga harian tingkat Produsen & Konsumen untuk 8 komoditas strategis di 38 Provinsi / 514 Kab/Kota. | *Async HTTP Client* (`httpx`) + *Incremental Harvester* harian. |
| **BMKG Open Data & NASA POWER / CHIRPS** | Spatio-Temporal Raster/Point | Curah hujan harian ($\text{mm}$), suhu ekstrem, kelembapan, dan anomali hari tanpa hujan (*Consecutive Dry Days*). | Ekstraksi titik stasiun & agregasi poligon sentra produksi. |
| **Sentinel-2 L2A & VIIRS Nighttime Lights** | Geospatial Raster (Zonal Stats) | $\text{NDVI}$ (kesehatan tanaman), $\text{NDWI}$ (kandungan air lahan), dan radiasi cahaya malam (proksi daya beli/logistik). | Pra-agregasi berbasis *Google Earth Engine API / Planetary Computer STAC* ke level H3 Hexagon / Kabupaten (hanya mengunduh tabel statistik ringan, bukan file GeoTIFF puluhan GB). |
| **DEMNAS, OSM & Jaringan Tol Laut** | Geospatial Vector & Graph | Kemiringan lereng koridor jalan, jarak tempuh antarkota, rute pelayaran kargo antarpulau, waktu tempuh rata-rata. | Konstruksi *Static & Dynamic Spatial Adjacency Matrix* ($\mathbf{W}_t$). |

### 2.2 Lapisan 2: Storage & Medallion Processing Engine (DuckDB + Parquet + PostGIS)
- **Bronze Layer (`data/bronze/*.parquet`):** Menyimpan respons mentah dari API harga pangan, cuaca, dan satelit dalam format *Apache Parquet* terkompresi ZSTD dengan metadata *timestamp ingestion* dan *hash* validasi skema (Pydantic).
- **Silver Layer (`data/silver/*.parquet`):**
  - Penanganan *missing values* (hari libur pasar/kegagalan sensor) menggunakan **Spatial-Temporal Kriging / Kalender Pasar Interpolasi** (bukan sekadar *mean imputation* yang merusak varians).
  - Penyelarasan resolusi spasial ke kode baku **Kemendagri/BPS (`kode_prov`, `kode_kab`)** dan indeks heksagonal **Uber H3**.
  - Konstruksi graf berarah antardaerah $\mathcal{G}_t = (\mathcal{V}, \mathcal{E}_t)$ berdasarkan matriks arus perdagangan pangan antarprovinsi (Data Susenas/Distribusi Perdagangan BPS + kedekatan rute logistik).
- **Gold Layer (`data/gold/*.parquet` & **Supabase PostgreSQL + PostGIS**):**
  - Menyimpan *Feature Matrix* siap latih (fitur *lag* waktu $t-1, t-3, t-7, t-14$, *rolling volatility*, *spatial lag* harga provinsi tetangga, rasio margin produsen-konsumen, serta indeks vegetasi/cuaca).
  - Menyimpan hasil prediksi, nilai *SHAP attribution* per wilayah, skor anomali koridor, dan solusi optimal *Network Flow* untuk disajikan ke *Frontend*.

---

## 3. Arsitektur Mesin AI & Optimasi Preskriptif (3-Stage Engine)

### Stage 1: Hybrid Spatio-Temporal Forecasting Model
Untuk mendapatkan akurasi tertinggi di kompetisi sekaligus kecepatan tinggi, kita menggunakan arsitektur **Stacked Spatio-Temporal Residual Learning**:
1. **Base Learner (Tabular Spatio-Temporal Gradient Boosting — LightGBM):**
   - Menangkap pola non-linier dari *calendar features* (momen Ramadhan/Idulfitri/Nataru, musim panen), *autoregressive lags*, dan fitur *Spatial Lag* orde ke-$k$:
     $$\tilde{x}_{i,t}^{(k)} = \sum_{j \in \mathcal{N}(i)} \tilde{w}_{ij} x_{j, t-\tau_{ij}}$$
   - Dilatih dengan **Quantile Loss** ($\alpha \in \{0.10, 0.50, 0.90\}$) untuk menghasilkan prediksi interval kepercayaan.
2. **Graph Residual Learner (Lightweight Spatio-Temporal Graph Convolutional/Attention Layer — PyTorch/ONNX):**
   - Memodelkan perambatan *shock* (guncangan harga/cuaca) sepanjang graf perdagangan $\mathcal{E}_t$ untuk mengoreksi residual dari model dasar:
     $$\mathbf{H}^{(l+1)} = \sigma\left( \tilde{\mathbf{D}}^{-\frac{1}{2}} \tilde{\mathbf{A}}_t \tilde{\mathbf{D}}^{-\frac{1}{2}} \mathbf{H}^{(l)} \mathbf{\Theta}^{(l)} \right)$$
   - Gabungan keduanya memberikan keunggulan ganda: ketajaman fitur tabular khas juara Kaggle/Satria Data ditambah kemampuan *Graph Learning* untuk makalah ilmiah GEMASTIK.

### Stage 2: Asymmetric Price Transmission (APT) & Anomaly Engine
- Menghitung **Index of Market Connection (IMC)** dan ketidakseimbangan penyesuaian harga saat harga hulu naik ($\beta^+$) dibandingkan saat harga hulu turun ($\beta^-$) melalui regresi *Error Correction Model (ECM)* bergulir:
  $$\Delta P_{j,t}^{cons} = \alpha_0 + \sum_{k=0}^{K} \beta_k^{+} \Delta P_{i,t-k}^{prod, +} + \sum_{k=0}^{K} \beta_k^{-} \Delta P_{i,t-k}^{prod, -} + \lambda \text{ECT}_{t-1} + \epsilon_t$$
- Menggabungkan rasio asimetri $|\beta^+ / \beta^-|$ dengan *Multivariate Isolation Forest* untuk memberi label merah pada koridor distribusi yang terindikasi mengalami penahanan pasokan atau kemacetan logistik parah.

### Stage 3: Prescriptive Operations Research Engine (PuLP / SciPy HiGHS Solver)
- Menggunakan solver **HiGHS** (melalui `scipy.optimize.linprog` atau `PuLP`) yang mampu menyelesaikan masalah *Minimum-Cost Network Flow* untuk $38 \times 38$ provinsi ($1.444$ variabel rute potensial) hanya dalam waktu **$< 15\text{ milidetik}$** tanpa membutuhkan GPU.
- Menerima input langsung dari *What-If Slider* di UI (misal: anggaran subsidi Rp $5\text{ Miliar}$, gangguan jalan lintas di provinsi tertentu, atau target penurunan harga $8\%$) dan langsung mengembalikan rute distribusi optimal ke peta *Deck.gl*.

---

## 4. Strategi Validasi Tanpa Kebocoran Data (Strict Anti-Data-Leakage Protocol)
Salah satu alasan utama tim didiskualifikasi atau mendapat nilai rendah dari juri statistik di Satria Data adalah *data leakage* pada data deret waktu. Sistem ini menerapkan:
1. **Expanding Window Time-Series Split dengan Purge Gap:**
   - Antara data *train* dan *validation* disisipkan *gap* sebesar horison prediksi $h$ hari agar tidak ada *target leakage* dari *rolling window*.
2. **Spatial Block Evaluation:**
   - Menguji kemampuan generalisasi model pada koridor pulau yang berbeda (Sumatera, Jawa-Bali, Kalimantan, Sulawesi, Nusa Tenggara-Maluku-Papua).