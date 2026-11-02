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
  const [arcFilter, setArcFilter] = useState<"top8" | "apt" | "prescriptive">("top8");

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

  // Initialize MapLibre with strict camera lock to Indonesian archipelago
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    // OpenFreeMap Dark Style (Free, Zero Token, No Watermarks, Cloudflare CDN)
    const openFreeMapDark = "https://tiles.openfreemap.org/styles/dark";

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: openFreeMapDark,
      center: [118.0, -2.4], // Kunci pusat kepulauan Indonesia
      zoom: 4.8,
      minZoom: 4.2,
      maxZoom: 10,
      maxBounds: [
        [94.0, -11.5], // Barat Daya (Samudera Hindia / Sabang)
        [142.0, 6.5],  // Timur Laut (Laut Natuna / Merauke)
      ],
      pitch: 30, // Sudut pandang taktis elegan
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

    // Layer 1: 38 Provinces Choropleth (Matte Transparent: 0.35 normal, 0.55 selected)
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
        const isSelected = rId === selectedRegionId;
        const alpha = isSelected ? 140 : 89; // 0.55 saat dipilih, 0.35 normal (matte transparan)

        // Mode 1: Pewarnaan Berdasarkan Gugus Wilayah Kepulauan
        if (colorMode === "island" && meta) {
          switch (meta.island_group) {
            case "Sumatera":
              return [37, 99, 235, alpha];
            case "Jawa-Bali":
              return [13, 148, 136, alpha];
            case "Nusa Tenggara":
              return [217, 119, 6, alpha];
            case "Kalimantan":
              return [16, 185, 129, alpha];
            case "Sulawesi":
              return [147, 51, 234, alpha];
            case "Maluku-Papua":
              return [225, 29, 72, alpha];
            default:
              return [71, 85, 105, alpha];
          }
        }

        // Mode 2: Pewarnaan Berdasarkan 3 Kategori Status Risiko Pangan
        if (!st) return [30, 41, 59, alpha];

        switch (st.risk_status) {
          case "CRITICAL_DEFICIT":
            return [239, 68, 68, alpha]; // Coral Red (#EF4444)
          case "ASYMMETRIC_ANOMALY":
            return [244, 63, 94, alpha]; // Rose Coral
          case "WATCH":
            return [245, 158, 11, alpha]; // Amber Warning (#F59E0B)
          case "SURPLUS_STABLE":
          case "NORMAL":
            return [16, 185, 129, alpha]; // Institutional Emerald (#10B981)
          default:
            return [16, 185, 129, alpha];
        }
      },
      getLineColor: (f: any) => {
        const rId = f.properties.region_id;
        if (rId === selectedRegionId) {
          return [56, 189, 248, 255]; // Sky Blue glow seleksi
        }
        return [255, 255, 255, 50]; // 1px solid rgba(255,255,255,0.2)
      },
      getLineWidth: (f: any) => {
        return f.properties.region_id === selectedRegionId ? 2.5 : 1.0;
      },
      updateTriggers: {
        getFillColor: [stateMap, metaMap, colorMode, selectedRegionId],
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

          let badgeColor = "bg-slate-700 text-slate-200 border-slate-600";
          if (st?.risk_status === "CRITICAL_DEFICIT" || st?.risk_status === "ASYMMETRIC_ANOMALY") {
            badgeColor = "bg-red-500/20 text-red-400 border border-red-500/40";
          } else if (st?.risk_status === "WATCH") {
            badgeColor = "bg-amber-500/20 text-amber-400 border border-amber-500/40";
          } else if (st?.risk_status === "SURPLUS_STABLE" || st?.risk_status === "NORMAL") {
            badgeColor = "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40";
          }

          setTooltip({
            x: info.x,
            y: info.y,
            type: "province",
            title: info.object.properties.region_name,
            subtitle: meta ? `${meta.island_group} • ${meta.typology}` : undefined,
            badge: st?.risk_label || "Surplus Aman",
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

    // Layer 2: Filter Busur Geospasial (Top 8, APT Anomali, atau Rute Operasi Pasar Preskriptif)
    const layers: any[] = [choroplethLayer];

    // Busur 1: Anomali Pasar (APT) - Merah Koral dengan lebar 1.5 - 3.0px
    if (arcFilter === "apt" || arcFilter === "top8") {
      const aptArcs = anomalousCorridors
        .filter((c) => c.is_anomaly)
        .slice(0, arcFilter === "top8" ? 4 : 20)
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

      if (aptArcs.length > 0) {
        layers.push(
          new ArcLayer({
            id: "apt-anomalies-arc",
            data: aptArcs,
            pickable: true,
            getSourcePosition: (d: any) => d.originCoord,
            getTargetPosition: (d: any) => d.destCoord,
            getSourceColor: [239, 68, 68, 190],
            getTargetColor: [244, 63, 94, 230],
            getWidth: 2.2,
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
                  badge: d.anomaly_type || "Anomali Margin",
                  badgeColor: "bg-red-500/20 text-red-400 border border-red-500/40",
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
          })
        );
      }
    }

    // Busur 2: Rute Operasi Pasar Preskriptif (HiGHS) - Emerald ke Sky Blue
    if (arcFilter === "prescriptive" || arcFilter === "top8") {
      const maxRoutes = arcFilter === "top8" ? 4 : 12;
      const dispatchArcs = dispatchRoutes
        .slice(0, maxRoutes)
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

      if (dispatchArcs.length > 0) {
        layers.push(
          new ArcLayer({
            id: "prescriptive-dispatch-arc",
            data: dispatchArcs,
            pickable: true,
            getSourcePosition: (d: any) => d.originCoord,
            getTargetPosition: (d: any) => d.destCoord,
            getSourceColor: [16, 185, 129, 210], // Institutional Emerald Origin
            getTargetColor: [56, 189, 248, 240], // Muted Sky Blue Destination
            getWidth: (d: any) => Math.max(1.8, Math.min(3.5, (d.recommended_tonnage / 400) * 3)),
            getHeight: 0.55,
            onHover: (info: any) => {
              if (info.object) {
                const d = info.object;
                setTooltip({
                  x: info.x,
                  y: info.y,
                  type: "dispatch",
                  title: `Rute Fasilitasi: ${d.origin_region_name} → ${d.dest_region_name}`,
                  subtitle: `Moda: ${d.transport_mode} • Jarak: ${d.distance_km} Km`,
                  badge: "FDP Preskriptif",
                  badgeColor: "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40",
                  details: [
                    { label: "Volume Mobilisasi", value: formatTonnage(d.recommended_tonnage) },
                    { label: "Subsidi SOA", value: formatRupiah(d.total_subsidy_allocated_rp, "") },
                    { label: "Subsidi Per Kg", value: formatRupiah(d.unit_subsidy_rp_per_kg) },
                    { label: "Estimasi Reduksi Disparitas", value: `-${d.expected_price_drop_pct.toFixed(1)}%` },
                  ],
                });
              } else if (!info.picked) {
                setTooltip((prev) => (prev?.type === "dispatch" ? null : prev));
              }
            },
          })
        );
      }
    }

    overlayRef.current.setProps({ layers });
  }, [
    geojsonData,
    stateMap,
    metaMap,
    selectedRegionId,
    anomalousCorridors,
    dispatchRoutes,
    colorMode,
    arcFilter,
    onSelectRegion,
  ]);

  const handleResetCamera = () => {
    if (!mapRef.current) return;
    mapRef.current.flyTo({
      center: [118.0, -2.4],
      zoom: 4.8,
      pitch: 30,
      bearing: 0,
      duration: 1200,
      essential: true,
    });
  };

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#090D16]">
      {/* Map Container */}
      <div ref={mapContainerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Top Center Segmented Arc Filter (Issue 2) */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 flex items-center bg-slate-950/90 backdrop-blur-md border border-slate-800/80 rounded-lg p-1 shadow-2xl text-[11px]">
        <div className="px-3 py-1 text-[10.5px] font-medium text-slate-400 flex items-center gap-1.5 border-r border-slate-800 pr-3 mr-1">
          <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
          <span>Cakupan Nasional: 38 Prov & 24 Koridor</span>
        </div>
        <button
          onClick={() => setArcFilter("top8")}
          className={`px-3 py-1 rounded font-medium transition-all ${
            arcFilter === "top8"
              ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm"
              : "text-slate-400 hover:text-slate-200"
          }`}
          title="Tampilkan koridor logistik perdagangan pangan prioritas"
        >
          Koridor Prioritas (Top 8)
        </button>
        <button
          onClick={() => setArcFilter("apt")}
          className={`px-3 py-1 rounded font-medium transition-all ${
            arcFilter === "apt"
              ? "bg-red-500/20 text-red-300 border border-red-500/40 shadow-sm"
              : "text-slate-400 hover:text-slate-200"
          }`}
          title="Tampilkan jalur transmisi harga dengan asimetri monopolistik"
        >
          Busur Anomali Pasar (APT)
        </button>
        <button
          onClick={() => setArcFilter("prescriptive")}
          className={`px-3 py-1 rounded font-medium transition-all ${
            arcFilter === "prescriptive"
              ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm"
              : "text-slate-400 hover:text-slate-200"
          }`}
          title="Tampilkan rute intervensi Fasilitasi Distribusi Pangan hasil solver"
        >
          Rute Operasi Pasar (HiGHS)
        </button>
      </div>

      {/* Top Right Controls (Island Group & Camera Reset) */}
      <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
        <div className="flex items-center bg-slate-950/85 backdrop-blur-md border border-slate-800 rounded-lg p-1 shadow-2xl text-[11px]">
          <button
            onClick={() => setColorMode("risk")}
            className={`px-2.5 py-1 rounded font-medium transition-all ${
              colorMode === "risk"
                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm"
                : "text-slate-400 hover:text-slate-200"
            }`}
            title="Warna peta berdasarkan status risiko 3 kategori Bapanas"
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

        <button
          onClick={handleResetCamera}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-950/85 hover:bg-slate-900 backdrop-blur-md border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-slate-100 rounded-lg shadow-2xl text-[11px] font-medium transition-all"
          title="Kembalikan fokus kamera ke kepulauan Nusantara"
        >
          <svg className="w-3.5 h-3.5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
          <span>Pusat Nusantara</span>
        </button>
      </div>

      {/* Map Legend Overlay: One Clean Horizontal Row (Issue 10) */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-5 whitespace-nowrap px-4 py-2 bg-slate-950/90 backdrop-blur-md border border-slate-800/80 rounded-lg shadow-2xl text-[11px] text-slate-300">
        {colorMode === "risk" ? (
          <>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block shadow-sm"></span>
              <span>Surplus Aman (13)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-amber-500 inline-block shadow-sm"></span>
              <span>Waspada Gejolak (14)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-red-500 inline-block shadow-sm"></span>
              <span>Defisit Kritis (11)</span>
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
        <div className="h-3.5 w-px bg-slate-700"></div>
        <div className="flex items-center gap-1.5">
          <span className="w-4 h-0.5 bg-red-500 inline-block shadow-[0_0_6px_rgba(239,68,68,0.8)]"></span>
          <span>Busur Anomali Pasar (APT)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-4 h-0.5 bg-emerald-400 inline-block shadow-[0_0_6px_rgba(16,185,129,0.8)]"></span>
          <span>Rute Operasi Pasar (HiGHS)</span>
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
