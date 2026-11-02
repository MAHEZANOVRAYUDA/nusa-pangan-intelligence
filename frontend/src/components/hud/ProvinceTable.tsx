"use client";

import React, { useState, useMemo } from "react";
import { ProvinceState, formatRupiah } from "@/lib/api";
import { Search, ShieldAlert, AlertCircle, CheckCircle2 } from "lucide-react";

interface ProvinceTableProps {
  provincesState: ProvinceState[];
  selectedRegionId: string | null;
  onSelectRegion: (regionId: string) => void;
}

type SortField = "risk_desc" | "price_desc" | "price_asc" | "name_asc";

export default function ProvinceTable({
  provincesState,
  selectedRegionId,
  onSelectRegion,
}: ProvinceTableProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortField, setSortField] = useState<SortField>("risk_desc");

  // Bobot prioritas risiko ekonomi: Defisit Kritis & Anomali selalu paling atas
  const riskPriority: Record<string, number> = {
    CRITICAL_DEFICIT: 4,
    ASYMMETRIC_ANOMALY: 4,
    WATCH: 2,
    NORMAL: 0,
    SURPLUS_STABLE: 0,
  };

  const filteredAndSorted = useMemo(() => {
    let list = [...provincesState];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.region_name.toLowerCase().includes(q) ||
          p.region_id.includes(q) ||
          p.island_group.toLowerCase().includes(q)
      );
    }

    list.sort((a, b) => {
      switch (sortField) {
        case "price_desc":
          return b.current_price_cons - a.current_price_cons;
        case "price_asc":
          return a.current_price_cons - b.current_price_cons;
        case "name_asc":
          return a.region_name.localeCompare(b.region_name);
        case "risk_desc":
        default: {
          const rA = riskPriority[a.risk_status] ?? 0;
          const rB = riskPriority[b.risk_status] ?? 0;
          // Urutkan status tertinggi dulu (Defisit Kritis -> Waspada -> Surplus)
          if (rB !== rA) return rB - rA;
          // Sekunder: harga konsumen tertinggi ke terendah
          return b.current_price_cons - a.current_price_cons;
        }
      }
    });

    return list;
  }, [provincesState, searchQuery, sortField]);

  const getBadge = (status: string) => {
    switch (status) {
      case "CRITICAL_DEFICIT":
        return (
          <span className="inline-flex items-center gap-1 rounded bg-red-500/15 px-1.5 py-0.5 text-[9.5px] font-semibold text-red-400 border border-red-500/35 whitespace-nowrap">
            <ShieldAlert className="w-2.5 h-2.5 text-red-400 shrink-0" />
            Defisit Kritis
          </span>
        );
      case "ASYMMETRIC_ANOMALY":
        return (
          <span className="inline-flex items-center gap-1 rounded bg-red-500/15 px-1.5 py-0.5 text-[9.5px] font-semibold text-red-400 border border-red-500/35 whitespace-nowrap">
            <AlertCircle className="w-2.5 h-2.5 text-red-400 shrink-0" />
            Anomali APT
          </span>
        );
      case "WATCH":
        return (
          <span className="inline-flex items-center gap-1 rounded bg-amber-500/15 px-1.5 py-0.5 text-[9.5px] font-semibold text-amber-400 border border-amber-500/35 whitespace-nowrap">
            <AlertCircle className="w-2.5 h-2.5 text-amber-400 shrink-0" />
            Waspada
          </span>
        );
      case "SURPLUS_STABLE":
      case "NORMAL":
      default:
        return (
          <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-1.5 py-0.5 text-[9.5px] font-semibold text-emerald-400 border border-emerald-500/35 whitespace-nowrap">
            <CheckCircle2 className="w-2.5 h-2.5 text-emerald-400 shrink-0" />
            Surplus
          </span>
        );
    }
  };

  return (
    <div className="flex flex-col h-full rounded-lg border border-slate-800/80 bg-slate-950/70 backdrop-blur-sm overflow-hidden">
      {/* Search & Sort Controls */}
      <div className="p-2 border-b border-slate-800/80 flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
          <input
            type="text"
            placeholder="Cari 38 provinsi..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-2.5 py-1 text-xs bg-slate-900 border border-slate-700/80 rounded text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
          />
        </div>
        <select
          value={sortField}
          onChange={(e) => setSortField(e.target.value as SortField)}
          className="text-[11px] bg-slate-900 border border-slate-700/80 rounded px-2 py-1 text-slate-300 focus:outline-none focus:border-emerald-500 cursor-pointer font-medium"
        >
          <option value="risk_desc">Prioritas Risiko</option>
          <option value="price_desc">Harga Tertinggi</option>
          <option value="price_asc">Harga Terendah</option>
          <option value="name_asc">Nama (A-Z)</option>
        </select>
      </div>

      {/* Table Header: Calibrated Layout Tanpa Tabrakan Kolom */}
      <div className="grid grid-cols-[1fr_80px_74px_88px] gap-1 px-3 py-1.5 bg-slate-900/90 border-b border-slate-800 text-[10px] font-semibold text-slate-400 uppercase tracking-wider items-center whitespace-nowrap">
        <div>Provinsi</div>
        <div className="text-right">Harga Riil</div>
        <div className="text-right">H+7 P50</div>
        <div className="text-center">Status</div>
      </div>

      {/* Table Body: Smooth Scroll & Row Highlight */}
      <div className="flex-1 overflow-y-auto divide-y divide-slate-800/50">
        {filteredAndSorted.map((p) => {
          const isSelected = p.region_id === selectedRegionId;
          return (
            <div
              key={p.region_id}
              onClick={() => onSelectRegion(p.region_id)}
              className={`grid grid-cols-[1fr_80px_74px_88px] gap-1 px-3 py-2 text-xs items-center cursor-pointer transition-colors ${
                isSelected
                  ? "bg-emerald-950/40 border-l-2 border-emerald-400 text-slate-100"
                  : "hover:bg-slate-900/60 text-slate-300"
              }`}
            >
              {/* Kolom 1: Nama Provinsi */}
              <div className="flex flex-col min-w-0 pr-1">
                <span className="font-semibold truncate text-[11.5px] text-slate-200">
                  {p.region_name}
                </span>
                <span className="text-[9.5px] text-slate-500 truncate">
                  {p.island_group}
                </span>
              </div>

              {/* Kolom 2: Harga Riil */}
              <div className="text-right font-mono tabular-nums text-[11px] font-semibold text-slate-200 whitespace-nowrap">
                {formatRupiah(p.current_price_cons, "")}
              </div>

              {/* Kolom 3: H+7 Prediksi P50 */}
              <div className="text-right font-mono tabular-nums text-[10.5px] font-semibold text-emerald-400 whitespace-nowrap">
                {formatRupiah(p.pred_price_p50, "")}
              </div>

              {/* Kolom 4: Badge Status Risiko */}
              <div className="flex justify-center shrink-0">
                {getBadge(p.risk_status)}
              </div>
            </div>
          );
        })}

        {filteredAndSorted.length === 0 && (
          <div className="p-6 text-center text-xs text-slate-500">
            Tidak ada provinsi yang cocok dengan pencarian.
          </div>
        )}
      </div>
    </div>
  );
}
