# PRD: NUSA-PANGAN — Spatio-Temporal Graph Intelligence & Prescriptive Market Operations Engine (38 Provinsi)

## 1. Identitas Proyek & Target Kompetisi
- **Nama Sistem:** NUSA-PANGAN (*Network for Unified Spatio-Temporal Agricultural Price Anomaly & National Geologistics Analytics*)
- **Target Kompetisi:**
  1. **GEMASTIK — Divisi Penambangan Data (Data Mining):** Fokus pada kebaruan metodologi (*Spatio-Temporal Graph Neural Network* + *Hybrid Gradient Boosting*), penemuan pengetahuan (*Asymmetric Price Transmission Detection*), dan sistem pendukung keputusan preskriptif (*Minimum-Cost Network Flow*).
  2. **Satria Data — Big Data Challenge (BDC):** Fokus pada ketangguhan *Automated Multi-Modal Data Pipeline*, validasi *Spatial-Temporal Cross-Validation* tanpa kebocoran data (*data leakage*), *Explainable AI* (SHAP), dan ketajaman rekomendasi kebijakan ekonomi makro.
- **Cakupan Spasial:** 38 Provinsi dan 514 Kabupaten/Kota di seluruh Indonesia (Jaringan Koridor Darat dan Tol Laut Antarpulau).
- **Komoditas Fokus Utama (Penyumbang Volatilitas Inflasi Pangan/Volatile Food):** Beras Medium/Premium, Cabai Merah, Cabai Rawit, Bawang Merah, Bawang Putih, Telur Ayam Ras, Daging Ayam Ras, dan Minyak Goreng.

---

## 2. Latar Belakang & First Principles Problem Statement

### 2.1 Akar Masalah Struktural (First Principles)
Inflasi komponen harga bergejolak (*volatile food*) di Indonesia bukan semata-mata masalah kurangnya produksi agregat nasional, melainkan masalah **Asimetri Transmisi Harga Spasial (*Spatial Asymmetric Price Transmission*)** dan **Friksi Jaringan Logistik Antardaerah**.
1. **Fenomena Disparitas Ekstrem:** Saat sentra produksi di Jawa Timur, Sumatera Barat, atau Sulawesi Selatan mengalami panen raya hingga harga di tingkat petani (*Farm Gate Price*) jatuh di bawah Harga Pokok Penjualan (HPP), harga eceran konsumen di provinsi defisit (seperti Kepulauan Riau, Kalimantan Barat, Maluku, atau Papua) tetap tinggi atau bahkan melonjak.
2. **Kelemahan Pendekatan Konvensional:** Mayoritas riset yang ada hanya memprediksi harga di satu titik wilayah secara terisolasi menggunakan ARIMA atau LSTM univariat. Pendekatan tersebut buta terhadap **topologi jaringan perdagangan** (bagaimana guncangan pasokan akibat banjir/El Niño di Kabupaten Brebes merambat melalui koridor jalan tol dan pelabuhan menuju harga pasar di DKI Jakarta dan Kalimantan dalam jeda waktu $\tau$ hari).
3. **Ketiadaan Mesin Intervensi Preskriptif:** Pemerintah daerah (TPID), Badan Pangan Nasional (Bapanas), dan Bulog membutuhkan jawaban matematis atas pertanyaan operasional setiap minggu: *"Dari sentra surplus mana pasokan sebesar $X$ ton harus dikirim ke wilayah defisit mana, melalui koridor mana, agar disparitas harga turun di bawah ambang batas dengan biaya Subsidi Ongkos Angkut (SOA) paling minimum?"*

### 2.2 Penerapan Prinsip Pareto (80/20) pada Solusi
- **20% Inti Rekayasa yang Menghasilkan 80% Nilai Kemenangan:**
  1. **Fusi Data Multi-Modal Otomatis:** Menggabungkan deret waktu harga harian (produsen vs. konsumen), indikator agroklimat satelit (Sentinel-2 NDVI/NDWI & curah hujan BMKG pada poligon lahan pertanian), indeks aktivitas ekonomi malam hari (VIIRS Nighttime Lights), serta matriks impedansi logistik (topografi DEMNAS + rute darat/laut).
  2. **Deteksi Anomali Transmisi Harga (*Middleman/Bottleneck Anomaly Score*):** Mengidentifikasi koridor perdagangan yang menahan penurunan harga atau menggerek margin secara tidak wajar di luar kenaikan biaya bahan bakar/cuaca.
  3. **Optimasi Riset Operasi (*Prescriptive Linear Programming*):** Mengubah output prediksi menjadi alokasi kuota distribusi tonase komoditas dan estimasi penghematan anggaran negara dalam Rupiah.

---

## 3. Rumusan Masalah Matematis

