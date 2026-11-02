# Graph Report - nusa-pangan-intelligence  (2026-11-02)

## Corpus Check
- 22 files · ~18,657 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 175 nodes · 223 edges · 16 communities
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `55f229db`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- test_indonesian_formatter.py
- NUSA-PANGAN Platform
- test_38_provinces.py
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

## God Nodes (most connected - your core abstractions)
1. `Task List` - 12 edges
2. `generate_synthetic_multimodal_data()` - 8 edges
3. `run_medallion_pipeline()` - 8 edges
4. `NUSA-PANGAN Platform` - 8 edges
5. `process_bronze_layer()` - 7 edges
6. `process_gold_layer()` - 7 edges
7. `3. Urutan Prompt Siap Salin untuk Diberikan ke Antigravity` - 7 edges
8. `Task Checklist: NUSA-PANGAN Project` - 7 edges
9. `process_silver_layer()` - 6 edges
10. `format_tanggal_indonesia()` - 6 edges

## Surprising Connections (you probably didn't know these)
- `TreeSHAP Indonesian XAI Engine` --translates_labels_with--> `Indonesian Policy Formatter Utility`  [EXTRACTED]
  specs/TECH_STACK_AND_DATABASE.md → backend/utils/indonesian_formatter.py
- `WebGIS Tactical Command Center` --formats_numbers_with--> `Indonesian Policy Formatter Utility`  [EXTRACTED]
  specs/UI_UX_DESIGN_SPEC.md → backend/utils/indonesian_formatter.py
- `test_synthetic_data_generation()` --calls--> `generate_synthetic_multimodal_data()`  [EXTRACTED]
  backend/tests/test_medallion_pipeline.py → backend/data_engine/medallion_pipeline.py
- `test_format_rupiah()` --calls--> `format_rupiah()`  [EXTRACTED]
  backend/tests/test_indonesian_formatter.py → backend/utils/indonesian_formatter.py
- `test_format_tonnage()` --calls--> `format_tonnage()`  [EXTRACTED]
  backend/tests/test_indonesian_formatter.py → backend/utils/indonesian_formatter.py

## Import Cycles
- None detected.

## Communities (16 total, 0 thin omitted)

### Community 0 - "test_indonesian_formatter.py"
Cohesion: 0.14
Nodes (23): test_format_percent(), test_format_rupiah(), test_format_tanggal_indonesia(), test_format_tonnage(), test_translate_feature_name(), test_translate_risk_status(), _format_number_id(), format_percent() (+15 more)

### Community 1 - "NUSA-PANGAN Platform"
Cohesion: 0.18
Nodes (17): Anti-Data-Leakage Expanding Window, APT Anomaly Detector (ECM + Isolation Forest), 8 Komoditas Pangan Strategis, TreeSHAP Indonesian XAI Engine, FastAPI REST Service, GEMASTIK Penambangan Data, Graf Koridor Logistik Perdagangan, Hybrid Spatio-Temporal Forecaster (+9 more)

### Community 2 - "test_38_provinces.py"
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
Nodes (23): _compute_spatial_lag(), generate_synthetic_multimodal_data(), ingest_external_csv(), process_bronze_layer(), process_gold_layer(), process_silver_layer(), Any, NUSA-PANGAN Medallion Data Pipeline: Bronze -> Silver -> Gold. Menggunakan… (+15 more)

## Knowledge Gaps
- **66 isolated node(s):** `1. Persiapan Struktur Direktori di Workspace Anda`, `2. Isi File `.antigravityrules` (Salin ke Konfigurasi Sistem Antigravity)`, `PROMPT 0: Inisialisasi Proyek & Pemahaman Konteks (Berikan Pertama Kali)`, `PROMPT FASE 1: Pembangunan Medallion Data Pipeline, Graf Logistik 38 Provinsi, & DuckDB`, `PROMPT FASE 2: Mesin AI Spasio-Temporal, Detektor Anomali Disparitas, SHAP Bahasa Indonesia, & Solver Optimasi Operasi Pasar` (+61 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 106 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Indonesian Policy Formatter Utility` connect `NUSA-PANGAN Platform` to `test_indonesian_formatter.py`?**
  _High betweenness centrality (0.072) - this node is a cross-community bridge._
- **What connects `1. Persiapan Struktur Direktori di Workspace Anda`, `2. Isi File `.antigravityrules` (Salin ke Konfigurasi Sistem Antigravity)`, `PROMPT 0: Inisialisasi Proyek & Pemahaman Konteks (Berikan Pertama Kali)` to the rest of the system?**
  _66 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `test_indonesian_formatter.py` be split into smaller, more focused modules?**
  _Cohesion score 0.14 - nodes in this community are weakly interconnected._
- **Should `Task List` be split into smaller, more focused modules?**
  _Cohesion score 0.11764705882352941 - nodes in this community are weakly interconnected._
- **Should `PRD: NUSA-PANGAN — Spatio-Temporal Graph Intelligence & Prescriptive Market Operations Engine (38 Provinsi)` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._