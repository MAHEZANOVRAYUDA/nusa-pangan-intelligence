/**
 * NUSA-PANGAN API Client & Utility Functions.
 * Terkoneksi dengan FastAPI Backend (http://localhost:8000/api/v1).
 */

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  (typeof window !== "undefined" ? "/api/v1" : "http://127.0.0.1:8000/api/v1");

// -------------------------------------------------------------------------
// TypeScript Interfaces
// -------------------------------------------------------------------------
export interface Commodity {
  commodity_id: string;
  commodity_name: string;
  unit: string;
  het_hap_reference: number;
  perishability_factor: number;
  inflation_weight: number;
  description: string;
}

export interface Province {
  region_id: string;
  region_name: string;
  region_level: string;
  island_group: string;
  centroid_lat: number;
  centroid_lon: number;
  h3_center_index: string;
  population: number;
  agri_land_area_ha: number;
  typology: "SURPLUS_PRODUCER" | "TRANSIT_HUB" | "CONSUMPTION_DEFICIT";
}

export interface TradeCorridor {
  corridor_id: string;
  origin_region_id: string;
  dest_region_id: string;
  transport_mode: string;
  distance_km: number;
  mean_transit_hours: number;
  slope_roughness_index: number;
  base_cost_rp_per_ton_km: number;
  max_capacity_ton_per_day: number;
  historical_flow_weight: number;
}

export interface MetadataResponse {
  commodities: Commodity[];
  provinces: Province[];
  corridors: TradeCorridor[];
}

export interface NationalSummary {
  commodity_id: string;
  commodity_name: string;
  national_mean_price: number;
  national_mean_price_formatted: string;
  het_hap_reference: number;
  het_hap_reference_formatted: string;
  model_accuracy_wmape: number;
  disparity_cv_pct: number;
  critical_deficit_count: number;
  watch_count: number;
  surplus_count: number;
  total_anomalies_count: number;
}

export interface ProvinceState {
  region_id: string;
  region_name: string;
  island_group: string;
  centroid_lat: number;
  centroid_lon: number;
  current_price_cons: number;
  current_price_prod: number;
  pred_price_p10: number;
  pred_price_p50: number;
  pred_price_p90: number;
  risk_status: "SURPLUS_STABLE" | "NORMAL" | "WATCH" | "CRITICAL_DEFICIT" | "ASYMMETRIC_ANOMALY";
  risk_label: string;
  stock_balance_ton: number;
  ndvi_zonal_mean: number;
  rainfall_mm: number;
}

export interface CorridorAnomaly {
  corridor_id: string;
  origin_region_id: string;
  origin_name: string;
  dest_region_id: string;
  dest_name: string;
  transport_mode: string;
  distance_km: number;
  apt_zscore: number;
  margin_excess_rp: number;
  is_anomaly: boolean;
  anomaly_type: string;
}

export interface SpatioTemporalStateResponse {
  commodity_id: string;
  horizon_days: number;
  target_date: string;
  national_summary: NationalSummary;
  provinces_state: ProvinceState[];
  anomalous_corridors: CorridorAnomaly[];
}

export interface HistorySeries {
  dates: string[];
  price_consumer: number[];
  price_producer: number[];
  het_hap_reference: number;
}

export interface ForecastCurve {
  horizons: number[];
  dates: string[];
  pred_price_p10: number[];
  pred_price_p50: number[];
  pred_price_p90: number[];
}

export interface ShapDriver {
  feature_key: string;
  policy_label: string;
  impact_rp: number;
  formatted_impact: string;
  direction: "UP" | "DOWN";
  feature_value: number;
}

export interface ShapExplanation {
  region_id: string;
  commodity_id: string;
  obs_date: string;
  pred_price_p50: number;
  base_price_p50: number;
  top_drivers: ShapDriver[];
}

export interface RegionDetailResponse {
  region_id: string;
  region_name: string;
  island_group: string;
  typology: string;
  history_series: HistorySeries;
  forecast_curve: ForecastCurve;
  shap_explanation: ShapExplanation;
}

export interface SolveScenarioPayload {
  commodity_id: string;
  horizon_days: number;
  max_subsidy_budget_rp: number;
  subsidy_rate_pct: number;
  disrupted_corridor_ids: string[];
  supply_shock_by_region: Record<string, number>;
}

export interface DispatchRoute {
  corridor_id: string;
  origin_region_id: string;
  origin_region_name: string;
  dest_region_id: string;
  dest_region_name: string;
  transport_mode: string;
  distance_km: number;
  recommended_tonnage: number;
  unit_logistics_cost_rp_per_kg: number;
  unit_subsidy_rp_per_kg: number;
  total_normal_logistics_cost_rp: number;
  total_subsidy_allocated_rp: number;
  total_effective_cost_rp: number;
  expected_price_drop_pct: number;
}

