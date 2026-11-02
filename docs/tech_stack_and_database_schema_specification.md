# TECH STACK & DATABASE SCHEMA: NUSA-PANGAN

## 1. Spesifikasi Tech Stack (Zero-Bloat, High-Performance, Free-Tier Ready)

| Lapisan Sistem | Teknologi Terpilih | Alasan Pemilihan Teknis (First Principles Justification) |
| :--- | :--- | :--- |
| **Data Processing & OLAP** | **Polars** + **DuckDB** + **PyArrow** | Memproses puluhan juta baris data deret waktu spasio-temporal 10–25x lebih cepat dari Pandas dengan penggunaan RAM $< 2\text{ GB}$ melalui eksekusi *multi-threaded vectorized query*. |
| **Geospatial Engine** | **GeoPandas**, **H3-Py (Uber H3)**, **Shapely** | Mengonversi poligon wilayah dan raster menjadi indeks heksagonal hierarkis H3 sehingga operasi *spatial join* berubah menjadi operasi *hash lookup* $O(1)$ yang sangat cepat. |
| **Machine Learning & Graph AI** | **LightGBM**, **PyTorch** (ST-GCN), **Scikit-Learn**, **ONNX Runtime** | Kombinasi model berbasis pohon keputusan untuk fitur tabular spasio-temporal dan jaringan saraf graf untuk propagasi spasial, diekspor ke ONNX agar inferensi berjalan dalam hitungan milidetik di CPU. |
| **Prescriptive Optimization** | **SciPy (`linprog` HiGHS)** / **PuLP** | Solver pemrograman linier berkinerja tinggi berbasis C++ yang sanggup menyelesaikan optimasi jaringan distribusi 38 provinsi secara *real-time*. |
| **Explainable AI (XAI)** | **SHAP (`TreeExplainer`)** | Menghitung kontribusi eksak setiap variabel (cuaca, jarak logistik, harga hulu) terhadap prediksi lonjakan harga di tiap provinsi. |
| **Backend API** | **FastAPI** + **Pydantic v2** + **Uvicorn** | *Asynchronous Python web framework* dengan validasi tipe data ketat dan dokumentasi OpenAPI/Swagger otomatis. |
| **Database Cloud & Spatial** | **Supabase (PostgreSQL 15 + PostGIS)** + Local **DuckDB** | Menyediakan penyimpanan relasional geospasial di *cloud* secara gratis, sementara DuckDB menangani *analytical query* berat pada file Parquet. |
| **Frontend & WebGIS** | **Next.js 14 (App Router, TypeScript)** + **Tailwind CSS** + **MapLibre GL JS** + **Deck.gl** | Merender peta interaktif 38 provinsi dan ratusan busur distribusi (*ArcLayer*) pada 60 FPS menggunakan akselerasi WebGL tanpa ketergantungan API berbayar. |

---

## 2. Arsitektur Skema Database (PostgreSQL / PostGIS & DuckDB DDL)

Berikut adalah definisi tabel utama yang dirancang untuk mendukung kueri spasio-temporal, graf jaringan perdagangan, dan pencatatan skenario optimasi:

