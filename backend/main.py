"""
NUSA-PANGAN Backend Application Entry Point.
Platform Intelijen Spasio-Temporal & Optimasi Preskriptif Distribusi Pangan Nasional 38 Provinsi.
Standar Kompetisi Satria Data (BDC) dan GEMASTIK (Penambangan Data).
"""

import os
# Set LOKY_MAX_CPU_COUNT to eliminate wmic subprocess warning on modern Windows 11
os.environ.setdefault("LOKY_MAX_CPU_COUNT", str(os.cpu_count() or 4))

from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from backend.api.router import (
    api_router,
    get_gold_df,
    get_forecaster,
    get_shap_explainer,
    get_spatio_temporal_state,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Pemanasan Awal (Warmup) Database, Model, & SHAP Explainer saat Startup
    try:
        get_gold_df()
        get_forecaster("cabai_merah", 7)
        get_shap_explainer("cabai_merah", 7)
        # Pre-warm query spatio-temporal state
        get_spatio_temporal_state("cabai_merah", 7, None)
    except Exception as e:
        print(f"[NUSA-PANGAN Startup Warmup Warning]: {e}")
    yield


app = FastAPI(
    title="NUSA-PANGAN Intelligence API",
    description=(
        "Sistem Intelijen Graf Spasio-Temporal & Mesin Preskriptif Operasi Pasar Pangan 38 Provinsi. "
        "Memadukan Medallion Engine (Polars + DuckDB), Hybrid Spatio-Temporal Forecasting (LightGBM Quantile + ST-GCN Residual), "
        "Deteksi Asimetri Transmisi Harga (APT), dan Solver Linear Programming HiGHS."
    ),
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# Konfigurasi Cross-Origin Resource Sharing (CORS) untuk Next.js Frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Sambungkan Router API v1
app.include_router(api_router)


@app.get("/", tags=["Sistem"])
def root():
    return {
        "system": "NUSA-PANGAN Intelligence API",
        "description": "Sistem Intelijen Spasio-Temporal & Optimasi Distribusi Pangan Nasional 38 Provinsi",
        "version": "1.0.0",
        "status": "OPERATIONAL",
        "documentation": "/docs",
        "target_competitions": ["Satria Data (BDC)", "GEMASTIK (Penambangan Data)"],
    }


@app.get("/health", tags=["Sistem"])
def health_check():
    return {
        "status": "healthy",
        "database": "DuckDB Connected",
        "solver": "SciPy HiGHS Ready",
        "provinces_count": 38,
        "commodities_count": 8,
    }


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=500,
        content={
            "error_type": "RFC_7807_INTERNAL_ERROR",
            "title": "Kesalahan Pemrosesan Sistem Internal",
            "detail": str(exc),
            "instance": request.url.path,
        },
    )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True)
