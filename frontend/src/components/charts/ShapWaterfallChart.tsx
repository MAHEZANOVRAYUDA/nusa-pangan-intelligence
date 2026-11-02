"use client";

import React from "react";
import { ShapExplanation, formatRupiah } from "@/lib/api";
import { ArrowUpRight, ArrowDownRight, Info, ShieldCheck } from "lucide-react";

interface ShapWaterfallChartProps {
  shapExplanation: ShapExplanation | null;
  regionName: string;
}

export default function ShapWaterfallChart({
  shapExplanation,
  regionName,
}: ShapWaterfallChartProps) {
  if (!shapExplanation || !shapExplanation.top_drivers || shapExplanation.top_drivers.length === 0) {
    return (
      <div className="h-44 w-full flex items-center justify-center border border-slate-800/80 bg-slate-900/40 rounded-lg text-xs text-slate-500">
        Memuat atribusi kausal SHAP...
      </div>
    );
  }

  const { pred_price_p50, base_price_p50, top_drivers } = shapExplanation;

  // Find max absolute impact to scale bar widths nicely
  const maxImpact = Math.max(...top_drivers.map((d) => Math.abs(d.impact_rp)), 100);

  return (
    <div className="w-full rounded-lg border border-slate-800/80 bg-slate-950/70 p-3.5 backdrop-blur-sm">
      {/* Header Info */}
      <div className="flex items-center justify-between mb-3 border-b border-slate-800/80 pb-2">
        <div>
          <div className="text-xs font-semibold text-slate-100 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Dekomposisi Kausal TreeSHAP: {regionName}</span>
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">
            Atribusi Faktor Pembentuk Harga Pangan ke Nilai Riil (Rp/Kg)
          </div>
        </div>
        <div className="text-right">
          <div className="text-[9.5px] text-slate-400">Baseline Nasional:</div>
          <div className="text-xs font-mono font-medium text-slate-300">
            {formatRupiah(base_price_p50)}
          </div>
        </div>
      </div>

      {/* Driver Bars List */}
      <div className="space-y-3 mt-2">
        {top_drivers.map((driver, idx) => {
          const isUp = driver.direction === "UP";
          const widthPct = Math.min(100, Math.max(10, (Math.abs(driver.impact_rp) / maxImpact) * 100));

          return (
            <div key={idx} className="group">
              <div className="flex items-center justify-between text-[11px] mb-1">
                <span
                  className="text-slate-200 font-medium flex-1 min-w-0 pr-2 flex items-center gap-1.5 truncate"
                  title={driver.policy_label}
                >
                  <span className="text-slate-500 font-mono text-[10px] w-3.5">{idx + 1}.</span>
                  {isUp ? (
                    <ArrowUpRight className="w-3.5 h-3.5 text-red-400 shrink-0" />
                  ) : (
                    <ArrowDownRight className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  )}
                  <span className="truncate">{driver.policy_label}</span>
                </span>
                <span
                  className={`font-mono tabular-nums font-semibold text-xs shrink-0 ${
                    isUp ? "text-red-400" : "text-emerald-400"
                  }`}
                >
                  {isUp ? `+${formatRupiah(driver.impact_rp)}` : `-${formatRupiah(Math.abs(driver.impact_rp))}`}
                </span>
              </div>

              {/* Impact Bar */}
              <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden flex">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    isUp
                      ? "bg-red-500 shadow-sm shadow-red-900"
                      : "bg-emerald-500 shadow-sm shadow-emerald-900"
                  }`}
                  style={{ width: `${widthPct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Target Forecast Footer: Synchronized with Fan Chart H+7 P50 */}
      <div className="mt-4 pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-xs">
        <span className="text-slate-300 text-[11px] flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5 text-sky-400" />
          <span>Prediksi Akhir Konsumen (P50):</span>
        </span>
        <span className="font-mono tabular-nums font-bold text-amber-300 text-xs px-2 py-0.5 rounded bg-slate-900 border border-slate-800">
          {formatRupiah(pred_price_p50)}
        </span>
      </div>
    </div>
  );
}
