# Graph Report - nusa-pangan-intelligence  (2026-11-02)

## Corpus Check
- 51 files · ~33,681 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 477 nodes · 785 edges · 30 communities (22 shown, 2 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 21 edges (avg confidence: 0.95)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2ceb60b9`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- indonesian_formatter.py
- NUSA-PANGAN Platform
- indonesia_38_provinces.py
- Task List
- PRD: NUSA-PANGAN — Spatio-Temporal Graph Intelligence & Prescriptive Market Operations Engine (38 Provinsi)
- 3. Urutan Prompt Siap Salin untuk Diberikan ke Antigravity
- ARCHITECTURE: NUSA-PANGAN — Hybrid Medallion & Spatio-Temporal Graph System
- UI/UX DESIGN SPECIFICATION: NUSA-PANGAN COMMAND CENTER
- Task Checklist: NUSA-PANGAN Project
- FLOWCHART: NUSA-PANGAN — Alur Sistem, Data Pipeline, dan Inferensi Preskriptif
- TECH STACK & DATABASE SCHEMA: NUSA-PANGAN
- FLOWCHART: NUSA-PANGAN — Alur Sistem, Data Pipeline, dan Inferensi Preskriptif
- test_medallion_pipeline.py
- HybridSpatioTemporalForecaster
- router.py
- test_apt_and_shap.py
- api.ts
- test_api.py
- package.json
- NUSA-PANGAN Intelligence
- compilerOptions
- dependencies
- run_system.sh
- next-env.d.ts

## God Nodes (most connected - your core abstractions)
1. `HybridSpatioTemporalForecaster` - 19 edges
2. `compilerOptions` - 15 edges
3. `formatRupiah()` - 13 edges
4. `Task List` - 12 edges
5. `NUSA-PANGAN Intelligence` - 11 edges
6. `get_region_explainability()` - 10 edges
7. `ProvinceState` - 10 edges
8. `get_forecaster()` - 9 edges
9. `get_spatio_temporal_state()` - 9 edges
10. `MarketOperationScenario` - 9 edges

## Surprising Connections (you probably didn't know these)
- `TreeSHAP Indonesian XAI Engine` --translates_labels_with--> `Indonesian Policy Formatter Utility`  [EXTRACTED]
  specs/TECH_STACK_AND_DATABASE.md → backend/utils/indonesian_formatter.py
- `WebGIS Tactical Command Center` --formats_numbers_with--> `Indonesian Policy Formatter Utility`  [EXTRACTED]
  specs/UI_UX_DESIGN_SPEC.md → backend/utils/indonesian_formatter.py
- `solve_market_operation()` --uses--> `MarketOperationScenario`  [INFERRED]
  backend/api/router.py → backend/ml_engine/prescriptive_lp_solver.py
- `IndonesianShapExplainer` --uses--> `HybridSpatioTemporalForecaster`  [INFERRED]
  backend/ml_engine/shap_indonesia_explainer.py → backend/ml_engine/spatio_temporal_forecaster.py
- `trained_forecaster()` --uses--> `HybridSpatioTemporalForecaster`  [INFERRED]
  backend/tests/test_apt_and_shap.py → backend/ml_engine/spatio_temporal_forecaster.py

## Import Cycles
- None detected.

## Communities (30 total, 2 thin omitted)

### Community 0 - "indonesian_formatter.py"
Cohesion: 0.08
Nodes (38): DispatchRouteResult, MarketOperationScenario, OptimizationResult, PrescriptiveLPSolver, Any, DataFrame, NUSA-PANGAN Prescriptive Operations Research Engine: Minimum-Cost Network Flow…, Menyelesaikan masalah alokasi distribusi pangan optimal berdasarkan skenario… (+30 more)

### Community 1 - "NUSA-PANGAN Platform"
Cohesion: 0.18
Nodes (17): Anti-Data-Leakage Expanding Window, APT Anomaly Detector (ECM + Isolation Forest), 8 Komoditas Pangan Strategis, TreeSHAP Indonesian XAI Engine, FastAPI REST Service, GEMASTIK Penambangan Data, Graf Koridor Logistik Perdagangan, Hybrid Spatio-Temporal Forecaster (+9 more)

### Community 2 - "indonesia_38_provinces.py"
Cohesion: 0.19
Nodes (13): _create_corridor(), get_commodity_by_id(), get_connected_corridors(), get_province_by_id(), get_provinces_by_typology(), Any, NUSA-PANGAN Master Data: 38 Provinsi Indonesia, 8 Komoditas Pangan Strategis,…, Ambil data master satu provinsi berdasarkan kode BPS/Kemendagri. (+5 more)

### Community 3 - "Task List"
Cohesion: 0.12
Nodes (16): Architecture Decisions & Constraints, Checkpoint: AI & Optimization Core, Checkpoint: Backend Service, Checkpoint: Data Engine, Checkpoint: Foundation, Checkpoint: Interactive Command Center, Implementation Plan: NUSA-PANGAN (Spatio-Temporal Graph Intelligence & Prescriptive Market Operations Engine), Overview (+8 more)

### Community 4 - "PRD: NUSA-PANGAN — Spatio-Temporal Graph Intelligence & Prescriptive Market Operations Engine (38 Provinsi)"
Cohesion: 0.14
Nodes (13): 1. Identitas Proyek & Target Kompetisi, 2.1 Akar Masalah Struktural (First Principles), 2.2 Penerapan Prinsip Pareto (80/20) pada Solusi, 2. Latar Belakang & First Principles Problem Statement, 3.1 Tujuan 1: Prediksi Harga Multi-Horison ($\hat{P}_{i, t+h}^{cons}$), 3.2 Tujuan 2: Skor Anomali Asimetri Transmisi Harga ($\text{APT}_{ij,t}$), 3.3 Tujuan 3: Optimasi Preskriptif Alokasi Operasi Pasar (Minimum-Cost Network Flow), 3. Rumusan Masalah Matematis (+5 more)

### Community 5 - "3. Urutan Prompt Siap Salin untuk Diberikan ke Antigravity"
Cohesion: 0.18
Nodes (10): 1. Persiapan Struktur Direktori di Workspace Anda, 2. Isi File `.antigravityrules` (Salin ke Konfigurasi Sistem Antigravity), 3. Urutan Prompt Siap Salin untuk Diberikan ke Antigravity, PANDUAN EKSEKUSI & KUMPULAN PROMPT SIAP PAKAI (ANTIGRAVITY MASTER PLAYBOOK — EDISI BAHASA INDONESIA), PROMPT 0: Inisialisasi Proyek & Pemahaman Konteks (Berikan Pertama Kali), PROMPT FASE 1: Pembangunan Medallion Data Pipeline, Graf Logistik 38 Provinsi, & DuckDB, PROMPT FASE 2: Mesin AI Spasio-Temporal, Detektor Anomali Disparitas, SHAP Bahasa Indonesia, & Solver Optimasi Operasi Pasar, PROMPT FASE 3: Pembangunan FastAPI Backend Berbahasa Indonesia (+2 more)

### Community 6 - "ARCHITECTURE: NUSA-PANGAN — Hybrid Medallion & Spatio-Temporal Graph System"
Cohesion: 0.18
Nodes (10): 1. Prinsip Desain Arsitektur (Hardware-Conscious & Free-Tier Native), 2.1 Lapisan 1: Multi-Modal Data Sources & Automated Ingestion, 2.2 Lapisan 2: Storage & Medallion Processing Engine (DuckDB + Parquet + PostGIS), 2. Lapisan Arsitektur Data (Medallion Architecture: Bronze $\to$ Silver $\to$ Gold), 3. Arsitektur Mesin AI & Optimasi Preskriptif (3-Stage Engine), 4. Strategi Validasi Tanpa Kebocoran Data (Strict Anti-Data-Leakage Protocol), ARCHITECTURE: NUSA-PANGAN — Hybrid Medallion & Spatio-Temporal Graph System, Stage 1: Hybrid Spatio-Temporal Forecasting Model (+2 more)

### Community 7 - "UI/UX DESIGN SPECIFICATION: NUSA-PANGAN COMMAND CENTER"
Cohesion: 0.18
Nodes (10): 1. Filosofi Desain: High-Contrast Tactical Geospatial Intelligence (Anti-AI-Slop), 2.1 Color Palette (Dark Tactical Theme), 2.2 Tipografi, 2. Sistem Token Warna & Tipografi (Design System), 3. Tata Letak Ruang Kendali (Viewport Architecture), 4.1 Kanvas Geospasial Multi-Layer (MapLibre + Deck.gl), 4.2 Fan Chart Prediksi Kuantil & SHAP Waterfall (Panel Kiri & Kanan Bawah), 4.3 Simulator Kebijakan Preskriptif ("What-If Policy Simulator") (+2 more)

### Community 8 - "Task Checklist: NUSA-PANGAN Project"
Cohesion: 0.25
Nodes (7): Phase 0: Workspace Foundation & Inisialisasi Standar, Phase 1: Medallion Data Engine & Graf Logistik 38 Provinsi, Phase 2: Hybrid Spatio-Temporal AI, APT Anomaly Detector, & Prescriptive LP Solver, Phase 3: High-Performance FastAPI Backend, Phase 4: Tactical WebGIS Command Center (Next.js 14 + MapLibre + Deck.gl), Phase 5: Final Polish, Verification, & Competition Scientific Documentation, Task Checklist: NUSA-PANGAN Project

### Community 9 - "FLOWCHART: NUSA-PANGAN — Alur Sistem, Data Pipeline, dan Inferensi Preskriptif"
Cohesion: 0.40
Nodes (4): 1. End-to-End System & Medallion Pipeline Architecture, 2. Alur Inferensi & Optimasi Preskriptif ("What-If Policy Loop"), 3. Alur Validasi Model & Deteksi Concept Drift (Continuity Pipeline), FLOWCHART: NUSA-PANGAN — Alur Sistem, Data Pipeline, dan Inferensi Preskriptif

### Community 10 - "TECH STACK & DATABASE SCHEMA: NUSA-PANGAN"
Cohesion: 0.40
Nodes (4): 1. Spesifikasi Tech Stack (Zero-Bloat, High-Performance, Free-Tier Ready), 2. Arsitektur Skema Database (PostgreSQL / PostGIS & DuckDB DDL), 3. Spesifikasi Kontrak REST API (FastAPI Endpoints), TECH STACK & DATABASE SCHEMA: NUSA-PANGAN

### Community 13 - "FLOWCHART: NUSA-PANGAN — Alur Sistem, Data Pipeline, dan Inferensi Preskriptif"
Cohesion: 0.40
Nodes (4): 1. End-to-End System & Medallion Pipeline Architecture, 2. Alur Inferensi & Optimasi Preskriptif ("What-If Policy Loop"), 3. Alur Validasi Model & Deteksi Concept Drift (Continuity Pipeline), FLOWCHART: NUSA-PANGAN — Alur Sistem, Data Pipeline, dan Inferensi Preskriptif

### Community 15 - "test_medallion_pipeline.py"
Cohesion: 0.15
Nodes (23): _compute_spatial_lag(), generate_synthetic_multimodal_data(), ingest_external_csv(), process_bronze_layer(), process_gold_layer(), process_silver_layer(), Any, DataFrame (+15 more)

### Community 16 - "HybridSpatioTemporalForecaster"
Cohesion: 0.08
Nodes (33): calculate_pinball_loss(), calculate_rmse(), calculate_wmape(), expanding_window_split_with_purge(), HybridSpatioTemporalForecaster, load_training_features(), DataFrame, NUSA-PANGAN Hybrid Spatio-Temporal Forecasting Engine: LightGBM Quantile… (+25 more)

### Community 17 - "router.py"
Cohesion: 0.12
Nodes (39): get_forecaster(), get_gold_df(), get_metadata(), get_region_explainability(), get_shap_explainer(), get_spatio_temporal_state(), DataFrame, get (+31 more)

### Community 19 - "test_apt_and_shap.py"
Cohesion: 0.09
Nodes (22): APTAnomalyDetector, CorridorAnomalyResult, Any, DataFrame, date, NUSA-PANGAN Asymmetric Price Transmission (APT) Anomaly Detector: Mendeteksi…, Detektor Asimetri Transmisi Harga Spasial antardaerah: Menghitung selisih…, Menjalankan deteksi anomali transmisi pada seluruh koridor logistik perdagangan… (+14 more)

### Community 20 - "api.ts"
Cohesion: 0.11
Nodes (44): NusaPanganDashboard(), initMetadata(), loadRegion(), TacticalMap, QuantileFanChart(), QuantileFanChartProps, ShapWaterfallChart(), ShapWaterfallChartProps (+36 more)

### Community 21 - "test_api.py"
Cohesion: 0.25
Nodes (3): client(), fixture, Integration and End-to-End API Test for NUSA-PANGAN FastAPI Backend.…

### Community 22 - "package.json"
Cohesion: 0.05
Nodes (35): devDependencies, autoprefixer, postcss, tailwindcss, @types/node, @types/react, @types/react-dom, typescript (+27 more)

### Community 24 - "NUSA-PANGAN Intelligence"
Cohesion: 0.09
Nodes (22): 1. Hybrid Spatio-Temporal Forecasting (LightGBM + ST-GCN Residual), 2. Deteksi Anomali Asimetri Transmisi Harga (APT) & TreeSHAP XAI, 3. Prescriptive Linear Programming Solver (HiGHS Dual Simplex), 📑 Abstrak Eksekutif, 🏛️ Arsitektur Sistem & Alur Data, Cara Cepat (Satu Klik):, Cara Manual:, 🔬 Inovasi Ilmiah & Formulasi Matematis (+14 more)

### Community 25 - "compilerOptions"
Cohesion: 0.11
Nodes (17): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+9 more)

### Community 26 - "dependencies"
Cohesion: 0.15
Nodes (13): dependencies, clsx, @deck.gl/core, @deck.gl/geo-layers, @deck.gl/layers, @deck.gl/mapbox, lucide-react, maplibre-gl (+5 more)

## Knowledge Gaps
- **148 isolated node(s):** `name`, `version`, `private`, `dev`, `build` (+143 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 247 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `HybridSpatioTemporalForecaster` connect `HybridSpatioTemporalForecaster` to `router.py`, `test_apt_and_shap.py`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **Why does `Indonesian Policy Formatter Utility` connect `NUSA-PANGAN Platform` to `indonesian_formatter.py`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `HybridSpatioTemporalForecaster` (e.g. with `IndonesianShapExplainer` and `trained_forecaster()`) actually correct?**
  _`HybridSpatioTemporalForecaster` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `name`, `version`, `private` to the rest of the system?**
  _148 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `indonesian_formatter.py` be split into smaller, more focused modules?**
  _Cohesion score 0.07955596669750231 - nodes in this community are weakly interconnected._
- **Should `Task List` be split into smaller, more focused modules?**
  _Cohesion score 0.11764705882352941 - nodes in this community are weakly interconnected._
- **Should `PRD: NUSA-PANGAN — Spatio-Temporal Graph Intelligence & Prescriptive Market Operations Engine (38 Provinsi)` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._