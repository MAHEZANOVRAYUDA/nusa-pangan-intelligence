"""
NUSA-PANGAN Master Data: 38 Provinsi Indonesia, 8 Komoditas Pangan Strategis,
dan Graf Koridor Distribusi Logistik Antardaerah.

Mengacu pada kode baku BPS / Kemendagri, data spasial topografi DEMNAS,
dan jaringan jalur logistik darat serta Tol Laut antarpulau.
"""

from typing import List, Dict, Any, Optional
import h3

# -------------------------------------------------------------------------
# 1. Master Data 38 Provinsi di Indonesia
# -------------------------------------------------------------------------
RAW_PROVINCES: List[Dict[str, Any]] = [
    # Pulau Sumatera
    {"region_id": "11", "region_name": "Aceh", "island_group": "Sumatera", "lat": 4.6951, "lon": 96.7494, "pop": 5407900, "agri_ha": 310500, "typology": "SURPLUS_PRODUCER"},
    {"region_id": "12", "region_name": "Sumatera Utara", "island_group": "Sumatera", "lat": 2.1154, "lon": 99.5451, "pop": 15115200, "agri_ha": 448200, "typology": "SURPLUS_PRODUCER"},
    {"region_id": "13", "region_name": "Sumatera Barat", "island_group": "Sumatera", "lat": -0.7399, "lon": 100.8000, "pop": 5640600, "agri_ha": 298400, "typology": "SURPLUS_PRODUCER"},
    {"region_id": "14", "region_name": "Riau", "island_group": "Sumatera", "lat": 0.2933, "lon": 101.7068, "pop": 6614400, "agri_ha": 94500, "typology": "CONSUMPTION_DEFICIT"},
    {"region_id": "15", "region_name": "Jambi", "island_group": "Sumatera", "lat": -1.4852, "lon": 102.4381, "pop": 3677500, "agri_ha": 115200, "typology": "CONSUMPTION_DEFICIT"},
    {"region_id": "16", "region_name": "Sumatera Selatan", "island_group": "Sumatera", "lat": -3.3194, "lon": 104.9147, "pop": 8657000, "agri_ha": 539000, "typology": "SURPLUS_PRODUCER"},
    {"region_id": "17", "region_name": "Bengkulu", "island_group": "Sumatera", "lat": -3.5778, "lon": 102.3464, "pop": 2060100, "agri_ha": 82000, "typology": "CONSUMPTION_DEFICIT"},
    {"region_id": "18", "region_name": "Lampung", "island_group": "Sumatera", "lat": -4.5586, "lon": 105.4068, "pop": 9176600, "agri_ha": 542000, "typology": "SURPLUS_PRODUCER"},
    {"region_id": "19", "region_name": "Kepulauan Bangka Belitung", "island_group": "Sumatera", "lat": -2.7411, "lon": 106.4406, "pop": 1494600, "agri_ha": 35000, "typology": "CONSUMPTION_DEFICIT"},
    {"region_id": "21", "region_name": "Kepulauan Riau", "island_group": "Sumatera", "lat": 3.9456, "lon": 108.1429, "pop": 2153900, "agri_ha": 14000, "typology": "CONSUMPTION_DEFICIT"},

    # Pulau Jawa & Bali
    {"region_id": "31", "region_name": "DKI Jakarta", "island_group": "Jawa-Bali", "lat": -6.2088, "lon": 106.8456, "pop": 10672100, "agri_ha": 400, "typology": "CONSUMPTION_DEFICIT"},
    {"region_id": "32", "region_name": "Jawa Barat", "island_group": "Jawa-Bali", "lat": -6.9175, "lon": 107.6191, "pop": 49405800, "agri_ha": 925000, "typology": "SURPLUS_PRODUCER"},
    {"region_id": "33", "region_name": "Jawa Tengah", "island_group": "Jawa-Bali", "lat": -7.1510, "lon": 110.1403, "pop": 37227600, "agri_ha": 1040000, "typology": "SURPLUS_PRODUCER"},
    {"region_id": "34", "region_name": "DI Yogyakarta", "island_group": "Jawa-Bali", "lat": -7.7956, "lon": 110.3695, "pop": 3762200, "agri_ha": 110000, "typology": "TRANSIT_HUB"},
    {"region_id": "35", "region_name": "Jawa Timur", "island_group": "Jawa-Bali", "lat": -7.5361, "lon": 112.2384, "pop": 41144000, "agri_ha": 1215000, "typology": "SURPLUS_PRODUCER"},
    {"region_id": "36", "region_name": "Banten", "island_group": "Jawa-Bali", "lat": -6.4058, "lon": 106.0640, "pop": 12252000, "agri_ha": 330000, "typology": "TRANSIT_HUB"},
    {"region_id": "51", "region_name": "Bali", "island_group": "Jawa-Bali", "lat": -8.4095, "lon": 115.1889, "pop": 4414400, "agri_ha": 112000, "typology": "TRANSIT_HUB"},

    # Kepulauan Nusa Tenggara
    {"region_id": "52", "region_name": "Nusa Tenggara Barat", "island_group": "Nusa Tenggara", "lat": -8.6529, "lon": 117.3616, "pop": 5473700, "agri_ha": 275000, "typology": "SURPLUS_PRODUCER"},
    {"region_id": "53", "region_name": "Nusa Tenggara Timur", "island_group": "Nusa Tenggara", "lat": -8.6574, "lon": 121.0794, "pop": 5541400, "agri_ha": 190000, "typology": "CONSUMPTION_DEFICIT"},

    # Pulau Kalimantan
    {"region_id": "61", "region_name": "Kalimantan Barat", "island_group": "Kalimantan", "lat": -0.2787, "lon": 111.4753, "pop": 5541300, "agri_ha": 240000, "typology": "CONSUMPTION_DEFICIT"},
    {"region_id": "62", "region_name": "Kalimantan Tengah", "island_group": "Kalimantan", "lat": -1.6815, "lon": 113.3824, "pop": 2741100, "agri_ha": 185000, "typology": "CONSUMPTION_DEFICIT"},
    {"region_id": "63", "region_name": "Kalimantan Selatan", "island_group": "Kalimantan", "lat": -3.0926, "lon": 115.2838, "pop": 4182100, "agri_ha": 290000, "typology": "SURPLUS_PRODUCER"},
    {"region_id": "64", "region_name": "Kalimantan Timur", "island_group": "Kalimantan", "lat": 0.5387, "lon": 116.4194, "pop": 3891000, "agri_ha": 76000, "typology": "CONSUMPTION_DEFICIT"},
    {"region_id": "65", "region_name": "Kalimantan Utara", "island_group": "Kalimantan", "lat": 3.0731, "lon": 116.0414, "pop": 727800, "agri_ha": 22000, "typology": "CONSUMPTION_DEFICIT"},

    # Pulau Sulawesi
    {"region_id": "71", "region_name": "Sulawesi Utara", "island_group": "Sulawesi", "lat": 0.6247, "lon": 123.9750, "pop": 2666800, "agri_ha": 85000, "typology": "CONSUMPTION_DEFICIT"},
    {"region_id": "72", "region_name": "Sulawesi Tengah", "island_group": "Sulawesi", "lat": -1.4300, "lon": 121.4456, "pop": 3086800, "agri_ha": 195000, "typology": "SURPLUS_PRODUCER"},
    {"region_id": "73", "region_name": "Sulawesi Selatan", "island_group": "Sulawesi", "lat": -3.6687, "lon": 119.9741, "pop": 9225800, "agri_ha": 680000, "typology": "SURPLUS_PRODUCER"},
    {"region_id": "74", "region_name": "Sulawesi Tenggara", "island_group": "Sulawesi", "lat": -4.1449, "lon": 122.1746, "pop": 2701700, "agri_ha": 115000, "typology": "CONSUMPTION_DEFICIT"},
    {"region_id": "75", "region_name": "Gorontalo", "island_group": "Sulawesi", "lat": 0.6999, "lon": 122.4467, "pop": 1204000, "agri_ha": 55000, "typology": "CONSUMPTION_DEFICIT"},
    {"region_id": "76", "region_name": "Sulawesi Barat", "island_group": "Sulawesi", "lat": -2.8441, "lon": 119.2321, "pop": 1458600, "agri_ha": 89000, "typology": "TRANSIT_HUB"},

    # Kepulauan Maluku & Pulau Papua (Termasuk 4 DOB Pemekaran Papua)
    {"region_id": "81", "region_name": "Maluku", "island_group": "Maluku-Papua", "lat": -3.2385, "lon": 130.1453, "pop": 1881700, "agri_ha": 42000, "typology": "CONSUMPTION_DEFICIT"},
    {"region_id": "82", "region_name": "Maluku Utara", "island_group": "Maluku-Papua", "lat": 1.5709, "lon": 127.8088, "pop": 1319300, "agri_ha": 38000, "typology": "CONSUMPTION_DEFICIT"},
    {"region_id": "91", "region_name": "Papua Barat", "island_group": "Maluku-Papua", "lat": -1.3361, "lon": 133.1747, "pop": 561400, "agri_ha": 26000, "typology": "CONSUMPTION_DEFICIT"},
    {"region_id": "92", "region_name": "Papua", "island_group": "Maluku-Papua", "lat": -2.5337, "lon": 140.7181, "pop": 1035000, "agri_ha": 48000, "typology": "CONSUMPTION_DEFICIT"},
    {"region_id": "93", "region_name": "Papua Selatan", "island_group": "Maluku-Papua", "lat": -7.5000, "lon": 139.5000, "pop": 522200, "agri_ha": 95000, "typology": "SURPLUS_PRODUCER"},
    {"region_id": "94", "region_name": "Papua Tengah", "island_group": "Maluku-Papua", "lat": -3.5000, "lon": 136.0000, "pop": 1431000, "agri_ha": 31000, "typology": "CONSUMPTION_DEFICIT"},
    {"region_id": "95", "region_name": "Papua Pegunungan", "island_group": "Maluku-Papua", "lat": -4.2000, "lon": 139.0000, "pop": 1430500, "agri_ha": 28000, "typology": "CONSUMPTION_DEFICIT"},
    {"region_id": "96", "region_name": "Papua Barat Daya", "island_group": "Maluku-Papua", "lat": -1.0000, "lon": 131.5000, "pop": 617700, "agri_ha": 19000, "typology": "CONSUMPTION_DEFICIT"},
]

