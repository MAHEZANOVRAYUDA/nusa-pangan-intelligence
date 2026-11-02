"""
Unit test for NUSA-PANGAN Hybrid Spatio-Temporal Forecasting Model
(LightGBM Quantile + Graph Residual Propagation).
"""

import os
from pathlib import Path
import pytest
import polars as pl
import numpy as np

from backend.ml_engine.spatio_temporal_forecaster import (
    load_training_features,
    expanding_window_split_with_purge,
    calculate_wmape,
    calculate_pinball_loss,
    HybridSpatioTemporalForecaster,
    train_and_evaluate_forecaster,
)


@pytest.fixture
def sample_feature_df():
    # Gunakan data dari gold parquet jika ada, atau buat data frame mini
    gold_path = Path("data/gold/market_agro_gold.parquet")
    if gold_path.exists():
        df = pl.read_parquet(str(gold_path))
        # Filter cabai_merah untuk 60 hari terakhir
        return df.filter(pl.col("commodity_id") == "cabai_merah")
    else:
        pytest.skip("Gold parquet dataset not found, run medallion pipeline first.")


def test_expanding_window_split_with_purge(sample_feature_df):
    train_df, test_df = expanding_window_split_with_purge(
        sample_feature_df, test_days=14, purge_gap_days=7
    )
    
    assert train_df.height > 0
    assert test_df.height > 0
    
    max_train_date = train_df["obs_date"].max()
    min_test_date = test_df["obs_date"].max()
    
    # Verifikasi bahwa ada gap setidaknya 7 hari antara akhir data train dan awal test
    min_test_actual = test_df["obs_date"].min()
    gap_days = (min_test_actual - max_train_date).days
    assert gap_days >= 7, f"Expected purge gap >= 7 days, got {gap_days}"


def test_metrics_calculation():
    y_true = np.array([50000.0, 60000.0, 55000.0])
    y_pred = np.array([52000.0, 58000.0, 56000.0])
    weights = np.array([1.0, 2.0, 1.5])
    
    wmape = calculate_wmape(y_true, y_pred, weights)
    assert 0.0 <= wmape <= 10.0, f"Expected realistic WMAPE, got {wmape}"
    
    # Pinball loss untuk P50 (median)
    pinball_50 = calculate_pinball_loss(y_true, y_pred, alpha=0.5)
    assert pinball_50 > 0


def test_hybrid_forecaster_training_and_monotonicity(sample_feature_df):
    forecaster = HybridSpatioTemporalForecaster(
        commodity_id="cabai_merah",
        horizon_days=7,
        n_estimators=30  # Ringan untuk unit test
    )
    
    # Latih model
    train_df, test_df = expanding_window_split_with_purge(sample_feature_df, test_days=14, purge_gap_days=7)
    metrics = forecaster.fit(train_df, test_df)
    
    assert "wmape" in metrics
    assert "rmse" in metrics
    assert "pinball_p50" in metrics
    assert metrics["wmape"] < 10.0, f"WMAPE too high: {metrics['wmape']}%"
    
    # Lakukan prediksi kuantil pada test set
    preds = forecaster.predict(test_df)
    assert isinstance(preds, pl.DataFrame)
    assert "pred_price_p10" in preds.columns
    assert "pred_price_p50" in preds.columns
    assert "pred_price_p90" in preds.columns
    
    # Validasi monotonitas kuantil: P10 <= P50 <= P90
    p10 = preds["pred_price_p10"].to_numpy()
    p50 = preds["pred_price_p50"].to_numpy()
    p90 = preds["pred_price_p90"].to_numpy()
    
    # P10 harus <= P50 dan P50 harus <= P90 (dengan toleransi numerik sangat kecil)
    assert (p10 <= p50 + 1.0).all(), "Monotonicity violated: P10 > P50"
    assert (p50 <= p90 + 1.0).all(), "Monotonicity violated: P50 > P90"

