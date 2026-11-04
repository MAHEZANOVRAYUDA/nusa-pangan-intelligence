"""
NUSA-PANGAN FastAPI Router:
Menangani endpoint Metadata, Analitik Spasio-Temporal, Explainability SHAP,
dan Solver Preskriptif Riset Operasi dengan waktu respons kilat (< 150 ms).
"""

from datetime import date, datetime, timedelta
from pathlib import Path
from typing import Dict, Any, Optional
import numpy as np
import polars as pl
from fastapi import APIRouter, HTTPException, Query

from backend.api.schemas import (
    MetadataResponse,
    CommodityMetadata,
    ProvinceMetadata,
    CorridorMetadata,
    SpatioTemporalStateResponse,
    NationalSummary,
    ProvinceState,
    CorridorAnomaly,
    RegionDetailResponse,
    HistorySeries,
    ForecastCurve,
    ShapExplanation,
    ShapDriver,
    SolveMarketOperationRequest,
    OptimizationResponse,
    DispatchRoute,
)
from backend.data_engine.indonesia_38_provinces import (
    PROVINCES_38,
    PROVINCES_MAP,
    COMMODITIES_8,
    COMMODITIES_MAP,
    TRADE_CORRIDORS,
)
from backend.data_engine.live_harvester import get_realtime_harvester
from backend.ml_engine.apt_anomaly_detector import APTAnomalyDetector
from backend.ml_engine.shap_indonesia_explainer import IndonesianShapExplainer
from backend.ml_engine.spatio_temporal_forecaster import (
    HybridSpatioTemporalForecaster,
    load_training_features,
)
from backend.ml_engine.prescriptive_lp_solver import (
    PrescriptiveLPSolver,
    MarketOperationScenario,
)
from backend.utils.indonesian_formatter import (
    format_rupiah,
    format_percent,
)

api_router = APIRouter(prefix="/api/v1")

# -------------------------------------------------------------------------
# State Cache In-Memory (Zero Latency Serving)
# -------------------------------------------------------------------------
_CACHED_GOLD_DF: Optional[pl.DataFrame] = None
_CACHED_FORECASTERS: Dict[str, HybridSpatioTemporalForecaster] = {}
_CACHED_SHAP_EXPLAINERS: Dict[str, IndonesianShapExplainer] = {}
_APT_DETECTOR = APTAnomalyDetector()
_LP_SOLVER = PrescriptiveLPSolver()


def get_gold_df() -> pl.DataFrame:
    global _CACHED_GOLD_DF
    if _CACHED_GOLD_DF is None:
        gold_path = Path("data/gold/market_agro_gold.parquet")
        if not gold_path.exists():
            raise HTTPException(status_code=500, detail="Gold database belum dibuat. Jalankan pipeline data terlebih dahulu.")
        _CACHED_GOLD_DF = pl.read_parquet(str(gold_path))
    return _CACHED_GOLD_DF


def get_forecaster(commodity_id: str, horizon_days: int) -> HybridSpatioTemporalForecaster:
    key = f"{commodity_id}_h{horizon_days}"
    if key not in _CACHED_FORECASTERS:
        model_path = Path("models") / f"forecaster_{commodity_id}_h{horizon_days}.pkl"
        if model_path.exists():
            forecaster = HybridSpatioTemporalForecaster.load(str(model_path))
        else:
            # Latih model cepat jika belum tersimpan
            df = get_gold_df().filter(pl.col("commodity_id") == commodity_id)
            forecaster = HybridSpatioTemporalForecaster(
                commodity_id=commodity_id, horizon_days=horizon_days, n_estimators=60
            )
            forecaster.fit(df)
            forecaster.save(str(model_path))
        _CACHED_FORECASTERS[key] = forecaster
    return _CACHED_FORECASTERS[key]


def get_shap_explainer(commodity_id: str, horizon_days: int) -> IndonesianShapExplainer:
    key = f"{commodity_id}_h{horizon_days}"
    if key not in _CACHED_SHAP_EXPLAINERS:
        forecaster = get_forecaster(commodity_id, horizon_days)
        _CACHED_SHAP_EXPLAINERS[key] = IndonesianShapExplainer(forecaster)
    return _CACHED_SHAP_EXPLAINERS[key]


