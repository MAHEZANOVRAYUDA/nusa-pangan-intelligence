import time
import os
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC

os.makedirs("docs/images", exist_ok=True)

options = Options()
options.add_argument("--headless=new")
options.add_argument("--window-size=1920,1080")
options.add_argument("--disable-gpu")
options.add_argument("--no-sandbox")
options.add_argument("--force-device-scale-factor=1")

driver = webdriver.Chrome(options=options)
wait = WebDriverWait(driver, 10)

try:
    print("Navigating to http://localhost:3000...")
    driver.get("http://localhost:3000")
    time.sleep(6)  # Wait for GeoJSON and WebGL Deck.gl to render

    # 1. Main Overview
    driver.save_screenshot("docs/images/01_nusa_pangan_overview.png")
    print("[OK] Captured 01_nusa_pangan_overview.png")

    # 2. Run Prescriptive Solver
    try:
        # Find and click tab 2 if needed or click "JALANKAN SOLVER PRESKRIPTIF (HIGHS)"
        buttons = driver.find_elements(By.TAG_NAME, "button")
        solver_btn = None
        for btn in buttons:
            if "JALANKAN SOLVER" in btn.text.upper() or "SIMULATOR" in btn.text.upper():
                btn.click()
                time.sleep(1)
                break
        
        # Click the actual solver button if in tab
        buttons = driver.find_elements(By.TAG_NAME, "button")
        for btn in buttons:
            if "JALANKAN SOLVER" in btn.text.upper():
                btn.click()
                time.sleep(3)
                break

        driver.save_screenshot("docs/images/02_prescriptive_solver_results.png")
        print("[OK] Captured 02_prescriptive_solver_results.png")
    except Exception as e:
        print(f"Error capturing solver screenshot: {e}")

    # 3. Click Province Jambi & TreeSHAP Tab
    try:
        # Switch back to TreeSHAP tab
        buttons = driver.find_elements(By.TAG_NAME, "button")
        for btn in buttons:
            if "DIAGNOSA KAUSAL" in btn.text.upper():
                btn.click()
                time.sleep(1)
                break

        # Click Jambi row in table
        rows = driver.find_elements(By.XPATH, "//*[contains(text(), 'Jambi')]")
        if rows:
            rows[0].click()
            time.sleep(2)

        driver.save_screenshot("docs/images/03_causal_treeshap_dossier.png")
        print("[OK] Captured 03_causal_treeshap_dossier.png")
    except Exception as e:
        print(f"Error capturing TreeSHAP screenshot: {e}")

    # 4. Open Live Bapanas Lineage Modal
    try:
        buttons = driver.find_elements(By.TAG_NAME, "button")
        for btn in buttons:
            if "LIVE BAPANAS" in btn.text.upper():
                btn.click()
                time.sleep(2)
                break

        driver.save_screenshot("docs/images/04_data_lineage_modal.png")
        print("[OK] Captured 04_data_lineage_modal.png")
    except Exception as e:
        print(f"Error capturing lineage modal: {e}")

finally:
    driver.quit()
    print("All screenshots completed successfully!")
