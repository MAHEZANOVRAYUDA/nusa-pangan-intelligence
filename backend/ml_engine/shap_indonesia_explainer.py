"""
NUSA-PANGAN Indonesian SHAP Explainability Engine:
Menghitung kontribusi eksak setiap fitur terhadap prediksi lonjakan harga (TreeSHAP)
dalam satuan Rupiah per Kilogram (Rp/Kg) dan menerjemahkannya ke dalam terminologi
kebijakan resmi Bapanas, Bank Indonesia, dan Kemendagri.
"""

from dataclasses import dataclass, asdict
from typing import List, Dict, Any, Optional
import numpy as np
import polars as pl
import shap

from backend.ml_engine.spatio_temporal_forecaster import (
    HybridSpatioTemporalForecaster,
    FEATURE_COLUMNS,
)
from backend.utils.indonesian_formatter import (
    translate_feature_name,
    _format_number_id,
)


@dataclass
class FeatureImpactDetail:
    feature_key: str
    policy_label: str
    impact_rp: float
    formatted_impact: str
    direction: str  # "UP" atau "DOWN"
    feature_value: float

    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)


class IndonesianShapExplainer:
    """
    Penerjemah Explainable AI (XAI) untuk Dewan Juri dan Analis Kebijakan:
    Menggunakan TreeExplainer pada model LightGBM Median (P50) untuk mengatribusikan
    pengaruh cuaca, jarak logistik, momen keagamaan, dan rambatan harga hulu.
    """

    def __init__(self, forecaster: HybridSpatioTemporalForecaster):
        self.forecaster = forecaster
        # Inisialisasi TreeExplainer pada model P50 (median)
        self.explainer = shap.TreeExplainer(self.forecaster.model_p50)
        self.base_value = float(
            self.explainer.expected_value
            if isinstance(self.explainer.expected_value, (int, float, np.floating))
            else self.explainer.expected_value[0]
        )

    def explain_region_prediction(
        self, df_row: pl.DataFrame, top_k: int = 5
    ) -> Dict[str, Any]:
        """
        Menghasilkan rincian penjelasan SHAP dalam Bahasa Indonesia
        untuk satu baris observasi wilayah.
        """
        df_row = self.forecaster._ensure_features(df_row)
        valid_row = df_row.drop_nulls(subset=FEATURE_COLUMNS)
        if valid_row.height == 0:
            raise ValueError("Row contains null in essential feature columns.")

        first_row = valid_row.head(1)
        X = first_row.select(FEATURE_COLUMNS).to_numpy()

        # Hitung kontribusi SHAP
        shap_vals = self.explainer.shap_values(X)
        if isinstance(shap_vals, list):
            shap_vec = shap_vals[0][0]
        else:
            shap_vec = shap_vals[0]

        pred_p50 = float(self.forecaster.model_p50.predict(X)[0])

        region_id = str(first_row["region_id"][0])
        commodity_id = str(first_row["commodity_id"][0])
        obs_date = str(first_row["obs_date"][0])

        drivers: List[FeatureImpactDetail] = []
        for i, feat_key in enumerate(FEATURE_COLUMNS):
            val_rp = float(shap_vec[i])
            feat_val = float(X[0, i])

            # Label resmi Bahasa Indonesia (Standar Bapanas & Kemendagri)
            policy_label = translate_feature_name(feat_key)

            # Tambahkan penegasan label khusus untuk pilar utama
            if feat_key == "spatial_lag_price":
                policy_label = "Rambatan Harga Provinsi Pemasok"
            elif feat_key == "price_cons_lag_1":
                policy_label = "Inersia Harga Pasar Konsumen (H-1)"
            elif feat_key == "day_of_year":
                policy_label = "Siklus Musiman & Kalender Tanam"
            elif feat_key == "ndvi_zonal_mean":
                policy_label = "Indeks Vegetasi Sentra (NDVI Satelit)"
            elif feat_key == "price_spread_pct":
                policy_label = "Disparitas Margin Petani-Pedagang"
            elif feat_key == "price_cons_lag_3":
                policy_label = "Tren Pergerakan Harga Mingguan (H-3)"
            elif feat_key == "rainfall_mm":
                policy_label = "Curah Hujan Sentra Produksi (BMKG)"

            direction = "UP" if val_rp >= 0 else "DOWN"
            sign_char = "+" if val_rp >= 0 else "-"
            formatted_impact = f"{sign_char}Rp {_format_number_id(abs(val_rp), 0)}/Kg"

            drivers.append(FeatureImpactDetail(
                feature_key=feat_key,
                policy_label=policy_label,
                impact_rp=round(val_rp, 2),
                formatted_impact=formatted_impact,
                direction=direction,
                feature_value=round(feat_val, 3),
            ))

        # Urutkan berdasarkan dampak absolut tertinggi
        drivers.sort(key=lambda d: abs(d.impact_rp), reverse=True)
        top_drivers = [d.to_dict() for d in drivers[:top_k]]

        return {
            "region_id": region_id,
            "commodity_id": commodity_id,
            "obs_date": obs_date,
            "pred_price_p50": round(pred_p50, 2),
            "base_price_p50": round(self.base_value, 2),
            "top_drivers": top_drivers,
        }

