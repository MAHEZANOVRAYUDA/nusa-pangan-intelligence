"""
Unit test for NUSA-PANGAN Medallion Data Pipeline (Bronze -> Silver -> Gold)
using Polars and DuckDB.
"""

import os
from pathlib import Path
import pytest
import polars as pl
import duckdb

from backend.data_engine.medallion_pipeline import (
    generate_synthetic_multimodal_data,
    process_bronze_layer,
    process_silver_layer,
    process_gold_layer,
    run_medallion_pipeline,
    ingest_external_csv,
)


@pytest.fixture
def temp_output_dir(tmp_path):
    bronze_dir = tmp_path / "bronze"
    silver_dir = tmp_path / "silver"
    gold_dir = tmp_path / "gold"
    bronze_dir.mkdir(parents=True, exist_ok=True)
    silver_dir.mkdir(parents=True, exist_ok=True)
    gold_dir.mkdir(parents=True, exist_ok=True)
    db_file = tmp_path / "test_nusa_pangan.duckdb"
    return {
        "bronze_path": str(bronze_dir / "bronze.parquet"),
        "silver_path": str(silver_dir / "silver.parquet"),
        "gold_path": str(gold_dir / "gold.parquet"),
        "db_path": str(db_file),
    }


def test_synthetic_data_generation():
    # Uji 14 hari untuk kecepatan unit test (38 provinsi x 8 komoditas x 14 hari = 4.256 baris)
    df = generate_synthetic_multimodal_data(days=14)
    assert isinstance(df, pl.DataFrame)
    expected_rows = 38 * 8 * 14
    assert df.height == expected_rows, f"Expected {expected_rows} rows, got {df.height}"
    
    # Cek kelengkapan kolom multi-modal
    required_cols = {
        "obs_date", "region_id", "commodity_id", "price_producer",
        "price_consumer", "rainfall_mm", "temp_mean_c",
        "ndvi_zonal_mean", "ndwi_zonal_mean", "viirs_radiance",
        "estimated_stock_balance_ton"
    }
    assert required_cols.issubset(set(df.columns))
    
    # Nilai harga produsen & konsumen harus logis positif
    assert (df["price_consumer"] > 0).all()
    assert (df["price_producer"] > 0).all()


def test_medallion_layers_execution(temp_output_dir):
    # 1. Jalankan Bronze
    df_raw = generate_synthetic_multimodal_data(days=14)
    bronze_path = process_bronze_layer(df_raw, output_path=temp_output_dir["bronze_path"])
    assert Path(bronze_path).exists()
    
    # 2. Jalankan Silver
    silver_path = process_silver_layer(bronze_path, output_path=temp_output_dir["silver_path"])
    assert Path(silver_path).exists()
    df_silver = pl.read_parquet(silver_path)
    assert "price_spread_pct" in df_silver.columns
    assert "is_imputed" in df_silver.columns
    
    # 3. Jalankan Gold & DuckDB
    gold_path, db_path = process_gold_layer(
        silver_path,
        output_parquet_path=temp_output_dir["gold_path"],
        db_path=temp_output_dir["db_path"],
    )
    assert Path(gold_path).exists()
    assert Path(db_path).exists()
    
    # Verifikasi Feature Matrix di Gold
    df_gold = pl.read_parquet(gold_path)
    assert "price_cons_lag_1" in df_gold.columns
    assert "price_cons_lag_7" in df_gold.columns
    assert "spatial_lag_price" in df_gold.columns
    assert "rolling_volatility_7d" in df_gold.columns
    
    # Verifikasi tabel di DuckDB
    con = duckdb.connect(db_path, read_only=True)
    tables = [row[0] for row in con.execute("SHOW TABLES").fetchall()]
    assert "dim_regions" in tables
    assert "dim_commodities" in tables
    assert "graph_trade_corridors" in tables
    assert "fact_daily_market_agro" in tables
    
    reg_count = con.execute("SELECT count(*) FROM dim_regions").fetchone()[0]
    comm_count = con.execute("SELECT count(*) FROM dim_commodities").fetchone()[0]
    fact_count = con.execute("SELECT count(*) FROM fact_daily_market_agro").fetchone()[0]
    con.close()
    
    assert reg_count == 38
    assert comm_count == 8
    assert fact_count == df_gold.height


def test_anti_data_leakage_integrity(temp_output_dir):
    # Verifikasi bahwa lag_1 pada hari t adalah nilai harga pada hari t-1 (bukan t atau t+1)
    df_raw = generate_synthetic_multimodal_data(days=10)
    process_bronze_layer(df_raw, temp_output_dir["bronze_path"])
    process_silver_layer(temp_output_dir["bronze_path"], temp_output_dir["silver_path"])
    gold_path, _ = process_gold_layer(
        temp_output_dir["silver_path"],
        temp_output_dir["gold_path"],
        temp_output_dir["db_path"]
    )
    df_gold = pl.read_parquet(gold_path)
    
    # Filter 1 provinsi dan 1 komoditas terurut waktu
    sample = (
        df_gold.filter((pl.col("region_id") == "31") & (pl.col("commodity_id") == "cabai_merah"))
        .sort("obs_date")
    )
    
    prices = sample["price_consumer"].to_list()
    lags = sample["price_cons_lag_1"].to_list()
    
    # Hari pertama lag_1 harus None/null karena tidak ada t-1
    assert lags[0] is None
    # Hari kedua lag_1 harus persis harga hari pertama
    for t in range(1, len(prices)):
        assert lags[t] == pytest.approx(prices[t - 1], rel=1e-5), f"Data leakage detected at index {t}"