# Enrich with H3 center indices and normalized structure
PROVINCES_38: List[Dict[str, Any]] = []
for p in RAW_PROVINCES:
    h3_idx = h3.latlng_to_cell(p["lat"], p["lon"], res=6)
    PROVINCES_38.append({
        "region_id": p["region_id"],
        "region_name": p["region_name"],
        "region_level": "PROVINCE",
        "island_group": p["island_group"],
        "centroid_lat": p["lat"],
        "centroid_lon": p["lon"],
        "h3_center_index": h3_idx,
        "population": p["pop"],
        "agri_land_area_ha": float(p["agri_ha"]),
        "typology": p["typology"],
    })

# Fast lookup map
PROVINCES_MAP: Dict[str, Dict[str, Any]] = {p["region_id"]: p for p in PROVINCES_38}


# -------------------------------------------------------------------------
# 2. Master Data 8 Komoditas Pangan Strategis (Volatile Food)
# -------------------------------------------------------------------------
COMMODITIES_8: List[Dict[str, Any]] = [
    {
        "commodity_id": "beras_medium",
        "commodity_name": "Beras Medium",
        "unit": "Rp/Kg",
        "het_hap_reference": 12500.0,
        "perishability_factor": 0.05,
        "inflation_weight": 0.0825,
        "description": "Komoditas pangan pokok strategis nasional"
    },
    {
        "commodity_id": "beras_premium",
        "commodity_name": "Beras Premium",
        "unit": "Rp/Kg",
        "het_hap_reference": 14900.0,
        "perishability_factor": 0.05,
        "inflation_weight": 0.0610,
        "description": "Beras mutu tinggi dengan standar patahan minimal"
    },
    {
        "commodity_id": "cabai_merah",
        "commodity_name": "Cabai Merah Keriting",
        "unit": "Rp/Kg",
        "het_hap_reference": 55000.0,
        "perishability_factor": 0.35,
        "inflation_weight": 0.1240,
        "description": "Penyumbang volatilitas inflasi pangan hortikultura tertinggi"
    },
    {
        "commodity_id": "cabai_rawit",
        "commodity_name": "Cabai Rawit Merah",
        "unit": "Rp/Kg",
        "het_hap_reference": 57000.0,
        "perishability_factor": 0.35,
        "inflation_weight": 0.1015,
        "description": "Komoditas rentan guncangan iklim dan cuaca ekstrem"
    },
    {
        "commodity_id": "bawang_merah",
        "commodity_name": "Bawang Merah Lokal",
        "unit": "Rp/Kg",
        "het_hap_reference": 41500.0,
        "perishability_factor": 0.25,
        "inflation_weight": 0.0850,
        "description": "Sentra utama Brebes, Nganjuk, Enrekang, dan Bima"
    },
    {
        "commodity_id": "bawang_putih",
        "commodity_name": "Bawang Putih Honan/Kating",
        "unit": "Rp/Kg",
        "het_hap_reference": 40000.0,
        "perishability_factor": 0.15,
        "inflation_weight": 0.0510,
        "description": "Tergantung pada stabilitas distribusi dan pasokan pelabuhan"
    },
    {
        "commodity_id": "telur_ayam",
        "commodity_name": "Telur Ayam Ras",
        "unit": "Rp/Kg",
        "het_hap_reference": 30000.0,
        "perishability_factor": 0.15,
        "inflation_weight": 0.0920,
        "description": "Sensitif terhadap harga pakan jagung dan transmisi logistik"
    },
    {
        "commodity_id": "minyak_goreng",
        "commodity_name": "Minyak Goreng Sawit Kemasan",
        "unit": "Rp/Liter",
        "het_hap_reference": 17500.0,
        "perishability_factor": 0.02,
        "inflation_weight": 0.0730,
        "description": "Komoditas Minyakita & kemasan dengan rantai pasok DMO/DPO"
    },
]

