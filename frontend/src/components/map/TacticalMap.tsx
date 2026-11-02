"use client";

import React, { useEffect, useRef, useState, useMemo } from "react";
import maplibregl from "maplibre-gl";
import { MapboxOverlay } from "@deck.gl/mapbox";
import { GeoJsonLayer, ArcLayer } from "@deck.gl/layers";
import { ProvinceState, CorridorAnomaly, DispatchRoute, Province, formatRupiah, formatTonnage } from "@/lib/api";

interface TacticalMapProps {
  provincesState: ProvinceState[];
  anomalousCorridors: CorridorAnomaly[];
  dispatchRoutes: DispatchRoute[];
  provincesMetadata: Province[];
  selectedRegionId: string | null;
  onSelectRegion: (regionId: string) => void;
}

interface TooltipInfo {
  x: number;
  y: number;
  type: "province" | "corridor" | "dispatch";
  title: string;
  subtitle?: string;
  badge?: string;
  badgeColor?: string;
  details: { label: string; value: string }[];
}

export default function TacticalMap({
  provincesState,
  anomalousCorridors,
  dispatchRoutes,
  provincesMetadata,
  selectedRegionId,
  onSelectRegion,
}: TacticalMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const overlayRef = useRef<MapboxOverlay | null>(null);
  const [geojsonData, setGeojsonData] = useState<any>(null);
  const [tooltip, setTooltip] = useState<TooltipInfo | null>(null);
  const [colorMode, setColorMode] = useState<"risk" | "island">("risk");

  // Map province state for fast lookup
  const stateMap = useMemo(() => {
    const map = new Map<string, ProvinceState>();
    for (const ps of provincesState) {
      map.set(ps.region_id, ps);
    }
    return map;
  }, [provincesState]);

  // Map metadata for centroids
  const metaMap = useMemo(() => {
    const map = new Map<string, Province>();
    for (const p of provincesMetadata) {
      map.set(p.region_id, p);
    }
    return map;
  }, [provincesMetadata]);

  // Load offline GeoJSON
  useEffect(() => {
    fetch("/data/indonesia_38_provinces.geojson")
      .then((res) => res.json())
      .then((data) => setGeojsonData(data))
      .catch((err) => console.error("Gagal memuat GeoJSON 38 Provinsi:", err));
  }, []);

  // Initialize MapLibre
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    // OpenFreeMap Dark Style (Free, Zero Token, No Watermarks, Cloudflare CDN)
    const openFreeMapDark = "https://tiles.openfreemap.org/styles/dark";

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: openFreeMapDark,
      center: [118.0, -2.5], // Centered at Nusantara Axis
      zoom: 4.6,
      minZoom: 3.5,
      maxZoom: 10,
      pitch: 35, // 3D tilt perspective for arcs
      bearing: 0,
      attributionControl: false,
    });

    const overlay = new MapboxOverlay({
      layers: [],
    });

    map.addControl(overlay as any);
    mapRef.current = map;
    overlayRef.current = overlay;

    return () => {
      map.remove();
      mapRef.current = null;
      overlayRef.current = null;
    };
  }, []);

  // Fly to selected region when selectedRegionId changes
  useEffect(() => {
    if (!mapRef.current || !selectedRegionId) return;
    const targetMeta = metaMap.get(selectedRegionId);
    if (targetMeta) {
      mapRef.current.flyTo({
        center: [targetMeta.centroid_lon, targetMeta.centroid_lat],
        zoom: 6.2,
        duration: 1200,
        essential: true,
      });
    }
  }, [selectedRegionId, metaMap]);

  // Update Deck.gl Layers
  useEffect(() => {
    if (!overlayRef.current || !geojsonData) return;

    // Layer 1: 38 Provinces Choropleth
    const choroplethLayer = new GeoJsonLayer({
      id: "provinces-choropleth",
      data: geojsonData,
      pickable: true,
      stroked: true,
      filled: true,
      extruded: false,
      lineWidthUnits: "pixels",
      getFillColor: (f: any) => {
        const rId = f.properties.region_id;
        const meta = metaMap.get(rId);
        const st = stateMap.get(rId);

        // Mode 1: Pewarnaan Berdasarkan Gugus Wilayah Kepulauan
        if (colorMode === "island" && meta) {
          switch (meta.island_group) {
            case "Sumatera":
              return [37, 99, 235, 175]; // Royal Blue
            case "Jawa-Bali":
              return [13, 148, 136, 175]; // Teal Emerald
            case "Nusa Tenggara":
              return [217, 119, 6, 175]; // Amber Ochre
            case "Kalimantan":
              return [16, 185, 129, 175]; // Mint Green
            case "Sulawesi":
              return [147, 51, 234, 175]; // Vivid Violet
            case "Maluku-Papua":
              return [225, 29, 72, 175]; // Rose Crimson
            default:
              return [71, 85, 105, 150];
          }
        }

        // Mode 2: Pewarnaan Berdasarkan Status Risiko Pangan
        if (!st) return [30, 41, 59, 140]; // Slate base

        switch (st.risk_status) {
          case "CRITICAL_DEFICIT":
            return [239, 68, 68, 195]; // Crimson Red
          case "ASYMMETRIC_ANOMALY":
            return [244, 63, 94, 215]; // Rose Magenta
          case "WATCH":
            return [245, 158, 11, 185]; // Amber Warning
          case "SURPLUS_STABLE":
            return [16, 185, 129, 175]; // Emerald Surplus
          default:
            return [30, 41, 59, 150]; // Normal Slate
        }
      },
      getLineColor: (f: any) => {
        const rId = f.properties.region_id;
        if (rId === selectedRegionId) {
          return [56, 189, 248, 255]; // Sky Blue glow
        }
        return [71, 85, 105, 160]; // Crisp Muted border
      },
      getLineWidth: (f: any) => {
        return f.properties.region_id === selectedRegionId ? 3.5 : 1.2;
      },
      updateTriggers: {
        getFillColor: [stateMap, metaMap, colorMode],
        getLineColor: [selectedRegionId],
        getLineWidth: [selectedRegionId],
      },
      onClick: (info: any) => {
        if (info.object && info.object.properties) {
          onSelectRegion(info.object.properties.region_id);
        }
      },
      onHover: (info: any) => {
        if (info.object && info.object.properties) {
          const rId = info.object.properties.region_id;
          const st = stateMap.get(rId);
          const meta = metaMap.get(rId);

          let badgeColor = "bg-slate-700 text-slate-200";
          if (st?.risk_status === "CRITICAL_DEFICIT") badgeColor = "bg-rose-900/80 text-rose-200 border-rose-500";
          else if (st?.risk_status === "ASYMMETRIC_ANOMALY") badgeColor = "bg-pink-900/80 text-pink-200 border-pink-500";
          else if (st?.risk_status === "WATCH") badgeColor = "bg-amber-900/80 text-amber-200 border-amber-500";
          else if (st?.risk_status === "SURPLUS_STABLE") badgeColor = "bg-emerald-900/80 text-emerald-200 border-emerald-500";

          setTooltip({
            x: info.x,
            y: info.y,
            type: "province",
            title: info.object.properties.region_name,
            subtitle: meta ? `${meta.island_group} • ${meta.typology}` : undefined,
            badge: st?.risk_label || "Normal",
            badgeColor,
            details: [
              { label: "Harga Konsumen", value: st ? formatRupiah(st.current_price_cons) : "-" },
              { label: "Prediksi H+7 (P50)", value: st ? formatRupiah(st.pred_price_p50) : "-" },
              { label: "Neraca Stok", value: st ? formatTonnage(st.stock_balance_ton) : "-" },
              { label: "Vegetasi (NDVI)", value: st ? st.ndvi_zonal_mean.toFixed(2) : "-" },
            ],
          });
        } else if (!info.picked) {
          setTooltip((prev) => (prev?.type === "province" ? null : prev));
        }
      },
    });

    // Layer 2: APT Anomalies Arcs (Crimson Red Pulsing Arcs)
    const aptArcs = anomalousCorridors
      .filter((c) => c.is_anomaly)
      .map((c) => {
        const origin = metaMap.get(c.origin_region_id);
        const dest = metaMap.get(c.dest_region_id);
        return {
          ...c,
          originCoord: origin ? [origin.centroid_lon, origin.centroid_lat] : [0, 0],
          destCoord: dest ? [dest.centroid_lon, dest.centroid_lat] : [0, 0],
        };
      })
      .filter((c) => c.originCoord[0] !== 0 && c.destCoord[0] !== 0);

    const aptArcLayer = new ArcLayer({
      id: "apt-anomalies-arc",
      data: aptArcs,
      pickable: true,
      getSourcePosition: (d: any) => d.originCoord,
      getTargetPosition: (d: any) => d.destCoord,
      getSourceColor: [239, 68, 68, 220],
      getTargetColor: [244, 63, 94, 255],
      getWidth: 3.2,
      getHeight: 0.45,
      onHover: (info: any) => {
        if (info.object) {
          const d = info.object;
          setTooltip({
            x: info.x,
            y: info.y,
            type: "corridor",
            title: `Anomali APT: ${d.origin_name} → ${d.dest_name}`,
            subtitle: `Moda: ${d.transport_mode} • Jarak: ${d.distance_km} Km`,
            badge: d.anomaly_type,
            badgeColor: "bg-rose-950 text-rose-300 border border-rose-600",
            details: [
              { label: "Z-Score Asimetri", value: `${d.apt_zscore > 0 ? "+" : ""}${d.apt_zscore.toFixed(2)}σ` },
              { label: "Ekses Margin Monopolistik", value: formatRupiah(d.margin_excess_rp) },
              { label: "Indikasi Pasar", value: "Eksploitasi Margin Pedagang Besar" },
            ],
          });
        } else if (!info.picked) {
          setTooltip((prev) => (prev?.type === "corridor" ? null : prev));
        }
      },
    });

    // Layer 3: Prescriptive Dispatch Routes (Cyan Electric Arcs)
    const dispatchArcs = dispatchRoutes
      .map((r) => {
        const origin = metaMap.get(r.origin_region_id);
        const dest = metaMap.get(r.dest_region_id);
        return {
          ...r,
          originCoord: origin ? [origin.centroid_lon, origin.centroid_lat] : [0, 0],
          destCoord: dest ? [dest.centroid_lon, dest.centroid_lat] : [0, 0],
        };
      })
      .filter((r) => r.originCoord[0] !== 0 && r.destCoord[0] !== 0);

    const dispatchArcLayer = new ArcLayer({
      id: "prescriptive-dispatch-arc",
      data: dispatchArcs,
      pickable: true,
      getSourcePosition: (d: any) => d.originCoord,
      getTargetPosition: (d: any) => d.destCoord,
      getSourceColor: [16, 185, 129, 240], // Emerald Origin
      getTargetColor: [6, 182, 212, 255], // Cyan Electric Destination
      getWidth: (d: any) => Math.max(2.5, Math.min(8, (d.recommended_tonnage / 600) * 5)),
      getHeight: 0.6,
      onHover: (info: any) => {
        if (info.object) {
          const d = info.object;
          setTooltip({
            x: info.x,
            y: info.y,
            type: "dispatch",
            title: `Rute Distribusi: ${d.origin_region_name} → ${d.dest_region_name}`,
            subtitle: `Moda: ${d.transport_mode} • Jarak: ${d.distance_km} Km`,
            badge: "Rekomendasi Preskriptif",
            badgeColor: "bg-cyan-950 text-cyan-300 border border-cyan-500",
            details: [
              { label: "Volume Mobilisasi", value: formatTonnage(d.recommended_tonnage) },
              { label: "Subsidi Dialokasikan", value: formatRupiah(d.total_subsidy_allocated_rp, "") },
              { label: "Subsidi Per Kg", value: formatRupiah(d.unit_subsidy_rp_per_kg) },
              { label: "Estimasi Reduksi Disparitas", value: `-${d.expected_price_drop_pct.toFixed(1)}%` },
            ],
          });
        } else if (!info.picked) {
          setTooltip((prev) => (prev?.type === "dispatch" ? null : prev));
        }
      },
    });

    overlayRef.current.setProps({
      layers: [choroplethLayer, aptArcLayer, dispatchArcLayer],
    });
  }, [geojsonData, stateMap, metaMap, selectedRegionId, anomalousCorridors, dispatchRoutes, colorMode, onSelectRegion]);

  const handleResetCamera = () => {
    if (!mapRef.current) return;
    mapRef.current.flyTo({
      center: [118.0, -2.5],
      zoom: 4.6,
      pitch: 35,
      bearing: 0,
      duration: 1200,
      essential: true,
    });
  };

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#090D16]">
      {/* Map Container */}
      <div ref={mapContainerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Top Floating Tactical Controls */}
      <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
        {/* Toggle Mode Pewarnaan Wilayah */}
        <div className="flex items-center bg-slate-950/85 backdrop-blur-md border border-slate-800 rounded-lg p-1 shadow-2xl text-[11px]">
          <button
            onClick={() => setColorMode("risk")}
            className={`px-2.5 py-1 rounded font-medium transition-all ${
              colorMode === "risk"
                ? "bg-rose-500/20 text-rose-300 border border-rose-500/40 shadow-sm"
                : "text-slate-400 hover:text-slate-200"
            }`}
            title="Warna peta berdasarkan rasio disparitas & HAP pangan"
          >
            Status Risiko
          </button>
          <button
            onClick={() => setColorMode("island")}
            className={`px-2.5 py-1 rounded font-medium transition-all ${
              colorMode === "island"
                ? "bg-sky-500/20 text-sky-300 border border-sky-500/40 shadow-sm"
                : "text-slate-400 hover:text-slate-200"
            }`}
            title="Warna peta berdasarkan 6 gugus kepulauan Indonesia"
          >
            Gugus Wilayah
          </button>
        </div>

        {/* Reset Camera Button */}
        <button
          onClick={handleResetCamera}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-950/85 hover:bg-slate-900 backdrop-blur-md border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-slate-100 rounded-lg shadow-2xl text-[11px] font-medium transition-all"
          title="Kembalikan fokus kamera ke seluruh kepulauan Nusantara"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
          <span>Pusat Nusantara</span>
        </button>
      </div>

      {/* Map Legend Overlay */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-4 px-4 py-2 bg-slate-950/90 backdrop-blur-md border border-slate-800/80 rounded-lg shadow-2xl text-[11px] text-slate-300">
        {colorMode === "risk" ? (
          <>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block shadow-sm"></span>
              <span>Surplus Aman</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-amber-500 inline-block shadow-sm"></span>
              <span>Waspada</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-rose-500 inline-block shadow-sm"></span>
              <span>Defisit Kritis</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-pink-500 inline-block shadow-sm"></span>
              <span>Anomali Asimetri (APT)</span>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-blue-600 inline-block"></span>
              <span>Sumatera</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-teal-500 inline-block"></span>
              <span>Jawa-Bali</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-amber-600 inline-block"></span>
              <span>Nusa Tenggara</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block"></span>
              <span>Kalimantan</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-purple-500 inline-block"></span>
              <span>Sulawesi</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-rose-600 inline-block"></span>
              <span>Maluku-Papua</span>
            </div>
          </>
        )}
        <div className="h-3 w-px bg-slate-700"></div>
        <div className="flex items-center gap-1.5">
          <span className="w-4 h-0.5 bg-rose-500 inline-block shadow-[0_0_6px_rgba(239,68,68,0.8)]"></span>
          <span>Busur Anomali Pasar</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-4 h-0.5 bg-cyan-400 inline-block shadow-[0_0_6px_rgba(6,182,212,0.8)]"></span>
          <span>Busur Intervensi Preskriptif</span>
        </div>
      </div>

      {/* Interactive Tooltip */}
      {tooltip && (
        <div
          className="pointer-events-none absolute z-30 min-w-[240px] max-w-[320px] rounded-lg border border-slate-700/80 bg-slate-950/95 p-3 shadow-2xl backdrop-blur-md transition-all text-xs"
          style={{
            left: Math.min(tooltip.x + 16, window.innerWidth - 340),
            top: Math.min(tooltip.y + 16, window.innerHeight - 200),
          }}
        >
          <div className="flex items-start justify-between gap-2 mb-1.5 border-b border-slate-800/80 pb-1.5">
            <div>
              <div className="font-semibold text-slate-100 text-[13px]">{tooltip.title}</div>
              {tooltip.subtitle && <div className="text-[10px] text-slate-400">{tooltip.subtitle}</div>}
            </div>
            {tooltip.badge && (
              <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium border ${tooltip.badgeColor}`}>
                {tooltip.badge}
              </span>
            )}
          </div>
          <div className="space-y-1">
            {tooltip.details.map((d, i) => (
              <div key={i} className="flex justify-between items-center text-[11px]">
                <span className="text-slate-400">{d.label}:</span>
                <span className="font-mono tabular-nums font-medium text-slate-200">{d.value}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