Sistem memodelkan tata niaga pangan 38 provinsi sebagai **Graf Berarah Spasio-Temporal Dinamis**:
$$\mathcal{G}_t = (\mathcal{V}, \mathcal{E}_t, \mathbf{X}_t, \mathbf{W}_t)$$

Di mana:
- $\mathcal{V} = \{v_1, v_2, \dots, v_N\}$ adalah himpunan simpul wilayah ($N = 38$ Provinsi untuk tampilan makro atau $N = 514$ Kabupaten/Kota untuk resolusi mikro).
- $\mathcal{E}_t \subseteq \mathcal{V} \times \mathcal{V}$ adalah himpunan sisi berarah yang merepresentasikan jalur distribusi logistik aktif (darat dan laut) dari wilayah pemasok $i$ ke wilayah konsumen $j$ pada waktu $t$.
- $\mathbf{X}_t \in \mathbb{R}^{N \times F}$ adalah matriks fitur simpul pada hari ke-$t$ dengan dimensi fitur $F$ (harga produsen $P_{i,t}^{prod}$, harga konsumen $P_{i,t}^{cons}$, anomali curah hujan, rata-rata indeks vegetasi $\text{NDVI}_{i,t}$ pada zona baku sawah/hortikultura, dan estimasi neraca pasokan-permintaan).
- $\mathbf{W}_t \in \mathbb{R}^{N \times N \times D}$ adalah tensor atribut sisi (jarak rute efektif, waktu tempuh, biaya logistik per ton-km $c_{ij,t}$, dan indeks risiko hambatan topografi/cuaca pada koridor $i \to j$).

### 3.1 Tujuan 1: Prediksi Harga Multi-Horison ($\hat{P}_{i, t+h}^{cons}$)
Meminimalkan fungsi kerugian kuantitatif dan probabilistik untuk horison prediksi $h \in \{1, 3, 7, 14, 30\}$ hari ke depan:
$$\hat{\mathbf{P}}_{t+1:t+H}^{cons} = f_{\theta}\left(\mathbf{X}_{t-L:t}, \mathcal{A}_{t-L:t}, \mathbf{W}_{t-L:t}\right)$$
di mana $\mathcal{A}_t$ adalah matriks ketetanggaan berbobot (*spatial adjacency matrix*) dan $L$ adalah jendela waktu historis (*lookback window*).

### 3.2 Tujuan 2: Skor Anomali Asimetri Transmisi Harga ($\text{APT}_{ij,t}$)
Untuk setiap pasangan daerah produsen $i$ dan konsumen $j$, margin harga aktual pada jeda waktu transmisi logistik $\tau_{ij}$ didefinisikan sebagai:
$$\Delta M_{ij,t} = P_{j,t}^{cons} - P_{i, t-\tau_{ij}}^{prod} - C_{ij,t}^{log}$$
di mana $C_{ij,t}^{log}$ adalah biaya angkut wajar berbasis jarak, kemiringan topografi, dan tarif moda. Skor anomali dihitung menggunakan residual terstandarisasi dan *Isolation Forest* pada ruang fitur margin:
$$Z_{ij,t}^{APT} = \frac{\Delta M_{ij,t} - \hat{\mu}_{\Delta M, ij}}{\hat{\sigma}_{\Delta M, ij}}$$
Jika $Z_{ij,t}^{APT} > \gamma$ (misal $\gamma = 2.5$) sementara pasokan di hulu normal ($\text{NDVI}_{i,t} \ge \mu_{\text{NDVI}}$), sistem menandai koridor $i \to j$ sebagai **Anomali Distorsi Pasar / Bottleneck Distribusi**.

### 3.3 Tujuan 3: Optimasi Preskriptif Alokasi Operasi Pasar (Minimum-Cost Network Flow)
Ketika terdeteksi himpunan wilayah defisit/rawan inflasi $\mathcal{V}_{def}$ dan wilayah surplus $\mathcal{V}_{sur}$ pada horison $t+7$, sistem menyelesaikan masalah Pemrograman Linier (*Linear Programming*):
$$\min_{\{q_{ij} \ge 0\}} \sum_{(i,j) \in \mathcal{E}} \left( P_{i,t}^{prod} + c_{ij,t}^{log} - s_{ij} \right) q_{ij}$$
Dengan kendala (*constraints*):
1. **Kapasitas Surplus Hulu:**
   $$\sum_{j: (i,j) \in \mathcal{E}} q_{ij} \le S_i^{avail}, \quad \forall i \in \mathcal{V}_{sur}$$
2. **Pemenuhan Target Stabilisasi Hilir:**
   $$\sum_{i: (i,j) \in \mathcal{E}} q_{ij} \ge D_j^{req}, \quad \forall j \in \mathcal{V}_{def}$$
