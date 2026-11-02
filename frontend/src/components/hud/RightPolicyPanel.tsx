"use client";

import React, { useState } from "react";
import {
  RegionDetailResponse,
  OptimizationResponse,
  ProvinceState,
  TradeCorridor,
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
  DollarSign,
  TrendingDown,
  Layers,
  Sparkles,
  CloudRain,
  Sprout,
  Package,
} from "lucide-react";

interface RightPolicyPanelProps {
  selectedCommodityId: string;
  horizonDays: number;
  regionDetail: RegionDetailResponse | null;
  selectedProvinceState: ProvinceState | null;
  optimizationResult: OptimizationResponse | null;
  onOptimizationSuccess: (result: OptimizationResponse) => void;
}

export default function RightPolicyPanel({
  selectedCommodityId,
  horizonDays,
  regionDetail,
  selectedProvinceState,
  optimizationResult,
  onOptimizationSuccess,
}: RightPolicyPanelProps) {
  // Simulator State
  const [subsidyBudget, setSubsidyBudget] = useState<number>(5_000_000_000); // Rp 5 Miliar
  const [subsidyRate, setSubsidyRate] = useState<number>(50); // 50%
  const [supplyShockPct, setSupplyShockPct] = useState<number>(0); // 0%
  const [isSolving, setIsSolving] = useState<boolean>(false);
  const [solveError, setSolveError] = useState<string | null>(null);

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
  const typology = regionDetail?.typology || "SURPLUS_PRODUCER";

  return (
    <div className="flex flex-col h-full w-[460px] min-w-[430px] max-w-[490px] bg-slate-950/90 backdrop-blur-xl border-l border-slate-800/80 z-20 overflow-hidden shadow-2xl">
      {/* Region Dossier Header */}
      <div className="p-3.5 border-b border-slate-800/80 bg-slate-900/40">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400 font-medium">
              Profil Wilayah & Diagnosa Kausal
            </div>
            <div className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <span>{regionName}</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-sky-950/80 text-sky-300 border border-sky-600/50">
                {typology === "SURPLUS_PRODUCER"
                  ? "Produsen Surplus"
                  : typology === "CONSUMPTION_DEFICIT"
                  ? "Konsumen Defisit"
                  : "Hub Transit Logistik"}
              </span>
            </div>
          </div>
          {selectedProvinceState && (
            <div className="text-right">
              <div className="text-[10px] text-slate-400">Harga Konsumen:</div>
              <div className="text-xs font-mono font-bold text-slate-100">
                {formatRupiah(selectedProvinceState.current_price_cons)}
              </div>
            </div>
          )}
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
                    ? "text-rose-400"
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

      {/* TreeSHAP Explainability Section */}
      <div className="p-3 border-b border-slate-800/80">
        <ShapWaterfallChart
          shapExplanation={regionDetail?.shap_explanation || null}
          regionName={regionName}
        />
      </div>

      {/* Operations Research Prescriptive Policy Simulator */}
      <div className="flex-1 flex flex-col p-3.5 overflow-y-auto space-y-3">
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
            <Sliders className="w-3.5 h-3.5 text-cyan-400" />
            Simulator Intervensi Preskriptif (HiGHS LP)
          </div>
          <span className="text-[9.5px] font-mono px-2 py-0.5 rounded bg-cyan-950/70 border border-cyan-500/40 text-cyan-300">
            Min-Cost Network Flow
          </span>
        </div>

        {/* Sliders Form */}
        <div className="space-y-3 text-xs bg-slate-900/40 p-2.5 rounded-lg border border-slate-800/80">
          {/* Slider 1: Anggaran Subsidi SOA */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <span className="text-slate-300 font-medium">Pagu Subsidi Ongkos Angkut (SOA):</span>
              <span className="font-mono tabular-nums font-semibold text-cyan-400">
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
              className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[9.5px] text-slate-500 mt-0.5">
              <span>Rp 1 Miliar</span>
              <span>Rp 25 Miliar</span>
            </div>
          </div>

          {/* Slider 2: Tingkat Subsidi */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <span className="text-slate-300 font-medium">Tingkat Subsidi Logistik:</span>
              <span className="font-mono tabular-nums font-semibold text-cyan-400">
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
              className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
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
                    ? "text-rose-400"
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
              className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[9.5px] text-slate-500 mt-0.5">
              <span>-50% (Gagal Panen)</span>
              <span>+50% (Panen Raya)</span>
            </div>
          </div>

          {/* Solve Button */}
          <button
            onClick={handleRunSolver}
            disabled={isSolving}
            className={`w-full mt-2 py-2 px-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition-all ${
              isSolving
                ? "bg-slate-800 text-slate-500 cursor-not-allowed"
                : "bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-lg shadow-cyan-500/20 active:scale-[0.99]"
            }`}
          >
            {isSolving ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></div>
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
            <div className="text-[10px] text-rose-400 bg-rose-950/60 p-2 rounded border border-rose-800/80">
              {solveError}
            </div>
          )}
        </div>

        {/* Solver Execution Results */}
        {optimizationResult && (
          <div className="space-y-2.5 pt-2 border-t border-slate-800/80">
            {/* Solver Meta Header */}
            <div className="flex items-center justify-between text-[10px]">
              <span className="flex items-center gap-1 text-emerald-400 font-medium">
                <CheckCircle className="w-3 h-3 text-emerald-400" />
                Solusi Optimal Ditemukan ({optimizationResult.solver_status})
              </span>
              <span className="font-mono text-slate-400 bg-slate-900 px-1.5 py-0.5 rounded border border-slate-800">
                Waktu Hitung: {optimizationResult.solve_time_ms.toFixed(1)} ms
              </span>
            </div>

            {/* 3 Outcome Metric Badges */}
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="p-2 rounded bg-slate-900/60 border border-slate-800">
                <div className="text-[9.5px] text-slate-400">Mobilisasi Pangan</div>
                <div className="font-mono font-bold text-slate-100">
                  {formatTonnage(optimizationResult.total_tonnage_mobilized)}
                </div>
              </div>
              <div className="p-2 rounded bg-slate-900/60 border border-slate-800">
                <div className="text-[9.5px] text-slate-400">Efisiensi Biaya</div>
                <div className="font-mono font-bold text-emerald-400">
                  {formatPercent(optimizationResult.cost_efficiency_pct)}
                </div>
              </div>
              <div className="p-2 rounded bg-slate-900/60 border border-slate-800">
                <div className="text-[9.5px] text-slate-400">Reduksi Disparitas</div>
                <div className="font-mono font-bold text-cyan-400">
                  -{formatPercent(optimizationResult.cv_reduction_pct)}
                </div>
              </div>
            </div>

            {/* Executive Policy Narrative */}
            <div className="p-2.5 rounded-lg border border-cyan-800/50 bg-cyan-950/30 text-[11px] leading-relaxed text-cyan-100">
              <div className="font-semibold text-cyan-300 mb-1 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                Rekomendasi Kebijakan Resmi (Bapanas / Kemendagri)
              </div>
              <p className="text-slate-300 text-[10.5px]">
                {optimizationResult.executive_narrative}
              </p>
            </div>

            {/* Recommended Dispatch Corridors */}
            <div>
              <div className="text-[10px] font-semibold text-slate-300 mb-1 flex items-center gap-1">
                <Truck className="w-3 h-3 text-cyan-400" />
                Rute Mobilisasi Logistik Terjadwal ({optimizationResult.dispatch_routes.length} Rute)
              </div>
              <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                {optimizationResult.dispatch_routes.slice(0, 6).map((route, idx) => (
                  <div
                    key={idx}
                    className="p-2 rounded bg-slate-900/80 border border-slate-800 text-[10.5px] flex items-center justify-between"
                  >
                    <div>
                      <div className="font-medium text-slate-200">
                        {route.origin_region_name} → {route.dest_region_name}
                      </div>
                      <div className="text-[9.5px] text-slate-500">
                        Moda: {route.transport_mode} • Jarak: {route.distance_km} Km
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono font-bold text-cyan-300">
                        {formatTonnage(route.recommended_tonnage)}
                      </div>
                      <div className="text-[9.5px] text-emerald-400 font-mono">
                        Subsidi: {formatRupiah(route.unit_subsidy_rp_per_kg)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

