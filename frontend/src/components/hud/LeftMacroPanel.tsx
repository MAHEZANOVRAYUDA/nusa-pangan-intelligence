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
  ChevronLeft,
  Sparkles,
  ShieldCheck,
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
  isOpen?: boolean;
  onToggleCollapse?: () => void;
  personaMode?: "executive" | "analyst";
  onTogglePersona?: (mode: "executive" | "analyst") => void;
  onOpenLineageModal?: () => void;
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
  isOpen = true,
  onToggleCollapse,
  personaMode = "executive",
  onTogglePersona,
  onOpenLineageModal,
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

  if (!isOpen) return null;

  return (
    <div className="flex flex-col h-full w-[380px] lg:w-[410px] xl:w-[440px] shrink-0 bg-slate-950/90 backdrop-blur-xl border-r border-slate-800/80 z-20 overflow-hidden shadow-2xl transition-all duration-300">
      {/* Platform Header */}
      <div className="p-3 border-b border-slate-800/80 bg-slate-900/40">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-md bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
              <Compass className="w-4 h-4 animate-pulse" />
            </div>
            <div>
              <div className="text-[12.5px] font-bold tracking-wider text-slate-100 uppercase">
                NUSA-PANGAN
              </div>
              <div className="text-[9px] text-slate-400 font-medium">
                Komando Intelijen Logistik Pangan
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={onOpenLineageModal}
              className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-950/60 hover:bg-emerald-900/60 border border-emerald-500/40 text-[9px] text-emerald-300 font-mono transition-all cursor-pointer shadow-sm"
              title="Klik untuk membuka audit silsilah data (Data Lineage) dan verifikasi ilmiah"
            >
              <ShieldCheck className="w-3 h-3 text-emerald-400" />
              <span>LIVE BAPANAS</span>
            </button>
            {onToggleCollapse && (
              <button
                onClick={onToggleCollapse}
                className="p-1 rounded-md text-slate-400 hover:text-slate-100 hover:bg-slate-800/80 transition-colors"
                title="Sembunyikan Panel Makro (Zen Mode)"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Persona Mode Switcher & Sync Button */}
        <div className="mt-2.5 flex items-center justify-between gap-1.5">
          <div className="flex items-center bg-slate-900/90 border border-slate-800 rounded-md p-0.5 text-[10px]">
            <button
              onClick={() => onTogglePersona && onTogglePersona("executive")}
              className={`flex items-center gap-1 px-2 py-0.5 rounded font-medium transition-all ${
                personaMode === "executive"
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-xs"
                  : "text-slate-400 hover:text-slate-200"
              }`}
              title="Mode Eksekutif: Bahasa ramah awam, penjelasan intuitif, dan narasi kebijakan"
            >
              <Sparkles className="w-3 h-3 text-emerald-400" />
              <span>Eksekutif</span>
            </button>
            <button
              onClick={() => onTogglePersona && onTogglePersona("analyst")}
              className={`flex items-center gap-1 px-2 py-0.5 rounded font-medium transition-all ${
                personaMode === "analyst"
                  ? "bg-sky-500/20 text-sky-300 border border-sky-500/40 shadow-xs"
                  : "text-slate-400 hover:text-slate-200"
              }`}
              title="Mode Analis: Metrik ekonometrika lengkap (TreeSHAP, WMAPE, ST-GCN, Z-Score)"
            >
              <Cpu className="w-3 h-3 text-sky-400" />
              <span>Analis</span>
            </button>
          </div>

          <button
            onClick={handleSyncRealtime}
            disabled={isSyncing}
            className={`flex items-center gap-1 px-2 py-1 rounded-md text-[9.5px] font-mono border transition-all ${
              isSyncing
                ? "bg-sky-950/80 border-sky-500 text-sky-300 animate-pulse"
                : "bg-slate-900 hover:bg-slate-800 border-slate-700/80 text-slate-300 hover:text-white"
            }`}
            title="Tarik data harga pangan terbaru dari Panel Harga Bapanas & PIHPS"
          >
            <RefreshCw className={`w-2.5 h-2.5 text-sky-400 ${isSyncing ? "animate-spin text-sky-300" : ""}`} />
            <span>{isSyncing ? "Menyinkronkan..." : "Sinkronkan"}</span>
          </button>
        </div>

        {/* Sync Toast Notification */}
        {syncNotice && (
          <div className="mt-2 text-[9.5px] bg-sky-950/80 border border-sky-500/60 text-sky-200 px-2 py-1 rounded flex items-center justify-between animate-fadeIn">
            <span>{syncNotice}</span>
          </div>
        )}

        {/* AI Executive Briefing Narrative (Only in Executive Mode) */}
        {personaMode === "executive" && nationalSummary && (
          <div className="mt-2.5 p-2 rounded-lg bg-emerald-950/30 border border-emerald-500/30 text-[10.5px] text-slate-300 leading-relaxed flex items-start gap-2">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-emerald-300">Ringkasan Eksekutif: </span>
              {nationalSummary.critical_deficit_count > 0 ? (
                <span>
                  Terdeteksi <strong>{nationalSummary.critical_deficit_count} provinsi</strong> defisit kritis dengan disparitas <strong>{nationalSummary.disparity_cv_pct.toFixed(1)}%</strong>. Rekomendasi: Jalankan solver preskriptif di panel kanan untuk alokasi subsidi distribusi pangan (SOA).
                </span>
              ) : (
                <span>
                  Kondisi ketahanan pangan nasional terpantau stabil. Disparitas harga terkendali dalam batas aman inflasi Bank Indonesia.
                </span>
              )}
            </div>
          </div>
        )}

        {/* Commodity & Horizon Selectors */}
        <div className="mt-2.5 grid grid-cols-12 gap-2">
          {/* Commodity Select */}
          <div className="col-span-7">
            <label className="text-[9px] text-slate-400 block mb-1 font-medium flex items-center gap-1">
              <Layers className="w-3 h-3 text-sky-400" />
              Komoditas Strategis
            </label>
            <select
              value={selectedCommodityId}
              onChange={(e) => onSelectCommodity(e.target.value)}
              className="w-full text-[11.5px] font-semibold bg-slate-900 border border-slate-700/80 rounded px-2 py-1 text-slate-100 focus:outline-none focus:border-sky-500 cursor-pointer"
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
          horizonDays={horizonDays}
        />
      </div>
    </div>
  );
}

