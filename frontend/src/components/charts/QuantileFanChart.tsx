"use client";

import React from "react";
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  CartesianGrid,
} from "recharts";
import { RegionDetailResponse, formatRupiah } from "@/lib/api";

interface QuantileFanChartProps {
  regionDetail: RegionDetailResponse | null;
  commodityName: string;
}

export default function QuantileFanChart({ regionDetail, commodityName }: QuantileFanChartProps) {
  if (!regionDetail) {
    return (
      <div className="h-48 w-full flex items-center justify-center border border-slate-800/80 bg-slate-900/40 rounded-lg text-xs text-slate-500">
        Pilih provinsi pada peta untuk melihat kurva probabilistik harga
      </div>
    );
  }

  const { history_series, forecast_curve, region_name } = regionDetail;
  const hetRef = history_series.het_hap_reference || 55000;

  // Build chart dataset combining history (last 14 days) and forecast (horizons H+1..H+14)
  const chartData: any[] = [];

  // Recent history
  const histLen = history_series.dates.length;
  const histStart = Math.max(0, histLen - 14);

  for (let i = histStart; i < histLen; i++) {
    const rawDate = history_series.dates[i];
    const dateLabel = rawDate ? rawDate.slice(5) : `D-${histLen - i}`;
    chartData.push({
      date: dateLabel,
      actualConsumer: history_series.price_consumer[i],
      actualProducer: history_series.price_producer[i],
      p10: undefined,
      p50: undefined,
      p90: undefined,
      fanSpread: undefined,
      isForecast: false,
    });
  }

  // Anchor the last historical point to forecast start so lines connect seamlessly
  if (chartData.length > 0 && forecast_curve.horizons.length > 0) {
    const lastHist = chartData[chartData.length - 1];
    lastHist.p50 = lastHist.actualConsumer;
  }

  // Forecast points
  for (let j = 0; j < forecast_curve.horizons.length; j++) {
    const h = forecast_curve.horizons[j];
    const p10 = forecast_curve.pred_price_p10[j];
    const p50 = forecast_curve.pred_price_p50[j];
    const p90 = forecast_curve.pred_price_p90[j];
    const rawDate = forecast_curve.dates[j];
    const dateLabel = rawDate ? rawDate.slice(5) : `H+${h}`;

    chartData.push({
      date: dateLabel,
      actualConsumer: undefined,
      actualProducer: undefined,
      p10,
      p50,
      p90,
      fanSpread: [p10, p90], // For area range
      isForecast: true,
    });
  }

  return (
    <div className="w-full rounded-lg border border-slate-800/80 bg-slate-950/60 p-3 backdrop-blur-sm">
      <div className="flex items-center justify-between mb-2">
        <div>
          <div className="text-xs font-semibold text-slate-200">
            Proyeksi Probabilistik ST-GCN: {region_name}
          </div>
          <div className="text-[10px] text-slate-400">
            {commodityName} • Fan Chart Kuantil (P10 - P50 - P90)
          </div>
        </div>
        <div className="flex items-center gap-3 text-[10px]">
          <span className="flex items-center gap-1 text-slate-300">
            <span className="w-2 h-0.5 bg-sky-400 inline-block"></span> Historis
          </span>
          <span className="flex items-center gap-1 text-emerald-400">
            <span className="w-2 h-0.5 bg-emerald-400 inline-block"></span> P50 Median
          </span>
          <span className="flex items-center gap-1 text-amber-400">
            <span className="w-2 h-2 bg-amber-500/20 border border-amber-500/60 inline-block"></span> Pita Risiko P10-P90
          </span>
        </div>
      </div>

      <div className="h-44 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
            <XAxis
              dataKey="date"
              stroke="#64748b"
              fontSize={10}
              tickLine={false}
              axisLine={{ stroke: "#334155" }}
            />
            <YAxis
              stroke="#64748b"
              fontSize={10}
              tickLine={false}
              axisLine={{ stroke: "#334155" }}
              tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
              domain={["auto", "auto"]}
            />
            <Tooltip
              content={({ active, payload, label }) => {
                if (!active || !payload || !payload.length) return null;
                const d = payload[0].payload;
                return (
                  <div className="rounded-lg border border-slate-700 bg-slate-900/95 p-2 shadow-xl text-[11px] backdrop-blur-md">
                    <div className="font-semibold text-slate-200 border-b border-slate-800 pb-1 mb-1">
                      {d.isForecast ? `Proyeksi Tanggal: ${label}` : `Data Riil: ${label}`}
                    </div>
                    {d.actualConsumer !== undefined && (
                      <div className="flex justify-between gap-4 text-sky-400">
                        <span>Harga Konsumen:</span>
                        <span className="font-mono tabular-nums font-semibold">
                          {formatRupiah(d.actualConsumer)}
                        </span>
                      </div>
                    )}
                    {d.actualProducer !== undefined && (
                      <div className="flex justify-between gap-4 text-slate-400">
                        <span>Harga Produsen:</span>
                        <span className="font-mono tabular-nums">{formatRupiah(d.actualProducer)}</span>
                      </div>
                    )}
                    {d.p50 !== undefined && (
                      <div className="flex justify-between gap-4 text-emerald-400 font-semibold">
                        <span>Ekspektasi (P50):</span>
                        <span className="font-mono tabular-nums">{formatRupiah(d.p50)}</span>
                      </div>
                    )}
                    {d.p90 !== undefined && (
                      <div className="flex justify-between gap-4 text-rose-400">
                        <span>Batas Atas (P90):</span>
                        <span className="font-mono tabular-nums">{formatRupiah(d.p90)}</span>
                      </div>
                    )}
                    {d.p10 !== undefined && (
                      <div className="flex justify-between gap-4 text-amber-400">
                        <span>Batas Bawah (P10):</span>
                        <span className="font-mono tabular-nums">{formatRupiah(d.p10)}</span>
                      </div>
                    )}
                  </div>
                );
              }}
            />

            {/* HAP Reference Line */}
            <ReferenceLine
              y={hetRef}
              stroke="#ef4444"
              strokeDasharray="4 4"
              strokeWidth={1.5}
              label={{
                value: `HAP: ${(hetRef / 1000).toFixed(0)}k`,
                fill: "#ef4444",
                fontSize: 9,
                position: "insideTopLeft",
              }}
            />

            {/* Historical consumer price line */}
            <Line
              type="monotone"
              dataKey="actualConsumer"
              stroke="#38bdf8"
              strokeWidth={2}
              dot={{ r: 2.5, fill: "#38bdf8" }}
              isAnimationActive={false}
            />

            {/* Uncertainty Fan Area (P10 - P90) */}
            <Area
              type="monotone"
              dataKey="p90"
              stroke="#f59e0b"
              strokeWidth={1}
              strokeDasharray="2 2"
              fill="#f59e0b"
              fillOpacity={0.15}
              isAnimationActive={false}
            />
            <Area
              type="monotone"
              dataKey="p10"
              stroke="#f59e0b"
              strokeWidth={1}
              strokeDasharray="2 2"
              fill="#090d16"
              fillOpacity={1}
              isAnimationActive={false}
            />

            {/* Forecast median P50 line */}
            <Line
              type="monotone"
              dataKey="p50"
              stroke="#10b981"
              strokeWidth={2.5}
              strokeDasharray="4 2"
              dot={{ r: 3, fill: "#10b981" }}
              isAnimationActive={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

