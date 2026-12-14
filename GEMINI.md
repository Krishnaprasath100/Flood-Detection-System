# GEMINI.md — RiverGuard AI Project Memory & Architecture Log

This file is the authoritative memory and living changelog for **RiverGuard AI** (`E:\main project`). Follow all architectural decisions, UI/UX standards, and operational rules documented here in every future session.

---

## 1. Project Identity & Structure

- **Application:** RiverGuard AI — Water Level Monitoring & Flood Early Warning System
- **GitHub Repository:** `https://github.com/Krishnaprasath100/Flood-Detection-System.git` (branch `main`)
- **Primary Administrator Account:** `krishnaprasath720@gmail.com` (protected from deletion; auto-verified)
- **Workspace Layout:**
  - `frontend/` — All HTML pages (12 pages), CSS (`css/style.css`, `css/pages/*.css`), JS (`js/*.js`), vector/PNG brand assets (`images/`), and PWA `manifest.json`.
  - `backend/` — Flask server (`app.py`), config (`config.py`), SQLite DB (`database/riverguard.db`), REST routes (`routes/`), AI/CV/ML/DL/Email services (`services/`), uploads (`uploads/`), processed HUD outputs (`processed/`), and automated verification suite (`test_suite.py`).

### Running the Project
```powershell
cd "e:\main project"
pip install -r backend/requirements.txt
python -m backend.app          # Starts full-stack server on http://127.0.0.1:5000
python -m backend.test_suite   # Runs all 37 automated verification tests
```
> **Important:** Never run two `python -m backend.app` instances simultaneously on port `5000` (Windows `SO_REUSEADDR` can cause the older process to keep intercepting browser traffic).

---

## 2. Active Technology Stack

| Layer | Technologies | Key Files |
| :--- | :--- | :--- |
| **Backend & API** | Python 3.12 + Flask 3.1 + SQLite3 | `backend/app.py`, `backend/routes/*.py`, `backend/database.py` |
| **Deep Learning (DL)** | PyTorch 2.15 + Ultralytics **YOLO11-Seg** (`yolo11n-seg.pt`) + **U-Net** (`segmentation-models-pytorch`, MobileNetV2) + custom **WaterFeatureCNN** | `backend/services/dl_water_engine.py` |
| **Machine Learning (ML)** | **Scikit-learn 1.9** — `RandomForestClassifier` (80-tree flood severity risk classifier) + `Polynomial Ridge Regression` (`StandardScaler` → `PolynomialFeatures(degree=2)` → `Ridge`) for `+3h/+6h/+12h/+24h` forecasting | `backend/services/ml_flood_classifier.py`, `backend/services/prediction_service.py` |
| **Computer Vision & Measurements** | **OpenCV 5.1** + **NumPy 2.1** — Multi-color space water detection (blue, murky green, alluvial silt, rippled/overcast reservoirs), waterline extraction, metric staff gauge calibration | `backend/services/image_processing.py`, `backend/services/water_level.py` |
| **Data & Mathematical Analysis** | **Pandas 2.3** + **SciPy 1.15** — Time-series DataFrames, rolling averages, IQR/quartiles, linear trend slopes, Student's $t$-distribution confidence intervals | `backend/routes/analytics_routes.py`, `backend/services/prediction_service.py` |
| **Notifications** | Gmail SMTP (`smtplib`) + Twilio Verify V2 (SMS OTP) | `backend/services/email_service.py`, `backend/services/twilio_service.py` |

---

## 3. Core Engineering Rules & Safeguards (Do Not Break)

1. **Strict Status Colors:**
   - `SAFE` / Normal Water **MUST strictly remain Green (`#16A34A`)** (enforced by automated tests).
   - `WATCH`: `#FACC15` · `WARNING`: `#F97316` · `EMERGENCY`: `#DC2626`.
2. **Anti-Hallucination Integrity:**
   - Never fabricate a real-world meter water level when no physical staff gauge or calibration datum is detected (`water_level = None`, `calibration_required = True`).
   - Flood forecasting strictly requires at least **5 calibrated observations**; otherwise returns `PREDICTION UNAVAILABLE`.
3. **AI-Generated & Non-Watery Image Rejection Gate (`backend/services/image_processing.py`):**
   - `detect_ai_or_synthetic_image()` blocks AI-generated images (C2PA / JUMBF / IPTC `trainedAlgorithmicMedia`, Google AI / Gemini, OpenAI / ChatGPT, DALL-E, Midjourney, Stable Diffusion, Firefly, Canva, Illustrator, AI filenames, and OpenCV/NumPy visual forensics for hyper-saturated/flat synthetic art) with HTTP `422`.
   - `verify_river_scene()` blocks non-watery images (documents, asphalt roads, indoor rooms, portraits, insufficient water coverage `< 8%`) with HTTP `422`.
   - Rippled/turbulent real dam & river water (e.g., Khadakwasla Dam) is preserved via `grad_mag < 115`, `Canny(100, 220)`, and `21×11` horizontal morphological closing.
4. **Upload Deduplication (`backend/routes/analysis_routes.py`):**
   - `find_existing_upload_by_hash()` computes the **SHA-256** hash of every upload before writing to `backend/uploads/`.
   - **Repeated images are NOT duplicated** on disk; the existing file is reused.
   - **Rejected/invalid newly uploaded files** are automatically deleted from `backend/uploads/`.
