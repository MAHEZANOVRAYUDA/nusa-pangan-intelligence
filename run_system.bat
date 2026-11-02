@echo off
TITLE NUSA-PANGAN Intelligence Launcher
COLOR 0B

:: Pastikan working directory adalah direktori lokasi script ini
cd /d "%~dp0"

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
    echo Pastikan Python 3.10+ sudah terinstal dan ditambahkan ke PATH.
    pause
    exit /b 1
)

where npm >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js / NPM tidak terdeteksi di PATH system!
    echo Pastikan Node.js 18+ sudah terinstal dan ditambahkan ke PATH.
    pause
    exit /b 1
)

echo [*] Direktori kerja: %CD%
echo.

:: 2. Jalankan Backend FastAPI
echo [*] Menyiapkan backend FastAPI di http://127.0.0.1:8000 ...
start "NUSA-PANGAN Backend (FastAPI)" cmd /k "cd /d ""%~dp0"" && title NUSA-PANGAN Backend && set PYTHONPATH=%~dp0 && python -m uvicorn backend.main:app --host 0.0.0.0 --port 8000 --reload"

:: 3. Tunggu Backend Inisialisasi
echo [*] Menunggu backend FastAPI siap (5 detik)...
timeout /t 5 /nobreak >nul

:: 4. Jalankan Frontend Next.js
echo [*] Menyiapkan frontend Next.js 14 di http://localhost:3000 ...
start "NUSA-PANGAN Frontend (Next.js)" cmd /k "cd /d ""%~dp0frontend"" && title NUSA-PANGAN Frontend && npm run dev"

:: 5. Tunggu Frontend Kompilasi Awal
echo [*] Menunggu frontend siap dan terkompilasi (8 detik)...
timeout /t 8 /nobreak >nul

:: 6. Buka Browser Otomatis
echo [*] Membuka Tactical Command Center di browser default...
start http://localhost:3000

echo.
echo ===============================================================================
echo [SUCCESS] Sistem NUSA-PANGAN Intelligence aktif!
echo   - WebGIS Dashboard : http://localhost:3000
echo   - Backend REST API : http://127.0.0.1:8000/docs
echo   - API Health Check : http://127.0.0.1:8000/health
echo.
echo Catatan:
echo   - Jendela terminal Backend dan Frontend harus tetap terbuka selama penggunaan.
echo   - Jika browser menampilkan 'refused to connect', tunggu beberapa detik lalu
echo     tekan F5 / Refresh karena Next.js sedang menyelesaikan kompilasi awal.
echo ===============================================================================
echo.
pause
