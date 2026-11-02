# ===============================================================================
#                NUSA-PANGAN INTELLIGENCE PLATFORM LAUNCHER (PowerShell)
#      Platform Intelijen Pangan Spasio-Temporal & Preskriptif Nasional
#                     Karya GEMASTIK & Satria Data 2026
# ===============================================================================

$ErrorActionPreference = "Stop"
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $ScriptDir

Write-Host "===============================================================================" -ForegroundColor Cyan
Write-Host "              NUSA-PANGAN INTELLIGENCE PLATFORM (PowerShell)" -ForegroundColor Cyan
Write-Host "===============================================================================" -ForegroundColor Cyan
Write-Host ""

# 1. Verifikasi dependensi
if (-not (Get-Command python -ErrorAction SilentlyContinue)) {
    Write-Host "[ERROR] Python tidak terdeteksi di PATH!" -ForegroundColor Red
    exit 1
}
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
    Write-Host "[ERROR] Node.js / NPM tidak terdeteksi di PATH!" -ForegroundColor Red
    exit 1
}

Write-Host "[*] Direktori: $ScriptDir" -ForegroundColor Gray

# 2. Jalankan Backend
Write-Host "[*] Menjalankan Backend FastAPI (port 8000)..." -ForegroundColor Yellow
$backendProcess = Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$env:PYTHONPATH='$ScriptDir'; Set-Location '$ScriptDir'; Write-Host '=== NUSA-PANGAN Backend ===' -ForegroundColor Green; python -m uvicorn backend.main:app --host 0.0.0.0 --port 8000 --reload" -PassThru

Start-Sleep -Seconds 4

# 3. Jalankan Frontend
Write-Host "[*] Menjalankan Frontend Next.js 14 (port 3000)..." -ForegroundColor Yellow
$frontendDir = Join-Path $ScriptDir "frontend"
$frontendProcess = Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$frontendDir'; Write-Host '=== NUSA-PANGAN Frontend ===' -ForegroundColor Green; npm run dev" -PassThru

Start-Sleep -Seconds 6

# 4. Buka Browser
Write-Host "[*] Membuka http://localhost:3000 di browser..." -ForegroundColor Green
Start-Process "http://localhost:3000"

Write-Host ""
Write-Host "===============================================================================" -ForegroundColor Cyan
Write-Host "[SUCCESS] Kedua server aktif di latar belakang:" -ForegroundColor Green
Write-Host "  - Frontend : http://localhost:3000" -ForegroundColor White
Write-Host "  - Backend  : http://127.0.0.1:8000/docs" -ForegroundColor White
Write-Host "Tutup jendela terminal masing-masing untuk menghentikan server." -ForegroundColor Gray
Write-Host "===============================================================================" -ForegroundColor Cyan