5. **Authentication & Admin Approval Flow:**
   - Root `/` serves the animated logo landing page (`splash.html`) first when unauthenticated, which transitions smoothly to `login.html` after ~3.5s (or immediately on clicking `Sign In →`). Serves `index.html` once signed in.
   - Includes `forgot-password.html` flow.
   - Unverified new users see the compact notice: `"Account pending approval: The Account will be approved as soon as Possible (Admin)."`
   - Pressing **`Request Mail`** on `profile.html` calls `POST /api/auth/request-clearance` and emails the new user's full details (Name, Email, Phone, ID, Role, Timestamps) via Gmail SMTP to `krishnaprasath720@gmail.com`.
6. **Security & Secrets:**
   - Never commit `.env`, API keys, SMTP passwords, or large `.pt` model weights (`.gitignore` excludes `.env`, `*.pt`, `*.pth`, and transient uploads/processed outputs).

---

## 4. UI / UX Design System & User Preferences

- **Theme:** Water-based **Oceanic Sky Blue** (`#0284C7` / `#0EA5E9` accents, `#F3F8FC` light background, `#04111F` dark background, deep marine gradient sidebar). All green sidebar/button colors were removed.
- **Typography (Classic Executive Pairing across all 12 HTML pages):**
  - Headings / Display (`--font-display`): **`Canva Sans` (Bold, 700)** (with `Plus Jakarta Sans` geometric web fallback)
  - Paragraphs / Descriptions / Body (`--font-sans`): **`Poppins`**
  - Telemetry / Metrics (`--font-mono`): **`IBM Plex Mono`** with `font-variant-numeric: tabular-nums`
- **Brand Identity:** Custom 3D hydrological emblem (`frontend/images/logo.png`, `logo-192.png`, `logo-512.png`, `favicon.png`, `favicon.ico`, `logo.svg`, `favicon.svg`, `manifest.json`).
- **Responsive Design:** Mobile, Tablet, and Desktop aligned (`viewport-fit=cover`, `100dvh`, touch-friendly controls).
- **Classic Capture Workstation (`frontend/upload.html` & `frontend/css/pages/upload.css`):**
  - Left-aligned editorial masthead with anchored `Live Camera` / `Upload Photo` switcher.
  - Asymmetric 2-column grid (`workstation-grid`).
  - Live Camera features a classic **Hydrological Optical Rangefinder** (precision circular lens medallion, rotating degree reticle, drafting grid, sweep beam, wave horizon contours, and left/right hydrometric elevation rulers).
  - **Reference Benchmarks** (`5 Scenes`) is **hidden by default** behind a toggle button (`#btnToggleBenchmarks`).
  - Specification footer bar under the upload dropzone was removed per user preference.
- **Hidden / Removed UI Clutter (Do Not Re-Add):**
  - No `4 MODULES LOCKED` box in the sidebar.
  - No `All systems operational` pill in the topbar.
  - No `AUTONOMOUS FLOOD ALERT PIPELINE` or `Dispatch Pipeline Controls` / `SMTP Configuration` cards on `alerts.html`.
  - No `ELEVATED WATER LEVEL WARNING • ACTIVE SURGE ADVISORY` banner with `Send Test Notice`.
  - No `From: rivergaurd@gmail.com • To: krishnaprasath720@gmail.com` route chips, `Recipient: krishnaprasath720@gmail.com` cards, or `SYSTEM ACTION: AUTOMATICALLY DISPATCHED` rows displayed in the UI.

---

## 5. Chronological Changelog of Major Updates

1. **Folder Architecture Reorganization:** Separated full project cleanly into `frontend/` and `backend/` directories; removed unwanted/temporary files.
2. **Sky Blue Water Theme & Clean Overview:** Replaced green theme accents with Sky Blue; simplified text density and removed cluttered overview sections.
3. **Auth & Mobile Responsiveness:** Configured `/` to display Login first; added Forgot Password flow; aligned Mobile, Tablet, and Desktop views.
4. **Custom Brand Logo & PWA Manifest:** Replaced placeholder icon with custom 3D hydrological emblem, multi-size favicons, and `manifest.json`.
5. **Upload Deduplication:** Added SHA-256 content hashing in `analysis_routes.py` so only genuinely new images are saved to `backend/uploads/` (cleaned 41 legacy duplicates).
6. **Rippled-Water Accuracy Fix:** Tuned OpenCV Sobel/Canny thresholds (`grad_mag < 115`, `Canny(100, 220)`) so turbulent dam/monsoon reservoirs (e.g., Khadakwasla Dam) analyze accurately (`4.08 m`, `WARNING`).
7. **AI-Generated & Non-Watery Rejection Gate:** Added binary C2PA/IPTC/software provenance scanning + OpenCV/NumPy visual forensics to strictly reject AI-generated and synthetic images (`HTTP 422`).
8. **ML & DL Implementation:** Built and integrated `dl_water_engine.py` (PyTorch YOLO11-Seg + U-Net + WaterFeatureCNN, ~97ms warm inference) and `ml_flood_classifier.py` (Scikit-learn 80-tree RandomForest) alongside the Scikit-learn Polynomial Ridge Regression forecaster and Pandas/SciPy analytics.
9. **Executive UI/UX Redesign:** Upgraded all 12 pages to `Outfit` + `DM Sans` + `IBM Plex Mono`, frosted glassmorphic topbar, oceanic tinted shadows, classic 2-column `upload.html` workstation, Hydrological Optical Rangefinder viewfinder, and collapsible `Reference Benchmarks` toggle.
10. **Admin Clearance Request Mail:** Renamed button to **`Request Mail`**, implemented `POST /api/auth/request-clearance` + `send_clearance_request_email()`, and verified live Gmail SMTP delivery to `krishnaprasath720@gmail.com`.
11. **Automated Verification:** Expanded `backend/test_suite.py` to **37 / 37 passing tests** (including deduplication and AI-generated image rejection).