COMMODITIES_MAP: Dict[str, Dict[str, Any]] = {c["commodity_id"]: c for c in COMMODITIES_8}


# -------------------------------------------------------------------------
# 3. Graf Jaringan Koridor Distribusi Logistik Perdagangan Antardaerah (Edges E_t)
# -------------------------------------------------------------------------
def _create_corridor(
    origin: str,
    dest: str,
    mode: str,
    dist_km: float,
    hours: float,
    slope: float,
    cost_ton_km: float,
    cap_ton_day: float,
    weight: float,
) -> Dict[str, Any]:
    return {
        "corridor_id": f"{origin}_{dest}_{mode}",
        "origin_region_id": origin,
        "dest_region_id": dest,
        "transport_mode": mode,
        "distance_km": float(dist_km),
        "mean_transit_hours": float(hours),
        "slope_roughness_index": float(slope),
        "base_cost_rp_per_ton_km": float(cost_ton_km),
        "max_capacity_ton_per_day": float(cap_ton_day),
        "historical_flow_weight": float(weight),
    }


TRADE_CORRIDORS: List[Dict[str, Any]] = []

# A. Koridor Darat Trans-Jawa (Tol Trans-Jawa & Jalur Pantura)
# 36: Banten, 31: DKI, 32: Jabar, 33: Jateng, 34: DIY, 35: Jatim
TRADE_CORRIDORS.extend([
    _create_corridor("36", "31", "ROAD_HIGHWAY", 95, 2.5, 0.15, 1250, 4500, 0.85),
    _create_corridor("31", "36", "ROAD_HIGHWAY", 95, 2.5, 0.15, 1250, 3000, 0.70),
    _create_corridor("32", "31", "ROAD_HIGHWAY", 150, 3.5, 0.35, 1300, 6500, 0.95),
    _create_corridor("31", "32", "ROAD_HIGHWAY", 150, 3.5, 0.35, 1300, 4000, 0.80),
    _create_corridor("32", "33", "ROAD_HIGHWAY", 280, 5.0, 0.25, 1200, 3800, 0.75),
    _create_corridor("33", "32", "ROAD_HIGHWAY", 280, 5.0, 0.25, 1200, 4200, 0.85),
    _create_corridor("33", "31", "ROAD_HIGHWAY", 430, 6.5, 0.20, 1150, 5000, 0.90),
    _create_corridor("33", "34", "ROAD_HIGHWAY", 120, 2.8, 0.30, 1350, 2500, 0.80),
    _create_corridor("34", "33", "ROAD_HIGHWAY", 120, 2.8, 0.30, 1350, 2000, 0.70),
    _create_corridor("33", "35", "ROAD_HIGHWAY", 310, 5.2, 0.20, 1150, 4800, 0.90),
    _create_corridor("35", "33", "ROAD_HIGHWAY", 310, 5.2, 0.20, 1150, 4800, 0.90),
    _create_corridor("35", "31", "ROAD_HIGHWAY", 780, 10.5, 0.18, 1100, 6000, 0.95),
    _create_corridor("31", "35", "ROAD_HIGHWAY", 780, 10.5, 0.18, 1100, 3500, 0.65),
    _create_corridor("35", "34", "ROAD_HIGHWAY", 330, 5.5, 0.25, 1250, 2200, 0.75),
])

