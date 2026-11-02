"""
Unit test for NUSA-PANGAN Master Data: 38 Provinsi, 8 Komoditas, & Graf Koridor.
Memverifikasi kelengkapan kode BPS/Kemendagri, koordinat, tipologi, dan konektivitas graf.
"""

import pytest
from backend.data_engine.indonesia_38_provinces import (
    PROVINCES_38,
    COMMODITIES_8,
    TRADE_CORRIDORS,
    get_province_by_id,
    get_commodity_by_id,
    get_connected_corridors,
    get_provinces_by_typology,
)


def test_provinces_count_and_completeness():
    assert len(PROVINCES_38) == 38, f"Expected 38 provinces, found {len(PROVINCES_38)}"
    
    # Pastikan seluruh 4 provinsi baru di Papua tercakup
    new_papua_ids = {"93", "94", "95", "96"}
    existing_ids = {p["region_id"] for p in PROVINCES_38}
    assert new_papua_ids.issubset(existing_ids), "Missing new Papua expansion provinces"
    
    # Validasi atribut esensial setiap provinsi
    for p in PROVINCES_38:
        assert "region_id" in p
        assert "region_name" in p
        assert p["region_level"] == "PROVINCE"
        assert p["island_group"] in {"Sumatera", "Jawa-Bali", "Nusa Tenggara", "Kalimantan", "Sulawesi", "Maluku-Papua"}
        assert -11.0 <= p["centroid_lat"] <= 6.0, f"Latitude out of bounds for {p['region_name']}"
        assert 94.0 <= p["centroid_lon"] <= 142.0, f"Longitude out of bounds for {p['region_name']}"
        assert p["population"] > 0
        assert p["typology"] in {"SURPLUS_PRODUCER", "TRANSIT_HUB", "CONSUMPTION_DEFICIT"}
        assert isinstance(p["h3_center_index"], str) and len(p["h3_center_index"]) > 5


def test_commodities_count_and_properties():
    assert len(COMMODITIES_8) == 8, f"Expected 8 strategic commodities, found {len(COMMODITIES_8)}"
    
    expected_commodities = {
        "beras_medium", "beras_premium", "cabai_merah", "cabai_rawit",
        "bawang_merah", "bawang_putih", "telur_ayam", "minyak_goreng"
    }
    actual_ids = {c["commodity_id"] for c in COMMODITIES_8}
    assert actual_ids == expected_commodities
    
    for c in COMMODITIES_8:
        assert c["het_hap_reference"] > 0
        assert 0.0 <= c["perishability_factor"] <= 1.0
        assert c["inflation_weight"] > 0
        assert c["unit"] in {"Rp/Kg", "Rp/Liter"}


def test_trade_corridors_connectivity():
    assert len(TRADE_CORRIDORS) >= 50, f"Expected at least 50 trade corridors, found {len(TRADE_CORRIDORS)}"
    
    province_ids = {p["region_id"] for p in PROVINCES_38}
    
    # Verifikasi integritas relasional sisi graf
    for edge in TRADE_CORRIDORS:
        assert edge["origin_region_id"] in province_ids, f"Invalid origin: {edge['origin_region_id']}"
        assert edge["dest_region_id"] in province_ids, f"Invalid dest: {edge['dest_region_id']}"
        assert edge["origin_region_id"] != edge["dest_region_id"], "No self-loops allowed"
        assert edge["distance_km"] > 0
        assert edge["mean_transit_hours"] > 0
        assert edge["base_cost_rp_per_ton_km"] > 0
        assert edge["transport_mode"] in {"ROAD_HIGHWAY", "SEA_FERRY", "TOL_LAUT", "MULTIMODAL"}


def test_helper_queries():
    dki = get_province_by_id("31")
    assert dki is not None
    assert dki["region_name"] == "DKI Jakarta"
    assert dki["typology"] == "CONSUMPTION_DEFICIT"
    
    jatim = get_province_by_id("35")
    assert jatim is not None
    assert jatim["typology"] == "SURPLUS_PRODUCER"
    
    cabai = get_commodity_by_id("cabai_merah")
    assert cabai is not None
    assert "Cabai Merah" in cabai["commodity_name"]
    
    surplus_provs = get_provinces_by_typology("SURPLUS_PRODUCER")
    assert len(surplus_provs) > 0
    
    dki_incoming = get_connected_corridors(dest_id="31")
    assert len(dki_incoming) > 0, "DKI Jakarta must have incoming trade corridors"

