# NUSA-PANGAN Backend Package
import os

# Prevent joblib/loky subprocess wmic lookup error on modern Windows 11
os.environ.setdefault("LOKY_MAX_CPU_COUNT", str(os.cpu_count() or 4))


