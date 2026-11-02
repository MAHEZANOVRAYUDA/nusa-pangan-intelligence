"""
Integration and End-to-End API Test for NUSA-PANGAN FastAPI Backend.
Memverifikasi 4 endpoint utama, skema Pydantic v2, dan latensi < 150 ms.
"""

from pathlib import Path
import time
import pytest
from fastapi.testclient import TestClient

from backend.main import app


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:
        yield c


def test_get_metadata_endpoint(client):
    start = time.perf_counter()
    response = client.get("/api/v1/metadata/commodities-and-regions")
    latency_ms = (time.perf_counter() - start) * 1000.0

    assert response.status_code == 200
    assert latency_ms < 150.0, f"Metadata latency too high: {latency_ms} ms"

    data = response.json()
    assert "commodities" in data
    assert "provinces" in data
    assert "corridors" in data

    assert len(data["commodities"]) == 8
    assert len(data["provinces"]) == 38
    assert len(data["corridors"]) >= 50


def test_get_spatio_temporal_state_endpoint(client):
    start = time.perf_counter()
    response = client.get(
        "/api/v1/analytics/spatio-temporal-state",
        params={"commodity_id": "cabai_merah", "horizon_days": 7}
    )
    latency_ms = (time.perf_counter() - start) * 1000.0

    assert response.status_code == 200
    assert latency_ms < 150.0, f"Analytics latency too high: {latency_ms} ms"

    data = response.json()
    assert "national_summary" in data
    assert "provinces_state" in data
    assert "anomalous_corridors" in data

    summary = data["national_summary"]
    assert "national_mean_price" in summary
    assert "model_accuracy_wmape" in summary
    assert summary["model_accuracy_wmape"] < 4.5  # Target PRD
    assert "disparity_cv_pct" in summary

    assert len(data["provinces_state"]) == 38
    p31 = next((p for p in data["provinces_state"] if p["region_id"] == "31"), None)
    assert p31 is not None
    assert "pred_price_p50" in p31
    assert "risk_status" in p31
    assert "risk_label" in p31


def test_get_region_explainability_endpoint(client):
    start = time.perf_counter()
    response = client.get(
        "/api/v1/explainability/region/31",
        params={"commodity_id": "cabai_merah", "horizon_days": 7}
    )
    latency_ms = (time.perf_counter() - start) * 1000.0

    assert response.status_code == 200
    assert latency_ms < 150.0, f"Explainability latency too high: {latency_ms} ms"

    data = response.json()
    assert data["region_id"] == "31"
    assert "history_series" in data
    assert "forecast_curve" in data
    assert "shap_explanation" in data

    history = data["history_series"]
    assert len(history["dates"]) >= 30
    assert len(history["price_consumer"]) >= 30

    shap_exp = data["shap_explanation"]
    assert "top_drivers" in shap_exp
    assert len(shap_exp["top_drivers"]) >= 3
    assert "policy_label" in shap_exp["top_drivers"][0]


def test_solve_prescriptive_market_operation_endpoint(client):
    payload = {
        "commodity_id": "cabai_merah",
        "horizon_days": 7,
        "max_subsidy_budget_rp": 5000000000,
        "subsidy_rate_pct": 30.0,
        "disrupted_corridor_ids": ["13_14_ROAD_HIGHWAY"],
        "supply_shock_by_region": {"35": -0.15}
    }

    start = time.perf_counter()
    response = client.post("/api/v1/prescriptive/solve-market-operation", json=payload)
    latency_ms = (time.perf_counter() - start) * 1000.0

    assert response.status_code == 200
    assert latency_ms < 150.0, f"Prescriptive solve latency too high: {latency_ms} ms"

    data = response.json()
    assert data["solver_status"] == "OPTIMAL"
    assert data["total_tonnage_mobilized"] > 0
    assert data["cost_efficiency_pct"] > 15.0
    assert len(data["dispatch_routes"]) > 0
    assert "executive_narrative" in data
    assert len(data["executive_narrative"]) > 50