3. **Kapasitas Koridor Logistik & Anggaran Subsidi Maksimum ($B_{max}$):**
   $$0 \le q_{ij} \le U_{ij}^{cap}, \quad \sum_{(i,j) \in \mathcal{E}} s_{ij} q_{ij} \le B_{max}$$
di mana $q_{ij}$ adalah tonase komoditas yang direkomendasikan dikirim dari provinsi $i$ ke $j$, dan $s_{ij}$ adalah besaran intervensi Subsidi Ongkos Angkut (Rp/ton).

---

## 4. Spesifikasi Fungsional Sistem (Functional Requirements)

| Kode | Modul Fungsional | Deskripsi Kapabilitas Utama |
| :--- | :--- | :--- |
| **FR-01** | **Multi-Modal Data Ingestion & Medallion ETL** | Mengambil dan menyelaraskan data harga harian 38 provinsi (Panel Harga Pangan/PIHPS), data meteorologi BMKG, indeks spektral vegetasi/kekeringan (Sentinel-2 NDVI/NDWI), dan jaringan koridor logistik ke dalam arsitektur Bronze $\to$ Silver $\to$ Gold menggunakan DuckDB & Polars. |
| **FR-02** | **Spatio-Temporal Feature Store & H3 Indexing** | Mengagregasi data raster satelit dan kemiringan lereng DEMNAS ke dalam *grid* heksagonal H3 (Resolusi 6 & 7) pada zona lahan pertanian dan koridor jalan utama untuk menghasilkan fitur *Spatial Lag* ($\mathbf{W}\mathbf{x}$). |
| **FR-03** | **Hybrid Spatio-Temporal Forecasting Engine** | Menjalankan ensambel model *LightGBM Quantile Regression* (dengan fitur *spatial-temporal lag*) dan *Spatio-Temporal Graph Attention/Convolutional Network* untuk menghasilkan prediksi titik ($\hat{y}_{50}$) beserta pita ketidakpastian ($\hat{y}_{10}, \hat{y}_{90}$). |
| **FR-04** | **Asymmetric Price Transmission (APT) Detector** | Menghitung elastisitas transmisi harga hulu-hilir dan mendeteksi koridor antardaerah yang mengalami anomali lonjakan margin (*price gouging* atau hambatan jalan/pelabuhan). |
| **FR-05** | **Prescriptive Operations Research Solver** | Menyelesaikan *Minimum-Cost Network Flow* secara *real-time* (< 500 ms) menggunakan *solver* LP untuk merekomendasikan matriks pengiriman komoditas antardaerah yang paling efisien. |
| **FR-06** | **What-If Policy Simulator & SHAP XAI** | Memungkinkan pengguna menggeser parameter anggaran subsidi, penutupan jalur akibat bencana, atau guncangan gagal panen ($-20\%$ produksi di provinsi tertentu) dan melihat simulasi dampak inflasi serta atribusi fitur SHAP secara langsung. |

---

## 5. Metrik Evaluasi Kemenangan (Teknis & Dampak Ekonomi)

### 5.1 Metrik Sains Data & Machine Learning (Standar Babak Penyisihan & Final)
1. **Weighted Mean Absolute Percentage Error (WMAPE):** Diberi bobot berdasarkan populasi/konsumsi daerah agar akurasi di pusat konsumsi besar tercatat proporsional:
   $$\text{WMAPE} = \frac{\sum_{i=1}^{N} \sum_{t=1}^{T} w_i \left| P_{i,t} - \hat{P}_{i,t} \right|}{\sum_{i=1}^{N} \sum_{t=1}^{T} w_i \left| P_{i,t} \right|} \times 100\% \quad (\text{Target: } < 4.5\%)$$
2. **Pinball Loss (Quantile Loss)** untuk evaluasi akurasi interval kepercayaan prediksi ($\alpha \in \{0.1, 0.5, 0.9\}$).
3. **Precision@K & Macro F1-Score** pada deteksi anomali lonjakan harga dan distorsi distribusi ($\text{Target F1} > 0.88$).

### 5.2 Metrik Bisnis & Kebijakan Publik (Standar Presentasi Dewan Juri)
1. **Cost Efficiency Ratio (CER):** Persentase penghematan biaya logistik Operasi Pasar/Gerakan Pangan Murah dibandingkan alokasi rata-rata historis tanpa optimasi graf ($\text{Target Efisiensi: } 25\% - 38\%$).
2. **Coefficient of Variation (CV) Reduction:** Penurunan indeks disparitas harga antar-38 provinsi pasca-simulasi intervensi.
3. **Early Warning Lead Time:** Kemampuan mendeteksi potensi lonjakan harga $>10\%$ minimal $7$ hingga $14$ hari sebelum kejadian.