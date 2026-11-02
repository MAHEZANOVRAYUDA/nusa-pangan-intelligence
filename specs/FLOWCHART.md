# FLOWCHART: NUSA-PANGAN — Alur Sistem, Data Pipeline, dan Inferensi Preskriptif

Seluruh diagram di bawah ini menggunakan standar **Mermaid.js** dan merepresentasikan alur kerja nyata dari hulu ke hilir.

## 1. End-to-End System & Medallion Pipeline Architecture

```mermaid
flowchart TD
    subgraph INGEST["1. Multi-Modal Ingestion Layer (Automated Harvester)"]
        A1["Panel Harga Pangan Bapanas & PIHPS BI\n(Harga Produsen & Konsumen 38 Provinsi)"]
        A2["BMKG & NASA POWER API\n(Curah Hujan, Suhu, Hari Tanpa Hujan)"]
        A3["Sentinel-2 & VIIRS STAC Zonal Stats\n(NDVI Fase Tanam, NDWI, Nightlights)"]
        A4["Geospatial Network & DEMNAS\n(Jarak Rute, Tol Laut, Kemiringan Lereng)"]
    end

    subgraph MEDALLION["2. High-Speed Medallion Engine (Polars + DuckDB)"]
        B1[("BRONZE LAYER\nRaw Parquet + Schema Hash Validation")]
        B2["Data Hygiene & Alignment\n- Spatio-Temporal Kriging Imputation\n- BPS/Kemendagri Geo-ID Mapping\n- H3 Hexagonal Aggregation"]
        B3[("SILVER LAYER\nCleaned Multi-Modal Time-Series & Graph Edges")]
        B4["Spatio-Temporal Feature Engineering\n- Autoregressive Lags (t-1..t-30)\n- Spatial Lag Matrix (W * X)\n- Producer-Consumer Margin & ECM Asymmetry"]
        B5[("GOLD LAYER\nDuckDB Analytical Store + Supabase PostGIS")]
    end

    subgraph AI_CORE["3. Hybrid AI & Prescriptive Optimization Core"]
        C1["Stage 1: Hybrid Spatio-Temporal Forecast\n(LightGBM Quantile + ST-GCN Residual)"]
        C2["Stage 2: Asymmetric Price Transmission (APT)\n(Error Correction Model + Isolation Forest)"]
        C3["Stage 3: Prescriptive Network Flow Solver\n(HiGHS Linear Programming Minimum-Cost Flow)"]
        C4["Explainable AI Engine\n(TreeSHAP + Spatial Attribution)"]
    end

    subgraph SERVING["4. FastAPI & High-Contrast WebGIS Command Center"]
        D1["FastAPI Backend + ONNX Runtime\n(< 150ms Low-Latency REST API)"]
        D2["MapLibre GL JS + Deck.gl\n(3D Arc Flow Koridor & Choropleth Risiko 38 Provinsi)"]
        D3["Interactive What-If Policy Simulator\n(Slider Anggaran Subsidi, Kuota & Gangguan Jalur)"]
        D4["Executive Policy Brief Generator\n(Rekomendasi Operasi Pasar & Estimasi Penghematan Rp)"]
    end

    A1 & A2 & A3 & A4 --> B1
    B1 --> B2 --> B3 --> B4 --> B5
    B5 --> C1 & C2
    C1 --> C3
    C2 --> C3
    C1 & C2 --> C4
    C3 & C4 --> D1
    D1 --> D2 & D3 & D4
    D3 -- "Parameter Intervensi Baru (Real-Time Re-Solve)" --> C3
```

---

## 2. Alur Inferensi & Optimasi Preskriptif ("What-If Policy Loop")

Diagram urutan (*sequence diagram*) berikut menjelaskan bagaimana interaksi pengguna pada *Command Center* memicu perhitungan ulang model dan optimasi jaringan logistik secara instan:

```mermaid
sequenceDiagram
    autonumber
    actor User as Analis Kebijakan / Dewan Juri
    participant UI as Next.js WebGIS Command Center
    participant API as FastAPI + ONNX + DuckDB
    participant AI as Spatio-Temporal Forecast & SHAP
    participant LP as HiGHS Linear Programming Solver

    User->>UI: Pilih Komoditas (misal: Cabai Merah) & Horison (H+7)
    UI->>API: GET /api/v1/national-overview?commodity=cabai_merah&horizon=7
    API->>AI: Ambil Prediksi Kuantil (P10, P50, P90) & Skor Anomali APT
    AI-->>API: Matriks Status 38 Provinsi (Surplus vs Defisit) + SHAP Values
    API-->>UI: Render Peta Risiko 38 Provinsi & Busur Anomali Koridor (Deck.gl ArcLayer)

    Note over User,LP: Simulasi Intervensi Preskriptif (What-If Scenario)
    User->>UI: Atur Slider: Anggaran Subsidi = Rp 3,5 Miliar, Tutup Jalur Lintas X (Banjir)
    UI->>API: POST /api/v1/optimize-allocation (Payload: Budget, BlockedEdges, TargetCap)
    API->>LP: Bangun Matriks Biaya C_ij, Kapasitas Surplus S_i, Kebutuhan Defisit D_j
    LP->>LP: Selesaikan Minimum-Cost Network Flow (< 20ms)
    LP-->>API: Matriks Alokasi Optimal q_ij (Tonase Rute Asal -> Tujuan) & Efisiensi Biaya
    API-->>UI: Update Peta Aliran Distribusi Optimal + Kartu Dampak Ekonomi (Rp Dihemat)
```

---

## 3. Alur Validasi Model & Deteksi Concept Drift (Continuity Pipeline)

```mermaid
flowchart LR
    T1["Data Historis Bergulir\n(Expanding Window)"] --> T2["Purge Gap (h hari)\nCegah Data Leakage"]
    T2 --> T3["Validation Fold\n(38 Provinsi x Horison h)"]
    T3 --> T4{"Evaluasi Metrik:\nWMAPE < 4.5% & Pinball Loss"}
    T4 -- "Memenuhi Standar" --> T5["Ekspor Bobot ke ONNX\n& Simpan SHAP Baseline"]
    T4 -- "Terdeteksi Drift (WMAPE Naik)" --> T6["Trigger Automated Retraining\n& Update Spatial Weight Matrix W_t"]
    T6 --> T3
```