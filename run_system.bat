@echo off
TITLE NUSA-PANGAN Intelligence Launcher
COLOR 0B

echo ===============================================================================
echo                NUSA-PANGAN INTELLIGENCE PLATFORM LAUNCHER
echo      Platform Intelijen Pangan Spasio-Temporal & Preskriptif Nasional
echo                     Karya GEMASTIK & Satria Data 2026
echo ===============================================================================
echo.

:: 1. Verifikasi Lingkungan
where python >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Python tidak terdeteksi di PATH system!
    pause
    exit /b 1
)

where npm >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js / NPM tidak terdeteksi di PATH system!
    pause
    exit /b 1
)

echo [*] Menyiapkan backend FastAPI di http://localhost:8000 ...
set PYTHONPATH=%CD%
start "NUSA-PANGAN Backend (FastAPI)" cmd /k "title NUSA-PANGAN Backend && python -m uvicorn backend.main:app --host 0.0.0.0 --port 8000 --reload"

echo [*] Menunggu backend FastAPI siap dalam 3 detik ...
timeout /t 3 /nobreak >nul

echo [*] Menyiapkan frontend Next.js 14 di http://localhost:3000 ...
start "NUSA-PANGAN Frontend (Next.js)" cmd /k "title NUSA-PANGAN Frontend && cd frontend && npm run dev"

echo [*] Menunggu frontend siap ...
timeout /t 5 /nobreak >nul

echo [*] Membuka Tactical Command Center di browser ...
start http://localhost:3000

echo.
echo ===============================================================================
echo [SUCCESS] Sistem NUSA-PANGAN Intelligence berhasil dijalankan!
echo   - Backend REST API : http://localhost:8000/docs
echo   - WebGIS Dashboard : http://localhost:3000
echo   - Tekan Ctrl+C pada jendela terminal masing-masing untuk menghentikan layanan.
echo ===============================================================================
echo.
pause
