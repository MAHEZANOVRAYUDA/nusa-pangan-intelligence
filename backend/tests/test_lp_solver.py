"""
Unit test for NUSA-PANGAN Prescriptive Operations Research Engine
(HiGHS Minimum-Cost Network Flow Linear Programming Solver).
"""

from pathlib import Path
import pytest
import polars as pl

from backend.ml_engine.prescriptive_lp_solver import (
    PrescriptiveLPSolver,
    MarketOperationScenario,
    DispatchRouteResult,
    OptimizationResult,
)


@pytest.fixture
def sample_gold_df():
    gold_path = Path("data/gold/market_agro_gold.parquet")
    if not gold_path.exists():
        pytest.skip("Gold parquet missing, run medallion pipeline first.")
    return pl.read_parquet(str(gold_path))


def test_lp_solver_default_scenario(sample_gold_df):
    solver = PrescriptiveLPSolver()
    
    scenario = MarketOperationScenario(
        commodity_id="cabai_merah",
        max_subsidy_budget_rp=5_000_000_000,  # Rp 5 Miliar
        subsidy_rate_pct=30.0,
        disrupted_corridor_ids=[],
        supply_shock_by_region={},
    )
    
    result = solver.solve_market_operation(sample_gold_df, scenario)
    
    assert isinstance(result, OptimizationResult)
    assert result.solver_status == "OPTIMAL"
    assert result.solve_time_ms < 100.0, f"Solver took too long: {result.solve_time_ms} ms"
    assert result.total_tonnage_mobilized > 0
    assert result.total_subsidy_spent_rp <= scenario.max_subsidy_budget_rp
    assert result.cost_efficiency_pct > 15.0  # Target efisiensi
    assert result.disparity_cv_after < result.disparity_cv_before  # Disparitas harus turun
    assert len(result.dispatch_routes) > 0
    assert len(result.executive_narrative) > 50  # Narasi resmi harus terbentuk
    assert "Fasilitasi Distribusi Pangan" in result.executive_narrative or "Subsidi" in result.executive_narrative


def test_lp_solver_corridor_disruption(sample_gold_df):
    solver = PrescriptiveLPSolver()
    
    # Blokir rute utama Jawa Timur -> DKI Jakarta
    blocked_id = "35_31_ROAD_HIGHWAY"
    
    scenario = MarketOperationScenario(
        commodity_id="cabai_merah",
        max_subsidy_budget_rp=4_000_000_000,
        subsidy_rate_pct=30.0,
        disrupted_corridor_ids=[blocked_id],
        supply_shock_by_region={},
    )
    
    result = solver.solve_market_operation(sample_gold_df, scenario)
    assert result.solver_status == "OPTIMAL"
    
    # Pastikan rute yang diblokir memiliki kuota tonase 0
    for r in result.dispatch_routes:
        assert r.corridor_id != blocked_id, f"Blocked corridor {blocked_id} was allocated tonnage!"


def test_lp_solver_supply_shock(sample_gold_df):
    solver = PrescriptiveLPSolver()
    
    # Gagal panen di Jawa Timur (-40%)
    scenario = MarketOperationScenario(
        commodity_id="cabai_merah",
        max_subsidy_budget_rp=3_000_000_000,
        subsidy_rate_pct=25.0,
        disrupted_corridor_ids=[],
        supply_shock_by_region={"35": -0.40},
    )
    
    result = solver.solve_market_operation(sample_gold_df, scenario)
    assert result.solver_status == "OPTIMAL"
    assert result.total_tonnage_mobilized > 0