```sql
-- Aktifkan ekstensi PostGIS untuk operasi geospasial
CREATE EXTENSION IF NOT EXISTS postgis;

-- 1. Tabel Master Wilayah Administrasi & Atribut Spasial (38 Provinsi & 514 Kab/Kota)
CREATE TABLE dim_regions (
    region_id VARCHAR(10) PRIMARY KEY,          -- Kode BPS/Kemendagri (misal: '13' untuk Sumbar, '31' untuk DKI)
    region_name VARCHAR(100) NOT NULL,
    region_level VARCHAR(15) NOT NULL CHECK (region_level IN ('PROVINCE', 'REGENCY')),
    parent_province_id VARCHAR(10),
    island_group VARCHAR(50) NOT NULL,          -- Sumatera, Jawa-Bali, Kalimantan, Sulawesi, Maluku-Papua, Nusra
    h3_center_index VARCHAR(20) NOT NULL,       -- Indeks H3 pusat gravitasi ekonomi/populasi
    population BIGINT NOT NULL,
    agri_land_area_ha NUMERIC(12, 2) DEFAULT 0, -- Luas baku lahan pertanian/hortikultura
    centroid_lat DOUBLE PRECISION NOT NULL,
    centroid_lon DOUBLE PRECISION NOT NULL,
    geom GEOMETRY(MultiPolygon, 4326)           -- Poligon batas wilayah untuk choropleth WebGIS
);

CREATE INDEX idx_dim_regions_geom ON dim_regions USING GIST (geom);

-- 2. Tabel Master Komoditas Pangan Strategis
CREATE TABLE dim_commodities (
    commodity_id VARCHAR(30) PRIMARY KEY,       -- misal: 'beras_medium', 'cabai_merah', 'bawang_merah'
    commodity_name VARCHAR(100) NOT NULL,
    unit VARCHAR(20) NOT NULL DEFAULT 'Rp/Kg',
    het_hap_reference NUMERIC(12, 2),           -- Harga Eceran Tertinggi / Harga Acuan Pemerintah (Rp/Kg)
    perishability_factor NUMERIC(4, 2) NOT NULL,-- Faktor penyusutan selama transportasi (0.00 - 1.00)
    inflation_weight NUMERIC(6, 4) NOT NULL     -- Bobot kontribusi terhadap IHK Pangan
);

-- 3. Tabel Fakta Harian Multi-Modal (Harga, Agroklimat, & Satelit)
CREATE TABLE fact_daily_market_agro (
    obs_date DATE NOT NULL,
    region_id VARCHAR(10) NOT NULL REFERENCES dim_regions(region_id),
    commodity_id VARCHAR(30) NOT NULL REFERENCES dim_commodities(commodity_id),
    price_producer NUMERIC(12, 2),              -- Harga tingkat petani/produsen (Rp/Kg)
    price_consumer NUMERIC(12, 2) NOT NULL,     -- Harga tingkat eceran konsumen (Rp/Kg)
    price_spread_pct NUMERIC(6, 2),             -- ((price_consumer - price_producer) / price_producer) * 100
    rainfall_mm NUMERIC(6, 2) DEFAULT 0.0,      -- Curah hujan harian (BMKG/CHIRPS)
    temp_mean_c NUMERIC(5, 2),                  -- Suhu rata-rata harian
    ndvi_zonal_mean NUMERIC(5, 4),              -- Rata-rata NDVI Sentinel-2 pada zona pertanian wilayah
    ndwi_zonal_mean NUMERIC(5, 4),              -- Indeks kelembapan air lahan pertanian
    viirs_radiance NUMERIC(8, 3),               -- Intensitas cahaya malam (proksi aktivitas logistik/permintaan)
    estimated_stock_balance_ton NUMERIC(12, 2), -- Estimasi surplus (+) atau defisit (-) mingguan dalam Ton
    is_imputed BOOLEAN DEFAULT FALSE,
    PRIMARY KEY (obs_date, region_id, commodity_id)
);

CREATE INDEX idx_fact_market_date_comm ON fact_daily_market_agro (obs_date DESC, commodity_id);

-- 4. Tabel Graf Koridor Logistik Antardaerah (Edges E_t)
CREATE TABLE graph_trade_corridors (
    corridor_id VARCHAR(50) PRIMARY KEY,        -- Format: '{origin_id}_{dest_id}_{transport_mode}'
    origin_region_id VARCHAR(10) NOT NULL REFERENCES dim_regions(region_id),
    dest_region_id VARCHAR(10) NOT NULL REFERENCES dim_regions(region_id),
    transport_mode VARCHAR(20) NOT NULL CHECK (transport_mode IN ('ROAD_HIGHWAY', 'SEA_FERRY', 'TOL_LAUT', 'MULTIMODAL')),
    distance_km NUMERIC(8, 2) NOT NULL,
    mean_transit_hours NUMERIC(6, 2) NOT NULL,
    slope_roughness_index NUMERIC(5, 3),        -- Indeks kecuraman topografi dari DEMNAS (0.0 - 1.0)
    base_cost_rp_per_ton_km NUMERIC(10, 2) NOT NULL,
    max_capacity_ton_per_day NUMERIC(10, 2) NOT NULL,
    historical_flow_weight NUMERIC(6, 4) NOT NULL -- Bobot ketetanggaan spasial W_ij (0.0 - 1.0)
);

-- 5. Tabel Output Prediksi, Skor Anomali APT, & Atribusi SHAP
CREATE TABLE ml_predictions_and_anomalies (
    forecast_run_date DATE NOT NULL,
    target_date DATE NOT NULL,
    horizon_days INT NOT NULL,
    region_id VARCHAR(10) NOT NULL REFERENCES dim_regions(region_id),
    commodity_id VARCHAR(30) NOT NULL REFERENCES dim_commodities(commodity_id),
    pred_price_p10 NUMERIC(12, 2) NOT NULL,     -- Batas bawah interval kepercayaan (10th percentile)
    pred_price_p50 NUMERIC(12, 2) NOT NULL,     -- Prediksi median utama (50th percentile)
    pred_price_p90 NUMERIC(12, 2) NOT NULL,     -- Batas atas risiko lonjakan (90th percentile)
    apt_anomaly_zscore NUMERIC(6, 3),           -- Skor Z Asimetri Transmisi Harga
    risk_status VARCHAR(20) NOT NULL CHECK (risk_status IN ('SURPLUS_STABLE', 'NORMAL', 'WATCH', 'CRITICAL_DEFICIT', 'ASYMMETRIC_ANOMALY')),
    shap_top_drivers JSONB NOT NULL,            -- Contoh: [{"feature": "spatial_lag_price", "impact": +1250.5}, ...]
    PRIMARY KEY (forecast_run_date, target_date, region_id, commodity_id)
);

-- 6. Tabel Rekomendasi Preskriptif Operasi Pasar (Network Flow Output)
CREATE TABLE prescriptive_dispatch_plans (
    plan_id UUID PRIMARY KEY,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    commodity_id VARCHAR(30) NOT NULL REFERENCES dim_commodities(commodity_id),
    origin_region_id VARCHAR(10) NOT NULL REFERENCES dim_regions(region_id),
    dest_region_id VARCHAR(10) NOT NULL REFERENCES dim_regions(region_id),
    recommended_tonnage NUMERIC(10, 2) NOT NULL,
    unit_logistics_cost_rp NUMERIC(12, 2) NOT NULL,
    subsidy_allocated_rp NUMERIC(14, 2) NOT NULL,
    expected_price_drop_pct NUMERIC(5, 2) NOT NULL
);
```

