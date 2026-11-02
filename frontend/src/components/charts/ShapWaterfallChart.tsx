"use client";

import React from "react";
import { ShapExplanation, formatRupiah } from "@/lib/api";
import { ArrowUpRight, ArrowDownRight, Info } from "lucide-react";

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
      <div className="h-36 w-full flex items-center justify-center border border-slate-800/80 bg-slate-900/40 rounded-lg text-xs text-slate-500">
        Memuat atribusi kausal SHAP...
      </div>
    );
  }

  const { pred_price_p50, base_price_p50, top_drivers } = shapExplanation;

  // Find max absolute impact to scale bar widths nicely
  const maxImpact = Math.max(...top_drivers.map((d) => Math.abs(d.impact_rp)), 100);

  return (
    <div className="w-full rounded-lg border border-slate-800/80 bg-slate-950/70 p-3 backdrop-blur-sm">
      <div className="flex items-center justify-between mb-2">
        <div>
          <div className="text-xs font-semibold text-slate-200">
            Dekomposisi Kausal TreeSHAP: {regionName}
          </div>
          <div className="text-[10px] text-slate-400">
            Atribusi Faktor Pembentuk Harga Pangan ke Nilai Riil (Rp/Kg)
          </div>
        </div>
        <div className="text-right">
          <div className="text-[10px] text-slate-400">Baseline Nasional:</div>
          <div className="text-xs font-mono font-medium text-slate-300">
            {formatRupiah(base_price_p50)}
          </div>
        </div>
      </div>

      <div className="space-y-2 mt-2">
        {top_drivers.map((driver, idx) => {
          const isUp = driver.direction === "UP";
          const widthPct = Math.min(100, Math.max(8, (Math.abs(driver.impact_rp) / maxImpact) * 100));

          return (
            <div key={idx} className="group">
              <div className="flex items-center justify-between text-[11px] mb-0.5">
                <span className="text-slate-300 font-medium truncate max-w-[260px] flex items-center gap-1">
                  {isUp ? (
                    <ArrowUpRight className="w-3 h-3 text-rose-400 shrink-0" />
                  ) : (
                    <ArrowDownRight className="w-3 h-3 text-emerald-400 shrink-0" />
                  )}
                  {driver.policy_label}
                </span>
                <span
                  className={`font-mono tabular-nums font-semibold text-xs ${
                    isUp ? "text-rose-400" : "text-emerald-400"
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
                      ? "bg-gradient-to-r from-rose-600 to-rose-400 shadow-sm shadow-rose-900"
                      : "bg-gradient-to-r from-emerald-600 to-emerald-400 shadow-sm shadow-emerald-900"
                  }`}
                  style={{ width: `${widthPct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Target Forecast Footer */}
      <div className="mt-3 pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs">
        <span className="text-slate-400 text-[11px] flex items-center gap-1">
          <Info className="w-3 h-3 text-sky-400" />
          Prediksi Akhir (P50):
        </span>
        <span className="font-mono tabular-nums font-bold text-sky-300">
          {formatRupiah(pred_price_p50)}
        </span>
      </div>
    </div>
  );
}

