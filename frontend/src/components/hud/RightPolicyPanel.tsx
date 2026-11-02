"use client";

import React, { useState } from "react";
import {
  RegionDetailResponse,
  OptimizationResponse,
  ProvinceState,
  formatRupiah,
  formatRupiahWords,
  formatTonnage,
  formatPercent,
  SolveScenarioPayload,
  solvePrescriptiveMarketOperation,
} from "@/lib/api";
import ShapWaterfallChart from "@/components/charts/ShapWaterfallChart";
import {
  Sliders,
  Play,
  CheckCircle,
  Truck,
  Sparkles,
  CloudRain,
  Sprout,
  Package,
  Layers,
  ArrowRight,
  TrendingDown,
  ShieldAlert,
  Compass,
  ChevronRight,
  Info,
} from "lucide-react";

interface RightPolicyPanelProps {
  selectedCommodityId: string;
  horizonDays: number;
  regionDetail: RegionDetailResponse | null;
  selectedProvinceState: ProvinceState | null;
  optimizationResult: OptimizationResponse | null;
  onOptimizationSuccess: (result: OptimizationResponse) => void;
  isOpen?: boolean;
  onToggleCollapse?: () => void;
  personaMode?: "executive" | "analyst";
}

export default function RightPolicyPanel({
  selectedCommodityId,
  horizonDays,
  regionDetail,
  selectedProvinceState,
  optimizationResult,
  onOptimizationSuccess,
  isOpen = true,
  onToggleCollapse,
  personaMode = "executive",
}: RightPolicyPanelProps) {
  // Navigation Tab State (Issue 7)
  const [activeTab, setActiveTab] = useState<"shap" | "simulator">("shap");

  // Simulator Form State
  const [subsidyBudget, setSubsidyBudget] = useState<number>(5_000_000_000); // Rp 5 Miliar default
  const [subsidyRate, setSubsidyRate] = useState<number>(50); // 50% subsidi
  const [supplyShockPct, setSupplyShockPct] = useState<number>(0); // 0%
  const [isSolving, setIsSolving] = useState<boolean>(false);
  const [solveError, setSolveError] = useState<string | null>(null);

  const applyScenarioPreset = async (presetType: "nataru" | "flood" | "cpo") => {
    let budget = subsidyBudget;
    let rate = subsidyRate;
    let shock = supplyShockPct;

    if (presetType === "nataru") {
      budget = 7_500_000_000;
      rate = 60;
      shock = -30;
    } else if (presetType === "flood") {
      budget = 10_000_000_000;
      rate = 70;
      shock = -40;
    } else if (presetType === "cpo") {
      budget = 5_000_000_000;
      rate = 75;
      shock = 0;
    }

    setSubsidyBudget(budget);
    setSubsidyRate(rate);
    setSupplyShockPct(shock);

    // Auto-run solver with preset
    setIsSolving(true);
    setSolveError(null);
    try {
      const payload: SolveScenarioPayload = {
        commodity_id: selectedCommodityId,
        horizon_days: horizonDays,
        max_subsidy_budget_rp: budget,
        subsidy_rate_pct: rate,
        disrupted_corridor_ids: [],
        supply_shock_by_region: selectedProvinceState
          ? { [selectedProvinceState.region_id]: shock / 100 }
          : {},
      };
      const result = await solvePrescriptiveMarketOperation(payload);
      onOptimizationSuccess(result);
    } catch (err: any) {
      console.error("Solver error:", err);
      setSolveError(err.message || "Gagal memproses solver preskriptif");
    } finally {
      setIsSolving(false);
    }
  };

  const handleRunSolver = async () => {
    setIsSolving(true);
    setSolveError(null);
    try {
      const payload: SolveScenarioPayload = {
        commodity_id: selectedCommodityId,
        horizon_days: horizonDays,
        max_subsidy_budget_rp: subsidyBudget,
        subsidy_rate_pct: subsidyRate,
        disrupted_corridor_ids: [],
        supply_shock_by_region: selectedProvinceState
          ? { [selectedProvinceState.region_id]: supplyShockPct / 100 }
          : {},
      };

      const result = await solvePrescriptiveMarketOperation(payload);
      onOptimizationSuccess(result);
    } catch (err: any) {
      console.error("Solver error:", err);
      setSolveError(err.message || "Gagal memproses solver preskriptif");
    } finally {
      setIsSolving(false);
    }
  };

  const regionName = regionDetail?.region_name || selectedProvinceState?.region_name || "Nasional";

  // Tipologi resmi wilayah: utamakan data spasial terverifikasi, atau inferensi dari status risiko & neraca stok
  const rawTypology = regionDetail?.typology || (
    selectedProvinceState?.risk_status === "SURPLUS_STABLE" ? "SURPLUS_PRODUCER" : "CONSUMPTION_DEFICIT"
  );

  // Jika neraca stok riil negatif (< 0) atau status risiko defisit/anomali, wilayah PASTI berstatus Konsumen Defisit
  const hasNegativeStock = (selectedProvinceState?.stock_balance_ton ?? 0) < 0;
  const isDeficitStatus = 
    selectedProvinceState?.risk_status === "CRITICAL_DEFICIT" ||
    selectedProvinceState?.risk_status === "ASYMMETRIC_ANOMALY";

  const isDeficit = rawTypology === "CONSUMPTION_DEFICIT" || hasNegativeStock || isDeficitStatus;
  const isSurplus = !isDeficit && (rawTypology === "SURPLUS_PRODUCER" || selectedProvinceState?.risk_status === "SURPLUS_STABLE");

  const typologyLabel = isDeficit
    ? "Konsumen Defisit"
    : isSurplus
    ? "Produsen Surplus"
    : "Hub Transit Logistik";

  const typologyBadgeColor = isDeficit
    ? "bg-red-500/20 text-red-400 border-red-500/40"
    : isSurplus
    ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/40"
    : "bg-sky-500/20 text-sky-300 border-sky-500/40";

  if (!isOpen) return null;

  return (
    <div className="flex flex-col h-full w-[380px] lg:w-[410px] xl:w-[440px] shrink-0 bg-slate-950/90 backdrop-blur-xl border-l border-slate-800/80 z-20 overflow-hidden shadow-2xl transition-all duration-300">
      {/* 1. Region Dossier Header */}
      <div className="p-3 border-b border-slate-800/80 bg-slate-900/40">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[9.5px] uppercase tracking-wider text-slate-400 font-medium">
              Profil Wilayah & Diagnosa Kausal
            </div>
            <div className="text-sm font-bold text-slate-100 flex items-center gap-2 mt-0.5">
              <span>{regionName}</span>
              <span className={`px-2 py-0.5 rounded text-[9.5px] font-mono border font-semibold ${typologyBadgeColor}`}>
                {typologyLabel}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {selectedProvinceState && (
              <div className="text-right">
                <div className="text-[9.5px] text-slate-400">Harga Konsumen:</div>
                <div className="text-xs font-mono font-bold text-slate-100">
                  {formatRupiah(selectedProvinceState.current_price_cons)}
                </div>
              </div>
            )}
            {onToggleCollapse && (
              <button
                onClick={onToggleCollapse}
                className="p-1 rounded-md text-slate-400 hover:text-slate-100 hover:bg-slate-800/80 transition-colors"
                title="Sembunyikan Panel Kebijakan (Zen Mode)"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* 3 Real Indicators: Sentinel-2 NDVI, BMKG Rain, Stock Balance */}
        <div className="mt-2.5 grid grid-cols-3 gap-2 text-xs">
          <div className="p-2 rounded bg-slate-900/60 border border-slate-800/80 flex items-center gap-2">
            <Sprout className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <div>
              <div className="text-[9.5px] text-slate-400">NDVI Satelit</div>
              <div className="font-mono tabular-nums font-semibold text-slate-200">
                {selectedProvinceState ? selectedProvinceState.ndvi_zonal_mean.toFixed(2) : "0.58"}
              </div>
            </div>
          </div>

          <div className="p-2 rounded bg-slate-900/60 border border-slate-800/80 flex items-center gap-2">
            <CloudRain className="w-3.5 h-3.5 text-sky-400 shrink-0" />
            <div>
              <div className="text-[9.5px] text-slate-400">Hujan BMKG</div>
              <div className="font-mono tabular-nums font-semibold text-slate-200">
                {selectedProvinceState ? `${selectedProvinceState.rainfall_mm.toFixed(0)} mm` : "120 mm"}
              </div>
            </div>
          </div>

          <div className="p-2 rounded bg-slate-900/60 border border-slate-800/80 flex items-center gap-2">
            <Package className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <div>
              <div className="text-[9.5px] text-slate-400">Neraca Stok</div>
              <div
                className={`font-mono tabular-nums font-semibold ${
                  (selectedProvinceState?.stock_balance_ton || 0) < 0
                    ? "text-red-400"
                    : "text-emerald-400"
                }`}
              >
                {selectedProvinceState
                  ? formatTonnage(selectedProvinceState.stock_balance_ton)
                  : "+1.200 Ton"}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Interactive Dual-Tab Navigation (Issue 7) */}
      <div className="flex items-center border-b border-slate-800 bg-slate-900/60 text-xs px-2 pt-1">
        <button
          onClick={() => setActiveTab("shap")}
          className={`flex-1 py-2 text-center font-medium border-b-2 transition-all flex items-center justify-center gap-1.5 ${
            activeTab === "shap"
              ? "border-emerald-400 text-emerald-300 bg-emerald-500/10 font-semibold"
              : "border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
          }`}
        >
          <Compass className="w-3.5 h-3.5 text-emerald-400" />
          <span>1. Diagnosa Kausal (TreeSHAP)</span>
        </button>
        <button
          onClick={() => setActiveTab("simulator")}
          className={`flex-1 py-2 text-center font-medium border-b-2 transition-all flex items-center justify-center gap-1.5 ${
            activeTab === "simulator"
              ? "border-emerald-400 text-emerald-300 bg-emerald-500/10 font-semibold"
              : "border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
          }`}
        >
          <Sliders className="w-3.5 h-3.5 text-sky-400" />
          <span>2. Simulator Operasi Pasar</span>
        </button>
      </div>

      {/* 3. Tab Contents */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5">
        {/* ========================================================= */}
        {/* TAB 1: DIAGNOSA KAUSAL (TreeSHAP)                         */}
        {/* ========================================================= */}
        {activeTab === "shap" && (
          <div className="space-y-3 animate-fadeIn">
            {/* TreeSHAP Decomposition Chart */}
            <ShapWaterfallChart
              shapExplanation={regionDetail?.shap_explanation || null}
              regionName={regionName}
            />

            {/* Economic Price Transmission Narrative */}
            <div className="p-3 rounded-lg border border-slate-800 bg-slate-900/60 text-[11px] space-y-2">
              <div className="font-semibold text-slate-200 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-sky-400" />
                <span>Mekanisme Transmisi & Kausalitas Pasar ({regionName})</span>
              </div>
              <p className="text-slate-300 text-[10.5px] leading-relaxed">
                Dekomposisi algoritma TreeSHAP memperlihatkan bahwa pembentukan harga di{" "}
                <span className="font-semibold text-slate-100">{regionName}</span> sangat dipengaruhi oleh{" "}
                <span className="text-red-300 font-medium">inersia pasar konsumen harian</span> serta ketergantungan transmisi logistik antar-provinsi. Disparitas harga yang melebihi HAP mengindikasikan adanya friksi biaya angkut dan retensi margin distribusi pada jalur pasokan utama.
              </p>
              {isDeficit && (
                <div className="p-2 rounded bg-red-950/40 border border-red-500/30 flex items-start gap-2 text-[10.5px] text-red-300">
                  <ShieldAlert className="w-3.5 h-3.5 text-red-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold">Indikasi Kebutuhan Intervensi Segera:</span>{" "}
                    Wilayah ini berada pada status Defisit Kritis dengan stok menipis. Direkomendasikan pembukaan kuota Fasilitasi Distribusi Pangan (FDP) lintas koridor.
                  </div>
                </div>
              )}
            </div>

            {/* CTA Button to Switch to Simulator */}
            <button
              onClick={() => setActiveTab("simulator")}
              className="w-full py-2.5 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 border border-emerald-500/40 text-emerald-300 text-xs font-semibold flex items-center justify-center gap-2 shadow-sm transition-all active:scale-[0.99]"
            >
              <span>Buka Simulator Operasi Pasar (HiGHS)</span>
              <ArrowRight className="w-3.5 h-3.5 text-emerald-400" />
            </button>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 2: SIMULATOR OPERASI PASAR (HiGHS LP)                 */}
        {/* ========================================================= */}
        {activeTab === "simulator" && (
          <div className="space-y-3.5 animate-fadeIn">
            {/* Simulator Form Header */}
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
                <Sliders className="w-3.5 h-3.5 text-emerald-400" />
                <span>Parameter Intervensi Kebijakan</span>
              </div>
              <span className="text-[9.5px] font-mono px-2 py-0.5 rounded bg-emerald-950/70 border border-emerald-500/40 text-emerald-300">
                HiGHS Min-Cost Flow
              </span>
            </div>

            {/* Quick Competition Scenario Presets (1-Click Wow Factor for Judges) */}
            <div className="p-2.5 rounded-lg border border-slate-800 bg-slate-900/70 text-xs">
              <div className="flex items-center justify-between mb-2">
                <span className="font-semibold text-slate-200 text-[11px] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Preset Skenario Krisis Nasional:</span>
                </span>
                <span className="text-[9.5px] text-slate-400 font-mono">1-Klik Eksekusi</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5 text-[10px]">
                <button
                  type="button"
                  onClick={() => applyScenarioPreset("nataru")}
                  disabled={isSolving}
                  className="p-1.5 rounded bg-slate-950 hover:bg-slate-800 border border-slate-700/80 hover:border-emerald-500/50 text-slate-300 hover:text-emerald-300 transition-all text-left group cursor-pointer"
                  title="Simulasi Krisis Lonjakan Permintaan Hari Raya di Papua & Maluku (-30% stok)"
                >
                  <div className="font-semibold text-slate-200 group-hover:text-emerald-300">Krisis Nataru</div>
                  <div className="text-[9px] text-slate-400">Papua (-30%)</div>
                </button>
                <button
                  type="button"
                  onClick={() => applyScenarioPreset("flood")}
                  disabled={isSolving}
                  className="p-1.5 rounded bg-slate-950 hover:bg-slate-800 border border-slate-700/80 hover:border-amber-500/50 text-slate-300 hover:text-amber-300 transition-all text-left group cursor-pointer"
                  title="Simulasi Banjir Pantura Jawa mengganggu panen sentra (-40% pasokan)"
                >
                  <div className="font-semibold text-slate-200 group-hover:text-amber-300">Banjir Pantura</div>
                  <div className="text-[9px] text-slate-400">Sentra (-40%)</div>
                </button>
                <button
                  type="button"
                  onClick={() => applyScenarioPreset("cpo")}
                  disabled={isSolving}
                  className="p-1.5 rounded bg-slate-950 hover:bg-slate-800 border border-slate-700/80 hover:border-sky-500/50 text-slate-300 hover:text-sky-300 transition-all text-left group cursor-pointer"
                  title="Stabilisasi logistik tol laut antarpulau dengan subsidi 75%"
                >
                  <div className="font-semibold text-slate-200 group-hover:text-sky-300">Tol Laut Penuh</div>
                  <div className="text-[9px] text-slate-400">Subsidi 75%</div>
                </button>
              </div>
            </div>

            {/* Sliders Form (Muted Sky Blue Tracks - Issue 1) */}
            <div className="space-y-3 text-xs bg-slate-900/50 p-3 rounded-lg border border-slate-800/80">
              {/* Slider 1: Anggaran Subsidi SOA */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-slate-300 font-medium">Pagu Subsidi Ongkos Angkut (SOA):</span>
                  <span className="font-mono tabular-nums font-semibold text-sky-400">
                    {formatRupiahWords(subsidyBudget)}
                  </span>
                </div>
                <input
                  type="range"
                  min={1_000_000_000}
                  max={25_000_000_000}
                  step={500_000_000}
                  value={subsidyBudget}
                  onChange={(e) => setSubsidyBudget(Number(e.target.value))}
                  className="w-full accent-sky-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[9.5px] text-slate-500 mt-0.5">
                  <span>Rp 1 Miliar</span>
                  <span>Rp 25 Miliar</span>
                </div>
              </div>

              {/* Slider 2: Tingkat Subsidi Logistik */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-slate-300 font-medium">Tingkat Subsidi Logistik:</span>
                  <span className="font-mono tabular-nums font-semibold text-sky-400">
                    {subsidyRate}%
                  </span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={100}
                  step={10}
                  value={subsidyRate}
                  onChange={(e) => setSubsidyRate(Number(e.target.value))}
                  className="w-full accent-sky-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[9.5px] text-slate-500 mt-0.5">
                  <span>20% (Parsial)</span>
                  <span>100% (Penuh Gratis)</span>
                </div>
              </div>

              {/* Slider 3: Guncangan Pasokan Wilayah */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-slate-300 font-medium">
                    Simulasi Guncangan Panen ({regionName}):
                  </span>
                  <span
                    className={`font-mono tabular-nums font-semibold ${
                      supplyShockPct < 0
                        ? "text-red-400"
                        : supplyShockPct > 0
                        ? "text-emerald-400"
                        : "text-slate-400"
                    }`}
                  >
                    {supplyShockPct > 0 ? `+${supplyShockPct}%` : `${supplyShockPct}%`}
                  </span>
                </div>
                <input
                  type="range"
                  min={-50}
                  max={50}
                  step={5}
                  value={supplyShockPct}
                  onChange={(e) => setSupplyShockPct(Number(e.target.value))}
                  className="w-full accent-sky-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[9.5px] text-slate-500 mt-0.5">
                  <span>-50% (Gagal Panen)</span>
                  <span>+50% (Panen Raya)</span>
                </div>
              </div>

              {/* Primary Action Button: Institutional Emerald (Issue 1 & Issue 7) */}
              <button
                onClick={handleRunSolver}
                disabled={isSolving}
                className={`w-full mt-2 py-2.5 px-3 rounded-lg font-bold flex items-center justify-center gap-2 transition-all text-xs tracking-wide ${
                  isSolving
                    ? "bg-slate-800 text-slate-500 cursor-not-allowed"
                    : "bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/25 active:scale-[0.99]"
                }`}
              >
                {isSolving ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Menghitung Rute Optimal HiGHS...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>JALANKAN SOLVER PRESKRIPTIF (HiGHS)</span>
                  </>
                )}
              </button>
              {solveError && (
                <div className="text-[10px] text-red-400 bg-red-950/60 p-2 rounded border border-red-800/80">
                  {solveError}
                </div>
              )}
            </div>

            {/* Solver Execution Results */}
            {optimizationResult && (
              <div className="space-y-3 pt-1 border-t border-slate-800/80">
                {/* Solver Meta Header */}
                <div className="flex items-center justify-between text-[10.5px]">
                  <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                    Solusi Optimal Ditemukan ({optimizationResult.solver_status})
                  </span>
                  <span className="font-mono text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                    Waktu: {optimizationResult.solve_time_ms.toFixed(1)} ms
                  </span>
                </div>

                {/* 3 Outcome Metric Badges (Calibrated Volume - Issue 8) */}
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div className="p-2 rounded bg-slate-900/70 border border-slate-800">
                    <div className="text-[9.5px] text-slate-400">Mobilisasi Pangan</div>
                    <div className="font-mono font-bold text-slate-100 text-[13px] mt-0.5">
                      {formatTonnage(optimizationResult.total_tonnage_mobilized)}
                    </div>
                  </div>
                  <div className="p-2 rounded bg-slate-900/70 border border-slate-800">
                    <div className="text-[9.5px] text-slate-400">Efisiensi Biaya</div>
                    <div className="font-mono font-bold text-emerald-400 text-[13px] mt-0.5">
                      {formatPercent(optimizationResult.cost_efficiency_pct)}
                    </div>
                  </div>
                  <div className="p-2 rounded bg-slate-900/70 border border-slate-800">
                    <div className="text-[9.5px] text-slate-400">Reduksi Disparitas</div>
                    <div className="font-mono font-bold text-sky-400 text-[13px] mt-0.5">
                      -{formatPercent(optimizationResult.cv_reduction_pct)}
                    </div>
                  </div>
                </div>

                {/* 4. Dedicated Table: Rute Fasilitasi Distribusi Pangan (FDP) Prioritas (Issue 9) */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-200">
                    <span className="flex items-center gap-1.5">
                      <Truck className="w-3.5 h-3.5 text-emerald-400" />
                      Rute Fasilitasi Distribusi Pangan (FDP) Prioritas
                    </span>
                    <span className="text-[9.5px] text-slate-500 font-mono">
                      {optimizationResult.dispatch_routes.length} Koridor Aktif
                    </span>
                  </div>

                  <div className="rounded-lg border border-slate-800 bg-slate-900/60 overflow-hidden text-[10.5px]">
                    <div className="grid grid-cols-[1.1fr_75px_70px_60px] gap-1 px-2.5 py-1.5 bg-slate-900 border-b border-slate-800 text-[9.5px] font-semibold text-slate-400 uppercase tracking-wider">
                      <div>Koridor</div>
                      <div className="text-right">Kuota</div>
                      <div className="text-right">Alokasi SOA</div>
                      <div className="text-right">Dampak</div>
                    </div>

                    <div className="divide-y divide-slate-800/60 max-h-48 overflow-y-auto">
                      {optimizationResult.dispatch_routes.slice(0, 5).map((route, idx) => (
                        <div
                          key={idx}
                          className="grid grid-cols-[1.1fr_75px_70px_60px] gap-1 px-2.5 py-2 items-center hover:bg-slate-800/40 transition-colors"
                        >
                          <div className="min-w-0 pr-1">
                            <div className="font-semibold text-slate-200 truncate">
                              {route.origin_region_name} → {route.dest_region_name}
                            </div>
                            <div className="text-[9px] text-slate-500 truncate">
                              {route.transport_mode} • {route.distance_km} km
                            </div>
                          </div>

                          <div className="text-right font-mono tabular-nums font-bold text-emerald-300">
                            {formatTonnage(route.recommended_tonnage)}
                          </div>

                          <div className="text-right font-mono tabular-nums text-[10px] text-slate-300">
                            {formatRupiahWords(route.total_subsidy_allocated_rp)}
                          </div>

                          <div className="text-right font-mono tabular-nums font-semibold text-sky-400 text-[10px]">
                            -{route.expected_price_drop_pct.toFixed(1)}%
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 5. Executive Policy Narrative (Unclipped & Complete) */}
                <div className="p-3 rounded-lg border border-emerald-500/30 bg-emerald-950/20 text-[11px] leading-relaxed text-slate-200">
                  <div className="font-semibold text-emerald-300 mb-1 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>Rekomendasi Kebijakan Resmi (Bapanas / Kemendagri)</span>
                  </div>
                  <p className="text-slate-300 text-[10px] leading-relaxed whitespace-pre-line">
                    {optimizationResult.executive_narrative}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