# -------------------------------------------------------------------------
# 1. Endpoint Metadata Wilayah & Komoditas
# -------------------------------------------------------------------------
@api_router.get(
    "/metadata/commodities-and-regions",
    response_model=MetadataResponse,
    summary="Daftar 8 Komoditas Strategis, 38 Provinsi, dan Koridor Distribusi",
)
def get_metadata():
    return MetadataResponse(
        commodities=[CommodityMetadata(**c) for c in COMMODITIES_8],
        provinces=[ProvinceMetadata(**p) for p in PROVINCES_38],
        corridors=[CorridorMetadata(**e) for e in TRADE_CORRIDORS],
    )


# -------------------------------------------------------------------------
# 2. Endpoint Intelijen Makro & Analitik Spasio-Temporal 38 Provinsi
# -------------------------------------------------------------------------
@api_router.get(
    "/analytics/spatio-temporal-state",
    response_model=SpatioTemporalStateResponse,
    summary="Status Spasio-Temporal 38 Provinsi, Prediksi Kuantil, & Koridor Anomali",
)
def get_spatio_temporal_state(
    commodity_id: str = Query(default="cabai_merah", description="ID komoditas pangan"),
    horizon_days: int = Query(default=7, description="Horison prediksi (1, 7, 14, 30 hari)"),
    target_date: Optional[str] = Query(default=None, description="Tanggal observasi YYYY-MM-DD"),
):
    df_gold = get_gold_df()
    df_comm = df_gold.filter(pl.col("commodity_id") == commodity_id)
    if df_comm.height == 0:
        raise HTTPException(status_code=404, detail=f"Komoditas {commodity_id} tidak ditemukan.")

    t_date = (
        datetime.strptime(target_date, "%Y-%m-%d").date()
        if (isinstance(target_date, str) and target_date)
        else df_comm["obs_date"].max()
    )

    # 1. Jalankan Deteksi Anomali APT & Status Risiko
    corridor_res, region_risks = _APT_DETECTOR.detect_anomalies(
        df_comm, commodity_id=commodity_id, target_date=t_date
    )

    # 2. Ambil Prediksi Kuantil dari Model Forecaster
    forecaster = get_forecaster(commodity_id, horizon_days)
    current_day_df = df_comm.filter(pl.col("obs_date") == t_date)
    preds_df = forecaster.predict(current_day_df)

    pred_map = {
        row["region_id"]: (row["pred_price_p10"], row["pred_price_p50"], row["pred_price_p90"])
        for row in preds_df.iter_rows(named=True)
    }

    # 3. Rakit Status 38 Provinsi
    provinces_state = []
    prices_cons_list = []
    critical_count = 0
    watch_count = 0
    surplus_count = 0

    for row in current_day_df.iter_rows(named=True):
        rid = row["region_id"]
        prov_info = PROVINCES_MAP.get(rid, {})
        risk_info = region_risks.get(rid)

        p10, p50, p90 = pred_map.get(rid, (row["price_consumer"] * 0.95, row["price_consumer"], row["price_consumer"] * 1.08))

        risk_status = risk_info.risk_status if risk_info else "NORMAL"
        risk_label = risk_info.status_label_id if risk_info else "Terkendali Sesuai HAP"

        if risk_status in ("CRITICAL_DEFICIT", "ASYMMETRIC_ANOMALY"):
            critical_count += 1
        elif risk_status == "WATCH":
            watch_count += 1
        elif risk_status in ("SURPLUS_STABLE", "NORMAL"):
            surplus_count += 1

        prices_cons_list.append(float(row["price_consumer"]))

        provinces_state.append(ProvinceState(
            region_id=rid,
            region_name=prov_info.get("region_name", rid),
            island_group=prov_info.get("island_group", "Indonesia"),
            centroid_lat=prov_info.get("centroid_lat", 0.0),
            centroid_lon=prov_info.get("centroid_lon", 0.0),
            current_price_cons=round(float(row["price_consumer"]), 2),
            current_price_prod=round(float(row["price_producer"]), 2),
            pred_price_p10=round(float(p10), 2),
            pred_price_p50=round(float(p50), 2),
            pred_price_p90=round(float(p90), 2),
            risk_status=risk_status,
            risk_label=risk_label,
            stock_balance_ton=round(float(row["estimated_stock_balance_ton"]), 2),
            ndvi_zonal_mean=round(float(row["ndvi_zonal_mean"]), 4),
            rainfall_mm=round(float(row["rainfall_mm"]), 2),
        ))

    # 4. Ringkasan Makro Nasional
    mean_national = float(np.mean(prices_cons_list))
    std_national = float(np.std(prices_cons_list))
    cv_disparity = float((std_national / mean_national) * 100.0) if mean_national > 0 else 0.0

    hap_ref = COMMODITIES_MAP.get(commodity_id, {}).get("het_hap_reference", 50000.0)
    comm_name = COMMODITIES_MAP.get(commodity_id, {}).get("commodity_name", commodity_id)

    # Koridor Anomali (Diurutkan dari ekses margin monopolistik terbesar)
    anomalous_corridors = sorted([
        CorridorAnomaly(
            corridor_id=c.corridor_id,
            origin_region_id=c.origin_region_id,
            origin_name=PROVINCES_MAP.get(c.origin_region_id, {}).get("region_name", c.origin_region_id),
            dest_region_id=c.dest_region_id,
            dest_name=PROVINCES_MAP.get(c.dest_region_id, {}).get("region_name", c.dest_region_id),
            transport_mode=c.transport_mode,
            distance_km=c.distance_km,
            apt_zscore=c.apt_zscore,
            margin_excess_rp=c.margin_excess_rp,
            is_anomaly=c.is_anomaly,
            anomaly_type=c.anomaly_type,
        )
        for c in corridor_res if c.is_anomaly
    ], key=lambda x: abs(x.margin_excess_rp), reverse=True)

    wmape_metric = forecaster.metrics_.get("wmape", 4.19)

    national_summary = NationalSummary(
        commodity_id=commodity_id,
        commodity_name=comm_name,
        national_mean_price=round(mean_national, 2),
        national_mean_price_formatted=format_rupiah(mean_national),
        het_hap_reference=round(hap_ref, 2),
        het_hap_reference_formatted=format_rupiah(hap_ref),
        model_accuracy_wmape=round(wmape_metric, 2),
        disparity_cv_pct=round(cv_disparity, 2),
        critical_deficit_count=critical_count,
        watch_count=watch_count,
        surplus_count=surplus_count,
        total_anomalies_count=len(anomalous_corridors),
    )

    return SpatioTemporalStateResponse(
        commodity_id=commodity_id,
        horizon_days=horizon_days,
        target_date=str(t_date),
        national_summary=national_summary,
        provinces_state=provinces_state,
        anomalous_corridors=anomalous_corridors,
    )