export interface OptimizationResponse {
  commodity_id: string;
  solver_status: string;
  solve_time_ms: number;
  total_tonnage_mobilized: number;
  total_subsidy_spent_rp: number;
  total_normal_logistics_cost_rp: number;
  total_effective_cost_rp: number;
  cost_savings_rp: number;
  cost_efficiency_pct: number;
  budget_utilization_pct: number;
  disparity_cv_before: number;
  disparity_cv_after: number;
  cv_reduction_pct: number;
  dispatch_routes: DispatchRoute[];
  executive_narrative: string;
}

// -------------------------------------------------------------------------
// Formatting Helpers (Standard Bahasa Indonesia)
// -------------------------------------------------------------------------
export function formatRupiah(amount: number, unit = "/Kg"): string {
  const rounded = Math.round(amount);
  const formatted = rounded.toLocaleString("id-ID");
  return `Rp ${formatted}${unit}`;
}

export function formatRupiahWords(amount: number): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? "-" : "";
  if (abs >= 1_000_000_000_000) {
    const v = (abs / 1_000_000_000_000).toLocaleString("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return `${sign}Rp ${v} Triliun`;
  } else if (abs >= 1_000_000_000) {
    const v = (abs / 1_000_000_000).toLocaleString("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return `${sign}Rp ${v} Miliar`;
  } else if (abs >= 1_000_000) {
    const v = (abs / 1_000_000).toLocaleString("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return `${sign}Rp ${v} Juta`;
  }
  return `${sign}Rp ${Math.round(abs).toLocaleString("id-ID")}`;
}

export function formatTonnage(ton: number): string {
  const v = ton.toLocaleString("id-ID", { maximumFractionDigits: 1 });
  return `${v} Ton`;
}

export function formatPercent(val: number, decimals = 1): string {
  const v = val.toLocaleString("id-ID", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  return `${v}%`;
}

export function formatTypology(typology?: string): string {
  if (!typology) return "";
  switch (typology) {
    case "SURPLUS_PRODUCER":
      return "Produsen Surplus";
    case "CONSUMPTION_DEFICIT":
      return "Konsumen Defisit";
    case "TRANSIT_HUB":
      return "Hub Transit Logistik";
    default:
      return typology;
  }
}

// -------------------------------------------------------------------------
// Fetcher Functions
// -------------------------------------------------------------------------
export async function fetchMetadata(): Promise<MetadataResponse> {
  const res = await fetch(`${API_BASE_URL}/metadata/commodities-and-regions`);
  if (!res.ok) throw new Error("Gagal mengambil metadata komoditas dan wilayah");
  return res.json();
}

export async function fetchSpatioTemporalState(
  commodityId = "cabai_merah",
  horizonDays = 7,
  targetDate?: string
): Promise<SpatioTemporalStateResponse> {
  const params = new URLSearchParams({
    commodity_id: commodityId,
    horizon_days: horizonDays.toString(),
  });
  if (targetDate) params.append("target_date", targetDate);

  const res = await fetch(`${API_BASE_URL}/analytics/spatio-temporal-state?${params.toString()}`);
  if (!res.ok) throw new Error("Gagal mengambil status analitik spasio-temporal");
  return res.json();
}

export async function fetchRegionExplainability(
  regionId: string,
  commodityId = "cabai_merah",
  horizonDays = 7
): Promise<RegionDetailResponse> {
  const params = new URLSearchParams({
    commodity_id: commodityId,
    horizon_days: horizonDays.toString(),
  });
  const res = await fetch(`${API_BASE_URL}/explainability/region/${regionId}?${params.toString()}`);
  if (!res.ok) throw new Error(`Gagal mengambil detail wilayah ${regionId}`);
  return res.json();
}

export async function solvePrescriptiveMarketOperation(
  payload: SolveScenarioPayload
): Promise<OptimizationResponse> {
  const res = await fetch(`${API_BASE_URL}/prescriptive/solve-market-operation`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Gagal menjalankan solver preskriptif");
  return res.json();
}

export interface SyncStatusResponse {
  last_sync_timestamp: string | null;
  sync_source: string;
  total_records_synced: number;
  is_syncing: boolean;
  provinces_count: number;
  commodities_count: number;
  health: string;
}

export interface SyncResultResponse {
  status: string;
  source: string;
  synced_at: string;
  records_count: number;
  date_synced: string;
  provinces_count: number;
  commodities_count: number;
  message: string;
}

export async function fetchSyncStatus(): Promise<SyncStatusResponse> {
  const res = await fetch(`${API_BASE_URL}/sync/status`);
  if (!res.ok) throw new Error("Gagal mengambil status sinkronisasi realtime");
  return res.json();
}

export async function triggerRealtimeSync(): Promise<SyncResultResponse> {
  const res = await fetch(`${API_BASE_URL}/sync/realtime`, {
    method: "POST",
  });
  if (!res.ok) throw new Error("Gagal memicu sinkronisasi realtime");
  return res.json();
}