# B. Koridor Penyeberangan Jawa-Sumatera (Merak-Bakauheni) & Trans-Sumatera
# 18: Lampung, 16: Sumsel, 15: Jambi, 14: Riau, 13: Sumbar, 17: Bengkulu, 12: Sumut, 11: Aceh
TRADE_CORRIDORS.extend([
    _create_corridor("36", "18", "SEA_FERRY", 32, 2.0, 0.05, 1950, 7500, 0.95),
    _create_corridor("18", "36", "SEA_FERRY", 32, 2.0, 0.05, 1950, 7500, 0.95),
    _create_corridor("18", "31", "MULTIMODAL", 240, 5.5, 0.20, 1450, 4500, 0.90),
    _create_corridor("18", "16", "ROAD_HIGHWAY", 370, 5.0, 0.20, 1250, 4200, 0.88),
    _create_corridor("16", "18", "ROAD_HIGHWAY", 370, 5.0, 0.20, 1250, 3500, 0.80),
    _create_corridor("16", "15", "ROAD_HIGHWAY", 260, 4.5, 0.25, 1300, 3100, 0.82),
    _create_corridor("15", "14", "ROAD_HIGHWAY", 310, 6.0, 0.22, 1350, 2800, 0.80),
    _create_corridor("13", "14", "ROAD_HIGHWAY", 320, 7.5, 0.65, 1600, 3200, 0.92), # Rute rawan longsor Sumbar-Riau
    _create_corridor("13", "16", "ROAD_HIGHWAY", 520, 11.0, 0.55, 1500, 2400, 0.78),
    _create_corridor("13", "17", "ROAD_HIGHWAY", 440, 9.5, 0.60, 1550, 1800, 0.70),
    _create_corridor("17", "16", "ROAD_HIGHWAY", 290, 6.5, 0.55, 1450, 1900, 0.72),
    _create_corridor("14", "12", "ROAD_HIGHWAY", 460, 8.5, 0.25, 1300, 3500, 0.85),
    _create_corridor("12", "11", "ROAD_HIGHWAY", 550, 12.0, 0.40, 1400, 2600, 0.82),
    _create_corridor("11", "12", "ROAD_HIGHWAY", 550, 12.0, 0.40, 1400, 2400, 0.78),
])

