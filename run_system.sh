#!/usr/bin/env bash
# ===============================================================================
#                NUSA-PANGAN INTELLIGENCE PLATFORM LAUNCHER
#      Platform Intelijen Pangan Spasio-Temporal & Preskriptif Nasional
#                     Karya GEMASTIK & Satria Data 2026
# ===============================================================================

echo "=== Memulai NUSA-PANGAN Intelligence System ==="

# Check Python
if ! command -v python3 &> /dev/null; then
    echo "[ERROR] Python 3 tidak ditemukan."
    exit 1
fi

# Check Node.js
if ! command -v npm &> /dev/null; then
    echo "[ERROR] NPM / Node.js tidak ditemukan."
    exit 1
fi

export PYTHONPATH="$(pwd)"

echo "[*] Menjalankan Backend FastAPI (port 8000)..."
python3 -m uvicorn backend.main:app --host 0.0.0.0 --port 8000 --reload &
BACKEND_PID=$!

sleep 3

echo "[*] Menjalankan Frontend Next.js (port 3000)..."
cd frontend && npm run dev &
FRONTEND_PID=$!

echo "[SUCCESS] Sistem aktif:"
echo "  - Backend API: http://localhost:8000/docs"
echo "  - Command Center: http://localhost:3000"

trap "kill $BACKEND_PID $FRONTEND_PID; exit 0" SIGINT SIGTERM

wait

