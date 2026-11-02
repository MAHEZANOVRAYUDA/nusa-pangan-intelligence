# Graph Report - nusa-pangan-intelligence  (2026-11-02)

## Corpus Check
- Corpus is ~14,248 words - fits in a single context window. You may not need a graph.

## Summary
- 44 nodes · 68 edges · 13 communities (9 shown, 2 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.85)
- Token cost: 1,250 input · 850 output

## Community Hubs (Navigation)
- Indonesian Numeric Formatting
- Spatio-Temporal AI & Anomaly Detection
- Medallion Data & Geologistics Dimensions
- FastAPI Backend & WebGIS Presentation
- Policy Feature Name Translation
- Indonesian Date Formatting
- National Competition Targets
- Percentage Formatting & Ratios
- Risk Status Terminology
- Indonesian Utility Core
- Prescriptive Operations Research

## God Nodes (most connected - your core abstractions)
1. `NUSA-PANGAN Platform` - 8 edges
2. `format_tanggal_indonesia()` - 6 edges
3. `_format_number_id()` - 5 edges
4. `format_rupiah()` - 5 edges
5. `format_tonnage()` - 5 edges
6. `format_percent()` - 5 edges
7. `Medallion Architecture (Bronze-Silver-Gold)` - 5 edges
8. `Hybrid Spatio-Temporal Forecaster` - 5 edges
9. `FastAPI REST Service` - 5 edges
10. `translate_feature_name()` - 4 edges

## Surprising Connections (you probably didn't know these)
- `TreeSHAP Indonesian XAI Engine` --translates_labels_with--> `Indonesian Policy Formatter Utility`  [EXTRACTED]
  specs/TECH_STACK_AND_DATABASE.md → backend/utils/indonesian_formatter.py
- `WebGIS Tactical Command Center` --formats_numbers_with--> `Indonesian Policy Formatter Utility`  [EXTRACTED]
  specs/UI_UX_DESIGN_SPEC.md → backend/utils/indonesian_formatter.py
- `test_format_rupiah()` --calls--> `format_rupiah()`  [EXTRACTED]
  backend/tests/test_indonesian_formatter.py → backend/utils/indonesian_formatter.py
- `test_format_tonnage()` --calls--> `format_tonnage()`  [EXTRACTED]
  backend/tests/test_indonesian_formatter.py → backend/utils/indonesian_formatter.py
- `test_format_percent()` --calls--> `format_percent()`  [EXTRACTED]
  backend/tests/test_indonesian_formatter.py → backend/utils/indonesian_formatter.py

## Import Cycles
- None detected.

## Communities (13 total, 2 thin omitted)

### Community 0 - "Indonesian Numeric Formatting"
Cohesion: 0.25
Nodes (8): test_format_rupiah(), test_format_tonnage(), _format_number_id(), format_rupiah(), format_tonnage(), Format tonase komoditas dengan satuan Ton. Contoh: format_tonnage(1450) ->…, Format angka menggunakan titik pemisah ribuan dan koma desimal ala Indonesia., Format nominal Rupiah sesuai standar resmi Indonesia. Contoh:…

### Community 1 - "Spatio-Temporal AI & Anomaly Detection"
Cohesion: 0.50
Nodes (4): Anti-Data-Leakage Expanding Window, APT Anomaly Detector (ECM + Isolation Forest), Graf Koridor Logistik Perdagangan, Hybrid Spatio-Temporal Forecaster

### Community 2 - "Medallion Data & Geologistics Dimensions"
Cohesion: 0.50
Nodes (4): 8 Komoditas Pangan Strategis, Master 38 Provinsi Indonesia, Medallion Architecture (Bronze-Silver-Gold), Polars + DuckDB OLAP Engine

### Community 3 - "FastAPI Backend & WebGIS Presentation"
Cohesion: 0.67
Nodes (4): TreeSHAP Indonesian XAI Engine, FastAPI REST Service, Indonesian Policy Formatter Utility, WebGIS Tactical Command Center

### Community 4 - "Policy Feature Name Translation"
Cohesion: 0.67
Nodes (3): test_translate_feature_name(), Terjemahkan nama variabel teknis menjadi istilah kebijakan resmi Bahasa…, translate_feature_name()

### Community 5 - "Indonesian Date Formatting"
Cohesion: 0.67
Nodes (4): test_format_tanggal_indonesia(), format_tanggal_indonesia(), Format tanggal ke dalam Bahasa Indonesia resmi. Contoh: date(2026, 11, 2) -> "2…, date

### Community 6 - "National Competition Targets"
Cohesion: 0.67
Nodes (3): GEMASTIK Penambangan Data, NUSA-PANGAN Platform, Satria Data Big Data Challenge

### Community 7 - "Percentage Formatting & Ratios"
Cohesion: 0.67
Nodes (3): test_format_percent(), format_percent(), Format persentase dengan tanda koma desimal ala Indonesia. Contoh:…

### Community 8 - "Risk Status Terminology"
Cohesion: 0.67
Nodes (3): test_translate_risk_status(), Terjemahkan status risiko teknis menjadi label kebijakan Bahasa Indonesia., translate_risk_status()

## Knowledge Gaps
- **6 isolated node(s):** `Polars + DuckDB OLAP Engine`, `Master 38 Provinsi Indonesia`, `8 Komoditas Pangan Strategis`, `Anti-Data-Leakage Expanding Window`, `Satria Data Big Data Challenge` (+1 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 16 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Indonesian Policy Formatter Utility` connect `FastAPI Backend & WebGIS Presentation` to `Indonesian Utility Core`?**
  _High betweenness centrality (0.444) - this node is a cross-community bridge._
- **Why does `WebGIS Tactical Command Center` connect `FastAPI Backend & WebGIS Presentation` to `Prescriptive Operations Research`, `National Competition Targets`?**
  _High betweenness centrality (0.301) - this node is a cross-community bridge._
- **Why does `NUSA-PANGAN Platform` connect `National Competition Targets` to `Prescriptive Operations Research`, `Spatio-Temporal AI & Anomaly Detection`, `Medallion Data & Geologistics Dimensions`, `FastAPI Backend & WebGIS Presentation`?**
  _High betweenness centrality (0.271) - this node is a cross-community bridge._
- **What connects `Polars + DuckDB OLAP Engine`, `Master 38 Provinsi Indonesia`, `8 Komoditas Pangan Strategis` to the rest of the system?**
  _6 weakly-connected nodes found - possible documentation gaps or missing edges._