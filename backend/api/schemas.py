"""
Pydantic v2 Data Contracts & Schemas for NUSA-PANGAN API.
Mengikuti standar internasional RFC 7807 Problem Details dan dokumentasi resmi Bahasa Indonesia.
"""

from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field


# -------------------------------------------------------------------------
# Metadata Schemas
# -------------------------------------------------------------------------
class CommodityMetadata(BaseModel):
    commodity_id: str = Field(..., description="ID unik komoditas (misal: cabai_merah)")
    commodity_name: str = Field(..., description="Nama resmi Bahasa Indonesia")
    unit: str = Field(..., description="Satuan takaran (Rp/Kg atau Rp/Liter)")
    het_hap_reference: float = Field(..., description="Harga Acuan Pemerintah (Rp)")
    perishability_factor: float = Field(..., description="Faktor kerentanan susut angkut")
    inflation_weight: float = Field(..., description="Bobot kontribusi terhadap inflasi pangan IHK")
    description: str = Field(..., description="Deskripsi peran komoditas strategis")


class ProvinceMetadata(BaseModel):
    region_id: str = Field(..., description="Kode resmi Kemendagri/BPS (11 s.d. 96)")
    region_name: str = Field(..., description="Nama resmi provinsi")
    region_level: str = Field(default="PROVINCE")
    island_group: str = Field(..., description="Kelompok pulau")
    centroid_lat: float = Field(..., description="Latitude titik pusat wilayah")
    centroid_lon: float = Field(..., description="Longitude titik pusat wilayah")
    h3_center_index: str = Field(..., description="Indeks heksagonal Uber H3")
    population: int = Field(..., description="Jumlah penduduk (jiwa)")
    agri_land_area_ha: float = Field(..., description="Luas baku lahan pertanian (ha)")
    typology: str = Field(..., description="Tipologi wilayah: SURPLUS_PRODUCER, TRANSIT_HUB, CONSUMPTION_DEFICIT")


class CorridorMetadata(BaseModel):
    corridor_id: str = Field(..., description="ID koridor {asal}_{tujuan}_{moda}")
    origin_region_id: str
    dest_region_id: str
    transport_mode: str
    distance_km: float
    mean_transit_hours: float
    slope_roughness_index: float
    base_cost_rp_per_ton_km: float
    max_capacity_ton_per_day: float
    historical_flow_weight: float


class MetadataResponse(BaseModel):
    commodities: List[CommodityMetadata]
    provinces: List[ProvinceMetadata]
    corridors: List[CorridorMetadata]


# -------------------------------------------------------------------------
# Spatio-Temporal Analytics Schemas
# -------------------------------------------------------------------------
class NationalSummary(BaseModel):
    commodity_id: str
    commodity_name: str
    national_mean_price: float
    national_mean_price_formatted: str
    het_hap_reference: float
    het_hap_reference_formatted: str
    model_accuracy_wmape: float
    disparity_cv_pct: float
    critical_deficit_count: int
    watch_count: int
    surplus_count: int
    total_anomalies_count: int


class ProvinceState(BaseModel):
    region_id: str
    region_name: str
    island_group: str
    centroid_lat: float
    centroid_lon: float
    current_price_cons: float
    current_price_prod: float
    pred_price_p10: float
    pred_price_p50: float
    pred_price_p90: float
    risk_status: str
    risk_label: str
    stock_balance_ton: float
    ndvi_zonal_mean: float
    rainfall_mm: float


class CorridorAnomaly(BaseModel):
    corridor_id: str
    origin_region_id: str
    origin_name: str
    dest_region_id: str
    dest_name: str
    transport_mode: str
    distance_km: float
    apt_zscore: float
    margin_excess_rp: float
    is_anomaly: bool
    anomaly_type: str


class SpatioTemporalStateResponse(BaseModel):
    commodity_id: str
    horizon_days: int
    target_date: str
    national_summary: NationalSummary
    provinces_state: List[ProvinceState]
    anomalous_corridors: List[CorridorAnomaly]


# -------------------------------------------------------------------------
# Explainability Schemas
# -------------------------------------------------------------------------
class HistorySeries(BaseModel):
    dates: List[str]
    price_consumer: List[float]
    price_producer: List[float]
    het_hap_reference: float


class ForecastCurve(BaseModel):
    horizons: List[int]
    dates: List[str]
    pred_price_p10: List[float]
    pred_price_p50: List[float]
    pred_price_p90: List[float]


class ShapDriver(BaseModel):
    feature_key: str
    policy_label: str
    impact_rp: float
    formatted_impact: str
    direction: str
    feature_value: float


class ShapExplanation(BaseModel):
    region_id: str
    commodity_id: str
    obs_date: str
    pred_price_p50: float
    base_price_p50: float
    top_drivers: List[ShapDriver]


class RegionDetailResponse(BaseModel):
    region_id: str
    region_name: str
    island_group: str
    typology: str
    history_series: HistorySeries
    forecast_curve: ForecastCurve
    shap_explanation: ShapExplanation


# -------------------------------------------------------------------------
# Prescriptive Optimization Schemas
# -------------------------------------------------------------------------
class SolveMarketOperationRequest(BaseModel):
    commodity_id: str = Field(default="cabai_merah")
    horizon_days: int = Field(default=7)
    max_subsidy_budget_rp: float = Field(default=5_000_000_000.0)
    subsidy_rate_pct: float = Field(default=30.0)
    disrupted_corridor_ids: List[str] = Field(default_factory=list)
    supply_shock_by_region: Dict[str, float] = Field(default_factory=dict)


class DispatchRoute(BaseModel):
    corridor_id: str
    origin_region_id: str
    origin_region_name: str
    dest_region_id: str
    dest_region_name: str
    transport_mode: str
    distance_km: float
    recommended_tonnage: float
    unit_logistics_cost_rp_per_kg: float
    unit_subsidy_rp_per_kg: float
    total_normal_logistics_cost_rp: float
    total_subsidy_allocated_rp: float
    total_effective_cost_rp: float
    expected_price_drop_pct: float


class OptimizationResponse(BaseModel):
    commodity_id: str
    solver_status: str
    solve_time_ms: float
    total_tonnage_mobilized: float
    total_subsidy_spent_rp: float
    total_normal_logistics_cost_rp: float
    total_effective_cost_rp: float
    cost_savings_rp: float
    cost_efficiency_pct: float
    budget_utilization_pct: float
    disparity_cv_before: float
    disparity_cv_after: float
    cv_reduction_pct: float
    dispatch_routes: List[DispatchRoute]
    executive_narrative: str

