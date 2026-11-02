from datetime import date
import pytest
from backend.utils.indonesian_formatter import (
    format_rupiah,
    format_tonnage,
    format_percent,
    format_tanggal_indonesia,
    translate_feature_name,
    translate_risk_status,
    FEATURE_POLICY_MAPPING,
    RISK_STATUS_MAPPING,
)


def test_format_rupiah():
    assert format_rupiah(52400) == "Rp 52.400/Kg"
    assert format_rupiah(15000, unit="/Liter") == "Rp 15.000/Liter"
    assert format_rupiah(1000, unit="") == "Rp 1.000"
    assert format_rupiah(3500000000, in_words=True) == "Rp 3,50 Miliar"
    assert format_rupiah(450000000, in_words=True) == "Rp 450,00 Juta"


def test_format_tonnage():
    assert format_tonnage(1450) == "1.450 Ton"
    assert format_tonnage(1234.5) == "1.234,5 Ton"
    assert format_tonnage(0) == "0 Ton"


def test_format_percent():
    assert format_percent(14.52) == "14,5%"
    assert format_percent(-3.87, decimal_places=2) == "-3,87%"


def test_format_tanggal_indonesia():
    d = date(2026, 11, 2)
    assert format_tanggal_indonesia(d) == "2 November 2026"
    assert format_tanggal_indonesia("2026-08-17") == "17 Agustus 2026"


def test_translate_feature_name():
    assert translate_feature_name("spatial_lag_price") == "Rambatan Harga Provinsi Pemasok"
    assert translate_feature_name("rainfall_mm") == "Curah Hujan Sentra Produksi (BMKG)"
    assert translate_feature_name("price_cons_lag_1") == "Inersia Harga Pasar Konsumen (H-1)"
    assert translate_feature_name("unknown_feature") == "unknown_feature"


def test_translate_risk_status():
    assert translate_risk_status("SURPLUS_STABLE") == "Surplus & Harga Stabil"
    assert translate_risk_status("CRITICAL_DEFICIT") == "Defisit & Rawan Inflasi Tinggi"
    assert translate_risk_status("ASYMMETRIC_ANOMALY") == "Anomali Transmisi & Distorsi Distribusi"