# C. Koridor Pulau Bangka Belitung & Kepulauan Riau (Laut / Tol Laut)
# 19: Babel, 21: Kepri
TRADE_CORRIDORS.extend([
    _create_corridor("16", "19", "SEA_FERRY", 90, 4.0, 0.05, 1800, 2000, 0.85),
    _create_corridor("31", "19", "TOL_LAUT", 460, 22.0, 0.05, 950, 2500, 0.80),
    _create_corridor("14", "21", "SEA_FERRY", 180, 7.0, 0.05, 1750, 2800, 0.90),
    _create_corridor("31", "21", "TOL_LAUT", 880, 34.0, 0.05, 850, 3500, 0.88),
    _create_corridor("12", "21", "TOL_LAUT", 620, 26.0, 0.05, 900, 2200, 0.75),
])

# D. Koridor Jawa - Bali - Nusa Tenggara (Penyeberangan Selat Bali & Selat Lombok)
# 51: Bali, 52: NTB, 53: NTT
TRADE_CORRIDORS.extend([
    _create_corridor("35", "51", "SEA_FERRY", 45, 1.5, 0.10, 1850, 4500, 0.95),
    _create_corridor("51", "35", "SEA_FERRY", 45, 1.5, 0.10, 1850, 3200, 0.80),
    _create_corridor("51", "52", "SEA_FERRY", 65, 4.5, 0.10, 1900, 3000, 0.90),
    _create_corridor("52", "51", "SEA_FERRY", 65, 4.5, 0.10, 1900, 2800, 0.85),
    _create_corridor("52", "53", "SEA_FERRY", 180, 10.0, 0.10, 1950, 1900, 0.78),
    _create_corridor("35", "52", "MULTIMODAL", 520, 16.0, 0.25, 1400, 2600, 0.88),
    _create_corridor("35", "53", "TOL_LAUT", 980, 38.0, 0.05, 800, 2200, 0.82),
])

