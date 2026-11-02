"""
Unit test for NUSA-PANGAN Asymmetric Price Transmission (APT) Detector
and Indonesian SHAP Explainability Engine.
"""

from pathlib import Path
import pytest
import polars as pl
import numpy as np

from backend.ml_engine.apt_anomaly_detector import (
    APTAnomalyDetector,
    CorridorAnomalyResult,
    RegionRiskClassification,
)
from backend.ml_engine.shap_indonesia_explainer import (
    IndonesianShapExplainer,
    FeatureImpactDetail,
)
from backend.ml_engine.spatio_temporal_forecaster import (
    HybridSpatioTemporalForecaster,
    load_training_features,
)


@pytest.fixture
def sample_gold_df():
    gold_path = Path("data/gold/market_agro_gold.parquet")
    if not gold_path.exists():
        pytest.skip("Gold parquet missing, run medallion pipeline first.")
    return pl.read_parquet(str(gold_path))


@pytest.fixture
def trained_forecaster(sample_gold_df):
    df_cabai = sample_gold_df.filter(pl.col("commodity_id") == "cabai_merah")
    forecaster = HybridSpatioTemporalForecaster("cabai_merah", horizon_days=7, n_estimators=30)
    forecaster.fit(df_cabai.head(5000))
    return forecaster


def test_apt_anomaly_detection(sample_gold_df):
    detector = APTAnomalyDetector(z_threshold=2.0)
    
    # Deteksi anomali untuk komoditas cabai_merah
    corridor_results, region_risks = detector.detect_anomalies(
        sample_gold_df, commodity_id="cabai_merah"
    )
    
    assert len(corridor_results) > 0
    assert len(region_risks) == 38  # Harus mencakup seluruh 38 provinsi
    
    # Validasi struktur hasil koridor
    sample_corridor = corridor_results[0]
    assert isinstance(sample_corridor, CorridorAnomalyResult)
    assert hasattr(sample_corridor, "corridor_id")
    assert hasattr(sample_corridor, "apt_zscore")
    assert hasattr(sample_corridor, "is_anomaly")
    assert hasattr(sample_corridor, "margin_excess_rp")
    
    # Validasi 5 kategori status risiko provinsi
    valid_statuses = {
        "SURPLUS_STABLE", "NORMAL", "WATCH", "CRITICAL_DEFICIT", "ASYMMETRIC_ANOMALY"
    }
    for rid, risk in region_risks.items():
        assert isinstance(risk, RegionRiskClassification)
        assert risk.risk_status in valid_statuses
        assert risk.status_label_id != ""


def test_shap_indonesia_explainer(trained_forecaster, sample_gold_df):
    explainer = IndonesianShapExplainer(trained_forecaster)
    
    # Ambil sampel observasi untuk DKI Jakarta (region_id '31')
    dki_sample = (
        load_training_features("data/gold/market_agro_gold.parquet", "cabai_merah")
        .filter(pl.col("region_id") == "31")
        .tail(1)
    )
    
    explanation = explainer.explain_region_prediction(dki_sample)
    
    assert "region_id" in explanation
    assert "pred_price_p50" in explanation
    assert "base_price_p50" in explanation
    assert "top_drivers" in explanation
    assert len(explanation["top_drivers"]) >= 3
    
    # Validasi atribut penjelasan dalam Bahasa Indonesia
    top_driver = explanation["top_drivers"][0]
    assert "feature_key" in top_driver
    assert "policy_label" in top_driver
    assert "impact_rp" in top_driver
    assert "formatted_impact" in top_driver
    assert "direction" in top_driver
    assert top_driver["direction"] in {"UP", "DOWN"}
    assert "Rp" in top_driver["formatted_impact"]

