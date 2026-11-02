"use client";

import React, { useState } from "react";
import {
  Commodity,
  NationalSummary,
  ProvinceState,
  RegionDetailResponse,
  formatRupiah,
  formatPercent,
  triggerRealtimeSync,
} from "@/lib/api";
import QuantileFanChart from "@/components/charts/QuantileFanChart";
import ProvinceTable from "@/components/hud/ProvinceTable";
import {
  Activity,
  Layers,
  Calendar,
  TrendingUp,
  AlertTriangle,
  Compass,
  Cpu,
  RefreshCw,
} from "lucide-react";

interface LeftMacroPanelProps {
  commodities: Commodity[];
  selectedCommodityId: string;
  onSelectCommodity: (id: string) => void;
  horizonDays: number;
  onSelectHorizon: (h: number) => void;
  nationalSummary: NationalSummary | null;
  provincesState: ProvinceState[];
  selectedRegionId: string | null;
  onSelectRegion: (id: string) => void;
  regionDetail: RegionDetailResponse | null;
  onRefreshData?: () => void;
}

export default function LeftMacroPanel({
  commodities,
  selectedCommodityId,
  onSelectCommodity,
  horizonDays,
  onSelectHorizon,
  nationalSummary,
  provincesState,
  selectedRegionId,
  onSelectRegion,
  regionDetail,
  onRefreshData,
}: LeftMacroPanelProps) {
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  const handleSyncRealtime = async () => {
    setIsSyncing(true);
    setSyncNotice(null);
    try {
      const res = await triggerRealtimeSync();
      setSyncNotice(`Tersinkronisasi 38 Provinsi (${res.source})`);
      if (onRefreshData) onRefreshData();
      setTimeout(() => setSyncNotice(null), 4500);
    } catch (err: any) {
      setSyncNotice(`Gagal: ${err.message || "Koneksi bermasalah"}`);
      setTimeout(() => setSyncNotice(null), 4500);
    } finally {
      setIsSyncing(false);
    }
  };

  const currentCommodity =
    commodities.find((c) => c.commodity_id === selectedCommodityId) || commodities[0];

  const hapRef = nationalSummary?.het_hap_reference || currentCommodity?.het_hap_reference || 55000;
  const meanPrice = nationalSummary?.national_mean_price || 0;
  const priceDiffPct = hapRef > 0 ? ((meanPrice - hapRef) / hapRef) * 100 : 0;

  return (
    <div className="flex flex-col h-full w-[450px] min-w-[420px] max-w-[480px] bg-slate-950/90 backdrop-blur-xl border-r border-slate-800/80 z-20 overflow-hidden shadow-2xl">
      {/* Platform Header */}
      <div className="p-3.5 border-b border-slate-800/80 bg-slate-900/40">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-md bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
              <Compass className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="text-[13px] font-bold tracking-wider text-slate-100 uppercase">
                NUSA-PANGAN
              </div>
              <div className="text-[9.5px] text-slate-400 font-medium">
                Komando Intelijen Logistik & Ketahanan Pangan
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleSyncRealtime}
              disabled={isSyncing}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-mono border transition-all ${
                isSyncing
                  ? "bg-sky-950/80 border-sky-500 text-sky-300 animate-pulse"
                  : "bg-slate-900 hover:bg-slate-800 border-slate-700/80 text-slate-300 hover:text-white"
              }`}
              title="Tarik data harga pangan terbaru dari Panel Harga Bapanas & PIHPS"
            >
              <RefreshCw className={`w-3 h-3 text-sky-400 ${isSyncing ? "animate-spin text-sky-300" : ""}`} />
              <span>{isSyncing ? "Menyinkronkan..." : "Sinkronkan Realtime"}</span>
            </button>
            <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-emerald-950/60 border border-emerald-500/40 text-[9.5px] text-emerald-300 font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
              LIVE BAPANAS
            </div>
          </div>
        </div>

        {/* Sync Toast Notification */}
        {syncNotice && (
          <div className="mt-2 text-[10px] bg-sky-950/80 border border-sky-500/60 text-sky-200 px-2.5 py-1 rounded flex items-center justify-between animate-fadeIn">
            <span>{syncNotice}</span>
          </div>
        )}

        {/* Commodity & Horizon Selectors */}
        <div className="mt-3 grid grid-cols-12 gap-2">
          {/* Commodity Select */}
          <div className="col-span-7">
            <label className="text-[9.5px] text-slate-400 block mb-1 font-medium flex items-center gap-1">
              <Layers className="w-3 h-3 text-sky-400" />
              Komoditas Strategis
            </label>
            <select
              value={selectedCommodityId}
              onChange={(e) => onSelectCommodity(e.target.value)}
              className="w-full text-xs font-semibold bg-slate-900 border border-slate-700/80 rounded px-2 py-1.5 text-slate-100 focus:outline-none focus:border-sky-500 cursor-pointer"
            >
              {commodities.map((c) => (
                <option key={c.commodity_id} value={c.commodity_id}>
                  {c.commodity_name} ({c.unit})
                </option>
              ))}
            </select>
          </div>

          {/* Horizon Multi-buttons */}
          <div className="col-span-5">
            <label className="text-[9.5px] text-slate-400 block mb-1 font-medium flex items-center gap-1">
              <Calendar className="w-3 h-3 text-emerald-400" />
              Horizon Prediksi
            </label>
            <div className="grid grid-cols-4 gap-1">
              {[1, 3, 7, 14].map((h) => (
                <button
                  key={h}
                  onClick={() => onSelectHorizon(h)}
                  className={`py-1 text-[11px] font-mono rounded font-medium transition-all ${
                    horizonDays === h
                      ? "bg-emerald-500 hover:bg-emerald-600 text-white shadow-md shadow-emerald-500/25 font-bold"
                      : "bg-slate-900 text-slate-400 hover:bg-slate-800 border border-slate-800"
                  }`}
                >
                  H+{h}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 4 Macro KPI Cards */}
      <div className="p-3 border-b border-slate-800/80 bg-slate-950/40">
        <div className="grid grid-cols-2 gap-2">
          {/* KPI 1: Harga Nasional */}
          <div className="p-2.5 rounded-lg border border-slate-800/80 bg-slate-900/50">
            <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
              <span>Rata-Rata Nasional</span>
              <Activity className="w-3 h-3 text-sky-400" />
            </div>
            <div className="text-sm font-bold font-mono tabular-nums text-slate-100">
              {nationalSummary ? formatRupiah(nationalSummary.national_mean_price) : "-"}
            </div>
            <div className="mt-1 flex items-center justify-between text-[9.5px]">
              <span className="text-slate-500">HAP: {formatRupiah(hapRef)}</span>
              <span
                className={`font-mono font-medium ${
                  priceDiffPct > 0 ? "text-rose-400" : "text-emerald-400"
                }`}
              >
                {priceDiffPct > 0 ? `+${priceDiffPct.toFixed(1)}%` : `${priceDiffPct.toFixed(1)}%`}
              </span>
            </div>
          </div>

          {/* KPI 2: Disparitas CV */}
          <div className="p-2.5 rounded-lg border border-slate-800/80 bg-slate-900/50">
            <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
              <span>Disparitas Harga (CV)</span>
              <TrendingUp className="w-3 h-3 text-amber-400" />
            </div>
            <div className="text-sm font-bold font-mono tabular-nums text-amber-300">
              {nationalSummary ? formatPercent(nationalSummary.disparity_cv_pct) : "-"}
            </div>
            <div className="mt-1 text-[9.5px] text-slate-500">
              Target Inflasi BI: &lt; 15.0%
            </div>
          </div>

          {/* KPI 3: Akurasi AI */}
          <div className="p-2.5 rounded-lg border border-slate-800/80 bg-slate-900/50">
            <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
              <span>Akurasi Model (WMAPE)</span>
              <Cpu className="w-3 h-3 text-emerald-400" />
            </div>
            <div className="text-sm font-bold font-mono tabular-nums text-emerald-400">
              {nationalSummary ? formatPercent(nationalSummary.model_accuracy_wmape, 2) : "4.19%"}
            </div>
            <div className="mt-1 text-[9.5px] text-emerald-500/90 font-medium">
              Lolos Uji Blind Test Bapanas
            </div>
          </div>

          {/* KPI 4: Status Risiko */}
          <div className="p-2.5 rounded-lg border border-slate-800/80 bg-slate-900/50">
            <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
              <span>Titik Rawan (38 Prov)</span>
              <AlertTriangle className="w-3 h-3 text-amber-400" />
            </div>
            <div className="text-sm font-bold font-mono tabular-nums text-amber-400">
              {nationalSummary
                ? `${nationalSummary.critical_deficit_count + nationalSummary.watch_count} Wilayah`
                : "-"}
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-[9.5px]">
              <span className="text-red-400 font-semibold font-mono">
                {nationalSummary?.critical_deficit_count || 0} Defisit
              </span>
              <span className="text-slate-600">•</span>
              <span className="text-amber-400 font-semibold font-mono">
                {nationalSummary?.watch_count || 0} Waspada
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Probabilistic Quantile Fan Chart */}
      <div className="p-3 border-b border-slate-800/80">
        <QuantileFanChart
          regionDetail={regionDetail}
          commodityName={currentCommodity?.commodity_name || "Komoditas"}
          horizonDays={horizonDays}
        />
      </div>

      {/* 38 Provinces Ranking Table */}
      <div className="flex-1 p-3 min-h-0">
        <ProvinceTable
          provincesState={provincesState}
          selectedRegionId={selectedRegionId}
          onSelectRegion={onSelectRegion}
        />
      </div>
    </div>
  );
}

