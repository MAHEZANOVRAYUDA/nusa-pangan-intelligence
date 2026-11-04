"use client";

import React, { useEffect, useState, useCallback } from "react";
import dynamic from "next/dynamic";
import {
  Commodity,
  Province,
  TradeCorridor,
  NationalSummary,
  ProvinceState,
  CorridorAnomaly,
  RegionDetailResponse,
  OptimizationResponse,
  DispatchRoute,
  SyncStatusResponse,
  fetchMetadata,
  fetchSpatioTemporalState,
  fetchRegionExplainability,
  fetchSyncStatus,
} from "@/lib/api";
import LeftMacroPanel from "@/components/hud/LeftMacroPanel";
import RightPolicyPanel from "@/components/hud/RightPolicyPanel";
import DataLineageModal from "@/components/hud/DataLineageModal";
import { ChevronRight, ChevronLeft } from "lucide-react";

// Dynamically import TacticalMap with ssr: false to avoid WebGL / window SSR errors
const TacticalMap = dynamic(() => import("@/components/map/TacticalMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex flex-col items-center justify-center bg-[#090D16] text-slate-500 text-xs">
      <div className="w-8 h-8 border-2 border-sky-500 border-t-transparent rounded-full animate-spin mb-3"></div>
      <div>Memuat Kanvas WebGIS Spasio-Temporal 38 Provinsi...</div>
    </div>
  ),
});