---

## 3. Spesifikasi Kontrak REST API (FastAPI Endpoints)

1. `GET /api/v1/metadata/commodities-and-regions`
   - Mengembalikan daftar 8 komoditas strategis, Harga Acuan Pemerintah (HAP/HET), dan koordinat/poligon ringkas 38 provinsi.
2. `GET /api/v1/analytics/spatio-temporal-state`
   - **Query Params:** `commodity_id`, `target_date`, `horizon_days` ($1, 3, 7, 14, 30$).
   - **Response:** Status harga aktual vs. prediksi $\hat{y}_{10}, \hat{y}_{50}, \hat{y}_{90}$ di 38 provinsi, skor anomali koridor $\text{APT}_{ij}$, dan ringkasan metrik akurasi nasional ($\text{WMAPE}$, $\text{CV}$).
3. `GET /api/v1/explainability/region/{region_id}`
   - **Query Params:** `commodity_id`, `horizon_days`.
   - **Response:** Rincian nilai *SHAP Attribution* lokal untuk wilayah tersebut, riwayat deret waktu $90$ hari terakhir, dan perbandingan harga produsen vs. konsumen.
4. `POST /api/v1/prescriptive/solve-market-operation`
   - **Request Body:**
     ```json
     {
       "commodity_id": "cabai_merah",
       "horizon_days": 7,
       "max_subsidy_budget_rp": 5000000000,
       "subsidy_rate_pct": 30.0,
       "disrupted_corridor_ids": ["13_14_ROAD_HIGHWAY"],
       "supply_shock_by_region": {"35": -0.15}
     }
     ```
   - **Response:** Matriks rute pengiriman optimal ($q_{ij}^*$), total tonase yang dimobilisasi, total anggaran subsidi yang terpakai, estimasi penghematan biaya logistik dibandingkan metode alokasi konvensional, serta proyeksi penurunan disparitas harga nasional.