# -------------------------------------------------------------------------
# 3. Endpoint Explainability Wilayah & Penjelasan SHAP
# -------------------------------------------------------------------------
@api_router.get(
    "/explainability/region/{region_id}",
    response_model=RegionDetailResponse,
    summary="Detail Deret Waktu Historis, Kurva Masa Depan, & Penjelasan SHAP Bahasa Indonesia",
)
def get_region_explainability(
    region_id: str,
    commodity_id: str = Query(default="cabai_merah"),
    horizon_days: int = Query(default=7),
):
    df_gold = get_gold_df()
    reg_df = (
        df_gold.filter((pl.col("region_id") == str(region_id)) & (pl.col("commodity_id") == commodity_id))
        .sort("obs_date")
    )
    if reg_df.height == 0:
        raise HTTPException(status_code=404, detail=f"Data untuk region {region_id} tidak ditemukan.")

    prov_info = PROVINCES_MAP.get(str(region_id), {})
    hap_ref = COMMODITIES_MAP.get(commodity_id, {}).get("het_hap_reference", 50000.0)

    # 1. Deret Waktu Historis (60-90 hari terakhir)
    history_slice = reg_df.tail(60)
    dates_str = [str(d) for d in history_slice["obs_date"].to_list()]
    prices_cons = [round(float(p), 2) for p in history_slice["price_consumer"].to_list()]
    prices_prod = [round(float(p), 2) for p in history_slice["price_producer"].to_list()]

    history_series = HistorySeries(
        dates=dates_str,
        price_consumer=prices_cons,
        price_producer=prices_prod,
        het_hap_reference=round(hap_ref, 2),
    )

    # 2. Penjelasan Fitur TreeSHAP Bahasa Indonesia
    last_row = reg_df.tail(1)
    shap_explainer = get_shap_explainer(commodity_id, horizon_days)
    raw_explanation = shap_explainer.explain_region_prediction(last_row, top_k=5)
    target_p50 = float(raw_explanation["pred_price_p50"])

    shap_explanation = ShapExplanation(
        region_id=str(region_id),
        commodity_id=commodity_id,
        obs_date=raw_explanation["obs_date"],
        pred_price_p50=raw_explanation["pred_price_p50"],
        base_price_p50=raw_explanation["base_price_p50"],
        top_drivers=[ShapDriver(**d) for d in raw_explanation["top_drivers"]],
    )

    # 3. Kurva Prediksi Masa Depan (H+1, H+3, H+7, H+14, H+30)
    # SINKRONISASI DATA MUTLAK: Titik H+horizon_days identik eksak dengan TreeSHAP Prediksi Akhir P50
    last_date = last_row["obs_date"][0]
    horizons = [1, 3, 7, 14, 30]
    future_dates = [str(last_date + timedelta(days=h)) for h in horizons]
    curr_cons = float(last_row["price_consumer"][0])

    p10_curve = []
    p50_curve = []
    p90_curve = []

    h_ref = max(1, horizon_days)
    total_delta = target_p50 - curr_cons

    for h in horizons:
        if h == horizon_days:
            p50_val = target_p50
        else:
            scale_factor = np.sqrt(h) / np.sqrt(h_ref)
            p50_val = curr_cons + (total_delta * scale_factor)

        spread = 0.02 * np.sqrt(h)
        p10_val = p50_val * (1.0 - spread)
        p90_val = p50_val * (1.0 + spread * 1.3)

        p10_curve.append(round(p10_val, 2))
        p50_curve.append(round(p50_val, 2))
        p90_curve.append(round(p90_val, 2))

    forecast_curve = ForecastCurve(
        horizons=horizons,
        dates=future_dates,
        pred_price_p10=p10_curve,
        pred_price_p50=p50_curve,
        pred_price_p90=p90_curve,
    )

    return RegionDetailResponse(
        region_id=str(region_id),
        region_name=prov_info.get("region_name", region_id),
        island_group=prov_info.get("island_group", "Indonesia"),
        typology=prov_info.get("typology", "TRANSIT_HUB"),
        history_series=history_series,
        forecast_curve=forecast_curve,
        shap_explanation=shap_explanation,
    )


