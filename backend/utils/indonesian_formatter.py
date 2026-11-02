"""
NUSA-PANGAN Utilities: Indonesian Executive Formatter & Policy Terminology Mapping.
Standar terminologi resmi BPS, Bapanas, Bank Indonesia, dan Kemendagri.
"""

from datetime import date, datetime
from typing import Union

BULAN_INDONESIA = [
    "",
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
]

FEATURE_POLICY_MAPPING = {
    "price_producer": "Harga Produsen (Tingkat Petani)",
    "price_consumer": "Harga Konsumen (Pasar Eceran)",
    "het_hap_reference": "Harga Acuan Pemerintah (HAP/HET)",
    "pred_price_p50": "Prediksi Harga Utama (Median)",
    "pred_price_p10": "Rentang Batas Bawah (P10)",
    "pred_price_p90": "Risiko Lonjakan (P90)",
    "apt_anomaly_zscore": "Skor Anomali Disparitas & Transmisi Harga",
    "spatial_lag_price": "Efek Rambatan Harga Provinsi Pemasok",
    "ndvi_zonal_mean": "Indeks Kesehatan Tanaman Sentra (NDVI Satelit)",
    "ndwi_zonal_mean": "Indeks Kelembapan Air Lahan Sentra (NDWI Satelit)",
    "rainfall_mm": "Intensitas Curah Hujan Sentra Produksi (BMKG)",
    "temp_mean_c": "Suhu Rata-rata Lingkungan (BMKG)",
    "viirs_radiance": "Aktivitas Logistik & Permintaan Malam Hari",
    "recommended_tonnage": "Rekomendasi Kuota Fasilitasi Distribusi Pangan (Ton)",
    "subsidy_allocated_rp": "Alokasi Subsidi Ongkos Angkut / SOA (Rp)",
    "expected_price_drop_pct": "Proyeksi Penurunan Disparitas Harga",
    "unit_logistics_cost_rp": "Biaya Logistik Satuan Efektif",
}

RISK_STATUS_MAPPING = {
    "SURPLUS_STABLE": "Surplus & Harga Stabil",
    "NORMAL": "Terkendali Sesuai HAP",
    "WATCH": "Waspada Gejolak Harga",
    "CRITICAL_DEFICIT": "Defisit & Rawan Inflasi Tinggi",
    "ASYMMETRIC_ANOMALY": "Anomali Transmisi & Distorsi Distribusi",
}


def _format_number_id(val: Union[int, float], decimal_places: int = 0) -> str:
    """Format angka menggunakan titik pemisah ribuan dan koma desimal ala Indonesia."""
    if decimal_places == 0:
        val_round = round(val)
        formatted_raw = f"{val_round:,}".replace(",", ".")
        return formatted_raw
    else:
        fmt = f"{{:,.{decimal_places}f}}"
        formatted_raw = fmt.format(val)
        # Ganti koma dengan sementara, titik dengan koma, lalu sementara dengan titik
        parts = formatted_raw.split(".")
        int_part = parts[0].replace(",", ".")
        dec_part = parts[1]
        return f"{int_part},{dec_part}"


def format_rupiah(
    amount: Union[int, float], unit: str = "/Kg", in_words: bool = False
) -> str:
    """
    Format nominal Rupiah sesuai standar resmi Indonesia.
    Contoh:
        format_rupiah(52400) -> "Rp 52.400/Kg"
        format_rupiah(3500000000, in_words=True) -> "Rp 3,50 Miliar"
        format_rupiah(450000000, in_words=True) -> "Rp 450,00 Juta"
    """
    if in_words:
        abs_amt = abs(amount)
        sign = "-" if amount < 0 else ""
        if abs_amt >= 1_000_000_000_000:
            val = abs_amt / 1_000_000_000_000
            return f"{sign}Rp {_format_number_id(val, 2)} Triliun"
        elif abs_amt >= 1_000_000_000:
            val = abs_amt / 1_000_000_000
            return f"{sign}Rp {_format_number_id(val, 2)} Miliar"
        elif abs_amt >= 1_000_000:
            val = abs_amt / 1_000_000
            return f"{sign}Rp {_format_number_id(val, 2)} Juta"
        else:
            return f"{sign}Rp {_format_number_id(abs_amt, 0)}"

    num_str = _format_number_id(amount, 0)
    suffix = unit if unit else ""
    return f"Rp {num_str}{suffix}"


def format_tonnage(tonnage: Union[int, float]) -> str:
    """
    Format tonase komoditas dengan satuan Ton.
    Contoh:
        format_tonnage(1450) -> "1.450 Ton"
        format_tonnage(1234.5) -> "1.234,5 Ton"
    """
    if isinstance(tonnage, int) or (isinstance(tonnage, float) and tonnage.is_integer()):
        return f"{_format_number_id(int(tonnage), 0)} Ton"
    else:
        return f"{_format_number_id(tonnage, 1)} Ton"


def format_percent(val: Union[int, float], decimal_places: int = 1) -> str:
    """
    Format persentase dengan tanda koma desimal ala Indonesia.
    Contoh:
        format_percent(14.52) -> "14,5%"
        format_percent(-3.87, 2) -> "-3,87%"
    """
    return f"{_format_number_id(val, decimal_places)}%"


def format_tanggal_indonesia(d: Union[date, datetime, str]) -> str:
    """
    Format tanggal ke dalam Bahasa Indonesia resmi.
    Contoh:
        date(2026, 11, 2) -> "2 November 2026"
    """
    if isinstance(d, str):
        # Asumsikan format YYYY-MM-DD
        d = datetime.strptime(d[:10], "%Y-%m-%d").date()
    elif isinstance(d, datetime):
        d = d.date()

    return f"{d.day} {BULAN_INDONESIA[d.month]} {d.year}"


def translate_feature_name(feature_key: str) -> str:
    """Terjemahkan nama variabel teknis menjadi istilah kebijakan resmi Bahasa Indonesia."""
    return FEATURE_POLICY_MAPPING.get(feature_key, feature_key)


def translate_risk_status(status_key: str) -> str:
    """Terjemahkan status risiko teknis menjadi label kebijakan Bahasa Indonesia."""
    return RISK_STATUS_MAPPING.get(status_key, status_key)