# E. Koridor Jawa - Kalimantan (Tol Laut & Trans-Kalimantan)
# 61: Kalbar, 62: Kalteng, 63: Kalsel, 64: Kaltim, 65: Kaltara
TRADE_CORRIDORS.extend([
    _create_corridor("31", "61", "TOL_LAUT", 750, 32.0, 0.05, 880, 3800, 0.88),
    _create_corridor("35", "63", "TOL_LAUT", 520, 20.0, 0.05, 820, 5000, 0.95),
    _create_corridor("63", "62", "ROAD_HIGHWAY", 190, 4.5, 0.20, 1300, 2600, 0.85),
    _create_corridor("63", "64", "ROAD_HIGHWAY", 480, 9.0, 0.30, 1400, 3200, 0.90),
    _create_corridor("35", "64", "TOL_LAUT", 890, 34.0, 0.05, 850, 4500, 0.92),
    _create_corridor("64", "65", "ROAD_HIGHWAY", 580, 13.0, 0.45, 1650, 1500, 0.75),
    _create_corridor("73", "64", "TOL_LAUT", 540, 22.0, 0.05, 880, 2800, 0.82),
])

# F. Koridor Jawa - Sulawesi (Hub Makassar & Trans-Sulawesi)
# 71: Sulut, 72: Sulteng, 73: Sulsel, 74: Sultra, 75: Gorontalo, 76: Sulbar
TRADE_CORRIDORS.extend([
    _create_corridor("35", "73", "TOL_LAUT", 820, 30.0, 0.05, 800, 6500, 0.98),
    _create_corridor("73", "35", "TOL_LAUT", 820, 30.0, 0.05, 800, 5200, 0.90),
    _create_corridor("73", "76", "ROAD_HIGHWAY", 410, 8.5, 0.40, 1450, 2400, 0.85),
    _create_corridor("73", "72", "ROAD_HIGHWAY", 780, 16.0, 0.50, 1500, 2600, 0.82),
    _create_corridor("73", "74", "ROAD_HIGHWAY", 450, 10.0, 0.45, 1450, 2500, 0.84),
    _create_corridor("72", "75", "ROAD_HIGHWAY", 420, 9.0, 0.40, 1400, 1900, 0.80),
    _create_corridor("75", "71", "ROAD_HIGHWAY", 390, 8.0, 0.35, 1350, 2200, 0.85),
    _create_corridor("35", "71", "TOL_LAUT", 1650, 60.0, 0.05, 750, 3200, 0.82),
])