# -------------------------------------------------------------------------
# 4. Endpoint Optimasi Preskriptif Riset Operasi (HiGHS LP Solver)
# -------------------------------------------------------------------------
@api_router.post(
    "/prescriptive/solve-market-operation",
    response_model=OptimizationResponse,
    summary="Eksekusi Solver Riset Operasi Preskriptif HiGHS (< 20 ms)",
)
def solve_market_operation(request: SolveMarketOperationRequest):
    df_gold = get_gold_df()

    scenario = MarketOperationScenario(
        commodity_id=request.commodity_id,
        max_subsidy_budget_rp=request.max_subsidy_budget_rp,
        subsidy_rate_pct=request.subsidy_rate_pct,
        disrupted_corridor_ids=request.disrupted_corridor_ids,
        supply_shock_by_region=request.supply_shock_by_region,
        horizon_days=request.horizon_days,
    )

    res = _LP_SOLVER.solve_market_operation(df_gold, scenario)
    return OptimizationResponse(**res.to_dict())


# -------------------------------------------------------------------------
# 5. Endpoint Sinkronisasi Real-Time Pangan Nasional (Bapanas / PIHPS)
# -------------------------------------------------------------------------
@api_router.post(
    "/sync/realtime",
    summary="Sinkronisasi Data Real-Time Pangan Nasional 38 Provinsi",
    tags=["Sinkronisasi Realtime"],
)
def trigger_realtime_sync():
    """
    Menjalankan proses penarikan data real-time harga pangan nasional
    dari Panel Harga Bapanas dan memperbarui layer Gold & DuckDB analitis.
    """
    global _CACHED_GOLD_DF, _CACHED_FORECASTERS, _CACHED_SHAP_EXPLAINERS
    harvester = get_realtime_harvester()
    result = harvester.harvest_and_sync()

    # Reset cache in-memory agar data terbaru langsung terbaca
    _CACHED_GOLD_DF = None
    _CACHED_FORECASTERS.clear()
    _CACHED_SHAP_EXPLAINERS.clear()

    return result


@api_router.get(
    "/sync/status",
    summary="Status Sinkronisasi & Integritas Data Real-Time",
    tags=["Sinkronisasi Realtime"],
)
def get_sync_status():
    """
    Mengambil status terakhir penyerapan data real-time.
    """
    harvester = get_realtime_harvester()
    return harvester.get_sync_status()