export default function NusaPanganDashboard() {
  // Core Selection States
  const [selectedCommodityId, setSelectedCommodityId] = useState<string>("cabai_merah");
  const [horizonDays, setHorizonDays] = useState<number>(7);
  const [selectedRegionId, setSelectedRegionId] = useState<string | null>("31"); // Default DKI Jakarta

  // Data Store States
  const [commodities, setCommodities] = useState<Commodity[]>([]);
  const [provincesMetadata, setProvincesMetadata] = useState<Province[]>([]);
  const [corridors, setCorridors] = useState<TradeCorridor[]>([]);

  const [nationalSummary, setNationalSummary] = useState<NationalSummary | null>(null);
  const [provincesState, setProvincesState] = useState<ProvinceState[]>([]);
  const [anomalousCorridors, setAnomalousCorridors] = useState<CorridorAnomaly[]>([]);

  const [regionDetail, setRegionDetail] = useState<RegionDetailResponse | null>(null);
  const [optimizationResult, setOptimizationResult] = useState<OptimizationResponse | null>(null);
  const [dispatchRoutes, setDispatchRoutes] = useState<DispatchRoute[]>([]);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Responsive Drawer & Persona Mode States
  const [isLeftOpen, setIsLeftOpen] = useState<boolean>(true);
  const [isRightOpen, setIsRightOpen] = useState<boolean>(true);
  const [personaMode, setPersonaMode] = useState<"executive" | "analyst">("executive");
  const [isLineageModalOpen, setIsLineageModalOpen] = useState<boolean>(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatusResponse | null>(null);

  // 1. Initial Load: Metadata & Realtime Sync Status
  useEffect(() => {
    async function initMetadata() {
      try {
        const meta = await fetchMetadata();
        setCommodities(meta.commodities);
        setProvincesMetadata(meta.provinces);
        setCorridors(meta.corridors);
      } catch (err: any) {
        console.error("Gagal inisialisasi metadata:", err);
        setErrorMsg("Gagal terhubung ke backend NUSA-PANGAN. Pastikan server FastAPI aktif di port 8000.");
      }
    }
    initMetadata();

    fetchSyncStatus()
      .then(setSyncStatus)
      .catch((err) => console.error("Gagal inisialisasi sync status:", err));
  }, []);

  // 2. Load Spatio-Temporal State when Commodity or Horizon changes
  const loadState = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await fetchSpatioTemporalState(selectedCommodityId, horizonDays);
      setNationalSummary(data.national_summary);
      setProvincesState(data.provinces_state);
      setAnomalousCorridors(data.anomalous_corridors);

      // If no region is currently selected or current selection is not in list, select the first critical one
      if (!selectedRegionId && data.provinces_state.length > 0) {
        const critical = data.provinces_state.find((p) => p.risk_status === "CRITICAL_DEFICIT");
        setSelectedRegionId(critical ? critical.region_id : data.provinces_state[0].region_id);
      }
    } catch (err: any) {
      console.error("Gagal memuat status spasio-temporal:", err);
    } finally {
      setIsLoading(false);
    }
  }, [selectedCommodityId, horizonDays, selectedRegionId]);

  useEffect(() => {
    loadState();
  }, [loadState]);

  // 3. Load Region Detail & SHAP Explainability when selectedRegionId, commodity, or horizon changes
  useEffect(() => {
    if (!selectedRegionId) return;

    async function loadRegion() {
      try {
        const detail = await fetchRegionExplainability(selectedRegionId!, selectedCommodityId, horizonDays);
        setRegionDetail(detail);
      } catch (err: any) {
        console.error("Gagal memuat detail wilayah:", err);
      }
    }
    loadRegion();
  }, [selectedRegionId, selectedCommodityId, horizonDays]);

  // Handler when solver completes
  const handleOptimizationSuccess = (result: OptimizationResponse) => {
    setOptimizationResult(result);
    setDispatchRoutes(result.dispatch_routes);
  };

  const selectedProvinceState =
    provincesState.find((p) => p.region_id === selectedRegionId) || null;

  return (
    <main className="relative w-screen h-screen overflow-hidden flex bg-[#090D16] text-slate-100 select-none">
      {/* Fallback Connection Error Alert */}
      {errorMsg && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 bg-rose-950/90 border border-rose-600/80 text-rose-200 px-4 py-2 rounded-lg text-xs shadow-2xl backdrop-blur-md flex items-center gap-3">
          <span>{errorMsg}</span>
          <button
            onClick={() => window.location.reload()}
            className="px-2 py-0.5 bg-rose-600 hover:bg-rose-500 text-white rounded font-medium"
          >
            Muat Ulang
          </button>
        </div>
      )}

      {/* Floating Re-Open Button for Left Panel */}
      {!isLeftOpen && (
        <button
          onClick={() => setIsLeftOpen(true)}
          className="absolute top-4 left-4 z-30 px-3 py-2 rounded-lg bg-slate-950/90 hover:bg-slate-900 border border-slate-800 hover:border-emerald-500/50 text-slate-300 hover:text-emerald-300 shadow-2xl backdrop-blur-md flex items-center gap-1.5 text-xs font-semibold transition-all cursor-pointer"
          title="Buka Panel Intelijen Makro"
        >
          <ChevronRight className="w-4 h-4 text-emerald-400" />
          <span className="hidden sm:inline">Panel Makro</span>
        </button>
      )}

      {/* Floating Re-Open Button for Right Panel */}
      {!isRightOpen && (
        <button
          onClick={() => setIsRightOpen(true)}
          className="absolute top-4 right-4 z-30 px-3 py-2 rounded-lg bg-slate-950/90 hover:bg-slate-900 border border-slate-800 hover:border-sky-500/50 text-slate-300 hover:text-sky-300 shadow-2xl backdrop-blur-md flex items-center gap-1.5 text-xs font-semibold transition-all cursor-pointer"
          title="Buka Panel Kebijakan & Simulator"
        >
          <span className="hidden sm:inline">Panel Kebijakan</span>
          <ChevronLeft className="w-4 h-4 text-sky-400" />
        </button>
      )}

      {/* Left Macro HUD Panel */}
      <LeftMacroPanel
        commodities={commodities}
        selectedCommodityId={selectedCommodityId}
        onSelectCommodity={(id) => setSelectedCommodityId(id)}
        horizonDays={horizonDays}
        onSelectHorizon={(h) => setHorizonDays(h)}
        nationalSummary={nationalSummary}
        provincesState={provincesState}
        selectedRegionId={selectedRegionId}
        onSelectRegion={(id) => setSelectedRegionId(id)}
        regionDetail={regionDetail}
        onRefreshData={() => {
          loadState();
          fetchSyncStatus().then(setSyncStatus).catch(console.error);
        }}
        isOpen={isLeftOpen}
        onToggleCollapse={() => setIsLeftOpen(false)}
        personaMode={personaMode}
        onTogglePersona={(mode) => setPersonaMode(mode)}
        onOpenLineageModal={() => setIsLineageModalOpen(true)}
      />

      {/* Center Interactive WebGIS Deck.gl & MapLibre Canvas */}
      <div className="flex-1 h-full relative">
        <TacticalMap
          provincesState={provincesState}
          anomalousCorridors={anomalousCorridors}
          dispatchRoutes={dispatchRoutes}
          provincesMetadata={provincesMetadata}
          selectedRegionId={selectedRegionId}
          onSelectRegion={(id) => setSelectedRegionId(id)}
          horizonDays={horizonDays}
        />
      </div>

      {/* Right Prescriptive & Policy Explainer Panel */}
      <RightPolicyPanel
        selectedCommodityId={selectedCommodityId}
        horizonDays={horizonDays}
        regionDetail={regionDetail}
        selectedProvinceState={selectedProvinceState}
        optimizationResult={optimizationResult}
        onOptimizationSuccess={handleOptimizationSuccess}
        isOpen={isRightOpen}
        onToggleCollapse={() => setIsRightOpen(false)}
        personaMode={personaMode}
      />

      {/* Data Lineage & Scientific Provenance Modal */}
      <DataLineageModal
        isOpen={isLineageModalOpen}
        onClose={() => setIsLineageModalOpen(false)}
        syncSource={syncStatus?.sync_source}
        lastSyncedAt={syncStatus?.last_sync_timestamp}
      />
    </main>
  );
}