# G. Koridor Kawasan Timur Indonesia (Maluku & Pulau Papua)
# 81: Maluku, 82: Malut, 91: Papua Barat, 92: Papua, 93: Papua Selatan, 94: Papua Tengah, 95: Papua Pegunungan, 96: Papua Barat Daya
TRADE_CORRIDORS.extend([
    _create_corridor("73", "81", "TOL_LAUT", 980, 36.0, 0.05, 820, 3500, 0.92),
    _create_corridor("35", "81", "TOL_LAUT", 1750, 64.0, 0.05, 760, 4000, 0.88),
    _create_corridor("73", "82", "TOL_LAUT", 1150, 42.0, 0.05, 840, 2600, 0.85),
    _create_corridor("81", "96", "TOL_LAUT", 560, 22.0, 0.05, 900, 2800, 0.90),
    _create_corridor("35", "96", "TOL_LAUT", 2150, 78.0, 0.05, 720, 3500, 0.88),
    _create_corridor("96", "91", "ROAD_HIGHWAY", 490, 11.0, 0.45, 1600, 1800, 0.80),
    _create_corridor("96", "92", "TOL_LAUT", 1020, 38.0, 0.05, 850, 2600, 0.85),
    _create_corridor("92", "94", "MULTIMODAL", 450, 18.0, 0.75, 2400, 1200, 0.70), # Jalur pegunungan sulit
    _create_corridor("92", "95", "MULTIMODAL", 320, 14.0, 0.85, 2800, 950, 0.65),  # Ekstrem topografi Wamena
    _create_corridor("92", "93", "TOL_LAUT", 1250, 48.0, 0.05, 900, 1600, 0.72),
    _create_corridor("93", "92", "TOL_LAUT", 1250, 48.0, 0.05, 900, 1800, 0.75),
    _create_corridor("73", "96", "TOL_LAUT", 1450, 52.0, 0.05, 780, 3100, 0.86),
])


# -------------------------------------------------------------------------
# Helper Functions
# -------------------------------------------------------------------------
def get_province_by_id(region_id: str) -> Optional[Dict[str, Any]]:
    """Ambil data master satu provinsi berdasarkan kode BPS/Kemendagri."""
    return PROVINCES_MAP.get(str(region_id))


def get_commodity_by_id(commodity_id: str) -> Optional[Dict[str, Any]]:
    """Ambil data master satu komoditas strategis."""
    return COMMODITIES_MAP.get(commodity_id)


def get_provinces_by_typology(typology: str) -> List[Dict[str, Any]]:
    """Filter provinsi berdasarkan tipologi (SURPLUS_PRODUCER, TRANSIT_HUB, CONSUMPTION_DEFICIT)."""
    return [p for p in PROVINCES_38 if p["typology"] == typology]


def get_connected_corridors(
    origin_id: Optional[str] = None, dest_id: Optional[str] = None
) -> List[Dict[str, Any]]:
    """Ambil koridor perdagangan berdasarkan simpul asal atau tujuan."""
    results = TRADE_CORRIDORS
    if origin_id:
        results = [e for e in results if e["origin_region_id"] == str(origin_id)]
    if dest_id:
        results = [e for e in results if e["dest_region_id"] == str(dest_id)]
    return results

