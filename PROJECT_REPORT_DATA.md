# GridPulse — Complete Project Report Dossier & Data Reference (Project #58)

> **Purpose of this file:** Single, verified source of truth containing every technical detail, dataset statistic, official government benchmark number, mathematical formula, ML evaluation metric, API schema, frontend module summary, and architecture decision in the **GridPulse** repository. Hand this file directly to write the formal project report, slides, or viva documentation.

---

## 1. Project Identity & Executive Summary

| Field | Value |
| :--- | :--- |
| **System Name** | **GridPulse** — Smart Grid Energy Consumption Forecaster & Carbon Abatement Suite |
| **Project ID** | Project #58 |
| **Repository** | `https://github.com/QUROOOOO/Smart-Grid.git` |
| **Primary Stack** | Python (FastAPI, XGBoost, Scikit-learn, Pandas, NumPy, pypdf) + React 18, TypeScript, Vite, Tailwind CSS, Recharts, Motion |
| **Weather Data** | Open-Meteo Historical Archive API & Live Forecast API (`timezone=Asia/Kolkata`, no API key required) |
| **Official Benchmarks** | 8 Central Electricity Authority (CEA) Monthly Peak Power Supply Position Reports (Jan–Aug 2026) |
| **Carbon Standard** | CEA CO₂ Baseline Database v22.0 (FY 2025–26 emission factors) |
| **Live Hosting** | Frontend deployed on **Vercel** (`frontend/vercel.json`) with direct browser-side Open-Meteo live weather fallback |

### Problem Statement
Short-term electricity demand fluctuates non-linearly with ambient temperature, humidity, solar radiation, precipitation, and calendar cycles (weekday vs. weekend, morning ramp, evening peak). Grid operators, DISCOMs, and industrial energy managers need:
1. Accurate short-term hourly load forecasts (`6h–168h` ahead) to anticipate peak-demand spikes and evening stress windows.
2. Actionable Time-of-Day (ToD) tariff optimization to shift flexible industrial and EV fleet charging loads out of expensive peak/surge windows into lower-cost solar rebate hours.
3. Quantitative Scope 2 carbon footprint accounting and abatement simulation grounded in official Indian grid emission factors.

### Three-Layer Decision-Support Pipeline
1. **Data Science Core (Forecasting Engine):** Chronologically trained `XGBRegressor` models per macro entity (`All_India`, `NR`, `WR`, `SR`, `ER`, `NER`) using 30 leak-free temporal, thermal, and past-only autoregressive features, benchmarked against `RandomForest`, `Ridge`, and `Naive24h` persistence baselines, with residual `p10/p90` uncertainty bands and state-level drilldown scaling for all 36 States/UTs.
2. **Data Analytics Core (Peak-Load & Charging Visualizer + CEA 2026 Explorer):** Indian Ministry of Power ToD tariff optimizer (`solar_rebate`, `normal`, `morning_ramp`, `evening_peak`, `critical_surge`), daily peak-to-solar load-shift pairing, and an interactive Jan–Aug 2026 India State-Wise Peak & Deficit Explorer covering all 36 States/UTs/DVC.
3. **Sustainability Core (Industrial Carbon Abatement Scorecard):** Hourly average and marginal emission factor modeling anchored to the CEA CO₂ Baseline Database, simulating load shifting, behind-the-meter rooftop solar, battery energy storage (BESS) arbitrage, and facility efficiency gains to produce an `A+`–`D` sustainability grade with real-world equivalents.

---

## 2. System Architecture & Repository Layout

```mermaid
flowchart TD
    A["8 CEA Peak PDFs (Jan–Aug 2026)"] --> B["cea_parser.py (pypdf): 36 States + 5 Regions + All India"]
    C["Open-Meteo Archive & Live Forecast APIs (weather_client.py)"] --> D["load_generator.py: Hourly Weather + CEA-Calibrated Load (34,992 rows)"]
    B --> D
    D --> E["features.py: 30 Leak-Free Temporal, Thermal & Lag Features"]
    E --> F["forecaster.py: XGBoost + RF + Ridge + Naive24h + p10/p90 Bands"]
    C --> F
    F --> G["analytics.py: ToD Charging Optimizer & Carbon Scorecard"]
    B --> H["main.py (FastAPI + CORS on :8000)"]
    D --> H
    F --> H
    G --> H
    H --> I["React 18 + TypeScript + Vite Frontend (:5173 / Vercel)"]
    C -. "Browser CORS fallback (5-min TTL cache)" .-> I
```

### Complete Monorepo Structure (Key Modules)

#### `data/` — Offline Data Pipeline & Processed Exports
| File | Role |
| :--- | :--- |
| `data/scripts/01_download_data.py` | Downloads Kaggle `shubhamvashisht/hourly-load-india-electrical-load-forecasting` (`hourlyLoadDataIndia.xlsx`), dynamically inspects columns, cleans `timestamp` & `load_mw`. |
| `data/scripts/02_fetch_weather.py` | Fetches chunked Open-Meteo Archive historical weather (`2019–2024`) and caches a 72h live forecast snapshot (`fallback_weather.json`). |
| `data/scripts/03_parse_cea_pdfs.py` | Parses the 8 CEA 2026 monthly Peak PDFs into `cea_2026_states.csv` with ground-truth validation (May 2026 All-India = `270,832 MW`; March 2026 Karnataka = `18,655 MW`). |
| `data/scripts/04_build_features.py` | Merges hourly load & weather, linearly interpolates short gaps, and builds leak-free lag/rolling/cyclical features (`merged_hourly_load.csv`). |
| `data/processed/merged_hourly_load.csv` | `46,560` hourly rows × `22` columns (`2019-01-08` to `2024-04-30`), `0` NaNs. |
| `data/processed/cea_2026_states.csv` | `296` rows (`8` months × `37` entries: 36 States/UTs/DVC + `All India`). |
| `data/processed/sample_72h_weather.csv` | Offline 72-hour weather slice. |
| `data/processed/fallback_weather.json` | Cached 72-hour Open-Meteo live forecast JSON. |

#### `backend/` — FastAPI + XGBoost ML & Analytics Server
| File | Role |
| :--- | :--- |
| `backend/config.py` | Coordinates (`lat`, `lon`) for all 5 regional grids, `All_India`, and all 36 States/UTs; regional load weights; ToD tariff multipliers; CEA CO₂ constants. |
| `backend/cea_parser.py` | `pypdf` parser for the 8 CEA 2026 PDFs, regional non-coincident diversity computation, and shortage event rankings. |
| `backend/weather_client.py` | Open-Meteo Archive & Live Forecast API client with thread-safe TTL caching (`_FORECAST_CACHE_LOCK`), `ThreadPoolExecutor(max_workers=5)` parallel fetch for `All_India`, state-specific weather lookup, deterministic `zlib.crc32` fallback seeding, and What-If delta perturbation. |
| `backend/load_generator.py` | Physics- and weather-driven hourly load generator calibrated monthly so every region's hourly max matches its exact CEA Peak Demand MW (`0.0 MW` calibration error). |
| `backend/features.py` | Shared 30-feature engineering (`FEATURE_COLUMNS`) for vectorized training (`create_features`) and recursive inference (`build_single_step_feature_row`) with `force_weekend` support. |
| `backend/forecaster.py` | Chronological train/test split, trains/benchmarks `XGBoost`, `RandomForest`, `Ridge`, and `Naive24h` for all 6 macro entities, persists models to `trained_models_v2.joblib`, performs phase-aligned 168h history seeding, and scales forecasts to any of the 36 States/UTs. |
| `backend/analytics.py` | ToD tariff classification, daily peak-to-solar load shifting optimizer, and hourly marginal/average emission factor carbon abatement scorecard (load shifting + rooftop solar + BESS + efficiency gain). |
| `backend/schemas.py` | Pydantic v2 request/response contracts for all endpoints. |
| `backend/main.py` | FastAPI app with CORS, lifespan initialization, structured logging, global exception handler, and all REST routes. |
| `backend/data_cache/cea_peaks_2026.json` | Committed ground-truth CEA JSON cache (`93,409 bytes`) so the backend runs without raw PDFs. |

#### `frontend/` — React 18 + TypeScript + Vite Dashboard
| File | Role |
| :--- | :--- |
| `frontend/src/config.ts` | Reads `VITE_API_BASE_URL` (default `http://localhost:8000`) and `VITE_USE_MOCK_DATA`. |
| `frontend/src/types/api.ts` | Strict TypeScript interfaces matching all backend Pydantic schemas. |
| `frontend/src/services/apiClient.ts` | Fetch wrapper with per-request `AbortController` timeouts, auto-recovery to `Live API`, direct browser-side Open-Meteo live weather fallback (5-min TTL cache), status pub/sub (`subscribeStatus`), and real `cea2026Data.json` integration. |
| `frontend/src/data/cea2026Data.json` | Real parsed Jan–Aug 2026 CEA dataset (`288` state records + `8` All-India trend records) bundled into the frontend. |
| `frontend/src/App.tsx` | Responsive navigation rail (desktop) + top/bottom bar (mobile), dark/light mode, palette switcher, `ErrorBoundary`, and live status pill (`Live API` / `Live Weather` / `Offline Sim`). |
| `frontend/src/views/ForecastView.tsx` | Page 1: Forecast & Weather Simulator (4 KPIs, Demand Trajectory chart with locked Y-axis, What-If Console, live weather card below toggle, bottom summary strip). |
| `frontend/src/views/PeakChargingView.tsx` | Page 2: Peak-Load & Charging (ToD Tariff Schedule chart, Grid Load chart, Load Factor ring, Cost Comparison bar, Tariff Zone Mix, daily Load-Shift Recommendations). |
| `frontend/src/views/CEAStateExplorerView.tsx` | Page 3: CEA 2026 State-Wise Peak & Deficit Explorer (8-month demand vs met chart, State/Karnataka Focus gauge, region-filtered Deficit Leaderboard, sortable/searchable table, Regional Diversity chart). |
| `frontend/src/views/CarbonScorecardView.tsx` | Page 4: Industrial Carbon Abatement Scorecard (KPIs, Abatement Levers, reconciled Stacked Abatement Breakdown chart, `A+`–`D` ScallopBadge grade, real-world impact equivalents). |
| `frontend/src/views/ModelTelemetryView.tsx` | Page 5: Model Telemetry & Explainability (Benchmark Matrix across regions, Top 12 feature importances, 48h Actual vs Predicted holdout chart, Peak Timing ring, Benchmark Delta chart). |
| `frontend/src/components/` | `AnimatedNumber`, `Badge`, `Button`, `ConnectedButtonGroup`, `ErrorBoundary`, `ExpressiveCard`, `ExpressiveGauges`, `ExpressiveSwitch`, `InfoTip`, `KPICard`, `M3Icon`, `PaletteMenu`, `ScallopBadge`, `Select`, `WavySlider`. |
| `frontend/src/lib/` | `motion.ts` (M3 Expressive spring physics), `palette.ts` (dynamic hue systems), `useChartTheme.ts`, `utils.ts`. |
| `frontend/vercel.json` | Vite SPA deployment config for Vercel. |

---

## 3. Tech Stack & Dependency Versions

### Backend (`backend/requirements.txt`)
- `fastapi>=0.110.0`, `uvicorn>=0.30.0`, `pydantic>=2.0.0`
- `numpy>=1.26.0`, `pandas>=2.2.0`
- `scikit-learn>=1.5.0`, `xgboost>=2.1.0`, `joblib`
- `pypdf>=5.0.0`, `httpx>=0.27.0`, `requests>=2.31.0`, `pytest>=8.0.0`

### Frontend (`frontend/package.json`)
- `react@^18.3.1`, `react-dom@^18.3.1`, `typescript@^5.6.3`, `vite@^5.4.10`
- `tailwindcss@^3.4.14`, `autoprefixer@^10.4.20`, `postcss@^8.4.47`
- `recharts@^2.13.0`, `lucide-react@^0.460.0`, `motion@^14.14.0`
- `clsx@^2.1.1`, `tailwind-merge@^2.5.4`

---

## 4. Datasets, Audits & Feature Engineering

### 4.1 Offline Multi-Year Dataset (`data/processed/`)
| Artifact | Shape | Date Range | Missing Values | Load MW Range / Mean |
| :--- | :--- | :--- | :--- | :--- |
| `merged_hourly_load.csv` | `46,560 × 22` | `2019-01-08 00:00` → `2024-04-30 23:00` | `0` | Min `95,336.56` · Max `237,361.97` · Mean `160,566.35` MW |
| `cea_2026_states.csv` | `296 × 7` | `2026-01` → `2026-08` (8 months) | `0` | `36` States/UTs/DVC + `All India` |

**Source:** Kaggle `shubhamvashisht/hourly-load-india-electrical-load-forecasting` (`hourlyLoadDataIndia.xlsx`, original `46,728` hourly rows from `2019-01-01` to `2024-04-30`; first 168 warm-up hours dropped after lag creation).  
**Columns in `merged_hourly_load.csv` (22):** `timestamp`, `load_mw`, `temp_c`, `humidity_pct`, `rain_mm`, `cloud_cover_pct`, `hour`, `day_of_week`, `month`, `is_weekend`, `hour_sin`, `hour_cos`, `month_sin`, `month_cos`, `cooling_degree_hour`, `heat_index_proxy`, `lag_1h`, `lag_24h`, `lag_168h`, `rolling_mean_24h`, `rolling_std_24h`, `rolling_max_24h`.

### 4.2 Production Backend Dataset Audit (`All_India`, `Jan 1 – Aug 31, 2026`)
- **Total Multi-Region Dataset (`hourly_grid_dataset_2026.csv`):** `34,992` rows (`5,832` hours × `6` macro entities: `All_India`, `NR`, `WR`, `SR`, `ER`, `NER`), `9` raw columns.
- **Data Quality:** `0` missing values across all columns, `0` duplicate timestamps, `1H (Hourly, Asia/Kolkata IST)`.
- **All-India Load Statistics (MW):**
  - Mean: `204,732.27 MW` | Std Dev: `31,292.89 MW` | Load Factor: `75.59%`
  - Min: `128,974.26 MW` | Median (`p50`): `212,777.89 MW` | `p95`: `247,556.26 MW` | Max: `270,832.00 MW`
- **All-India Weather Statistics & Pearson Correlations with Load:**

| Variable | Mean | Std Dev | Min | Max | Corr. with Load (`r`) |
| :--- | ---: | ---: | ---: | ---: | ---: |
| `temperature_2m` (°C) | `27.07` | `5.37` | `12.63` | `38.05` | **`+0.4621`** |
| `relative_humidity_2m` (%) | `66.18` | `16.26` | `25.32` | `96.89` | **`-0.4316`** |
| `apparent_temperature` (°C) | `29.58` | `6.42` | `12.03` | `41.36` | **`+0.4070`** |
| `wind_speed_10m` (km/h) | `10.09` | `3.37` | `1.93` | `21.78` | `+0.3804` |
| `shortwave_radiation` (W/m²) | `229.93` | `292.45` | `0.00` | `941.98` | `+0.3728` |
| `precipitation` (mm/h) | `0.18` | `0.58` | `0.00` | `12.12` | `+0.0065` |

- **Monthly CEA Peak Calibration Check (`All_India`):** Every month from `2026-01` through `2026-08` matches the official CEA Peak Demand MW with **`0.0 MW` calibration error**.

### 4.3 Regional Grid Weather Hubs & Load Weights (`backend/config.py`)
| Region ID | Name | Weather Hub | Lat | Lon | All-India Weight | Solar Share | Thermal Share | Hydro/Nuclear |
| :--- | :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| `NR` | Northern Region | Delhi / NCR | `28.61` | `77.21` | `34.0%` | `14%` | `62%` | `24%` |
| `WR` | Western Region | Mumbai / Surat Corridor | `20.50` | `72.85` | `30.0%` | `18%` | `69%` | `13%` |
| `SR` | Southern Region | Bengaluru / Chennai Corridor | `13.02` | `78.93` | `23.0%` | `24%` | `54%` | `22%` |
| `ER` | Eastern Region | Kolkata / Durgapur Corridor | `22.90` | `88.00` | `11.5%` | `8%` | `80%` | `12%` |
| `NER` | North-Eastern Region | Guwahati | `26.14` | `91.74` | `1.5%` | `6%` | `44%` | `50%` |
| `All_India` | All India | National Load-Weighted Composite | `23.26` | `77.41` | `100.0%` | `17%` | `65%` | `18%` |

*(Additionally, all 36 States/UTs/DVC have individual `(lat, lon)` coordinates in `STATE_SPECS` so state-level forecasts fetch live weather for that specific state.)*

### 4.4 The 30 Leak-Free ML Features (`backend/features.py`)
1. **Temporal / Cyclical (9):** `hour_sin`, `hour_cos`, `dow_sin`, `dow_cos`, `month_sin`, `month_cos`, `is_weekend`, `is_evening_peak` (`18:00–22:00`), `is_solar_hours` (`09:00–15:00`).
2. **Meteorological & Thermal Interactions (12):** `temperature_2m`, `relative_humidity_2m`, `apparent_temperature`, `precipitation`, `wind_speed_10m`, `shortwave_radiation`, `cdh_24` (`max(0, temp - 24)`), `hdh_18` (`max(0, 18 - temp)`), `heat_humidity_interaction` (`(temp * rh) / 100`), `temp_roll_6h`, `temp_roll_24h`, `temp_x_evening` (`cdh_24 * is_evening_peak`).
3. **Past-Only Autoregressive Load Lags & Rolling Stats (9):** `load_lag_1h`, `load_lag_2h`, `load_lag_3h`, `load_lag_24h`, `load_lag_48h`, `load_lag_168h`, `load_roll_mean_24h`, `load_roll_std_24h`, `load_roll_max_24h` (all computed on strictly shifted `load.shift(1)` — zero future data leakage).

---

## 5. Official CEA 2026 Ground-Truth Data (Jan–Aug 2026)

### 5.1 All-India Monthly Peak Demand vs. Peak Met
| Month | Peak Demand (MW) | Peak Met (MW) | Deficit (MW) | Deficit (%) | Source PDF |
| :--- | ---: | ---: | ---: | ---: | :--- |
| Jan 2026 (`2026-01`) | `245,444` | `245,416` | `28` | `0.0%` | `Power_Supply_Position_-_Peak_6776.pdf` |
| Feb 2026 (`2026-02`) | `244,209` | `244,206` | `3` | `0.0%` | `Power_Supply_Position_-_Peak_6778.pdf` |
| Mar 2026 (`2026-03`) | `238,379` | `238,378` | `1` | `0.0%` | `Power_Supply_Position_-_Peak_6780.pdf` |
| Apr 2026 (`2026-04`) | `256,117` | `256,117` | `0` | `0.0%` | `Power_Supply_Position_-_Peak_6782.pdf` |
| **May 2026 (`2026-05`)** | **`270,832`** | **`270,820`** | `12` | `0.0%` | `Power_Supply_Position_-_Peak_10814.pdf` |
| Jun 2026 (`2026-06`) | `264,768` | `264,768` | `0` | `0.0%` | `Power_Supply_Position_-_Peak_10819.pdf` |
| Jul 2026 (`2026-07`) | `270,209` | `270,203` | `6` | `0.0%` | `Power_Supply_Position_-_Peak_954.pdf` |
| Aug 2026 (`2026-08`) | `258,276` | `258,270` | `6` | `0.0%` | `Power_Supply_Position_-_Peak_11071.pdf` |

### 5.2 Regional Non-Coincident Grid Diversity (MW)
| Month | NR | WR | SR | ER | NER | Sum of Regional Peaks | All-India Coincident | Diversity Benefit |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Jan 2026 | `75,554` | `82,724` | `64,892` | `24,916` | `3,021` | `251,107` | `245,444` | **`5,663`** |
| Feb 2026 | `68,098` | `83,081` | `68,282` | `24,991` | `3,076` | `247,528` | `244,209` | **`3,319`** |
| Mar 2026 | `63,286` | `78,712` | `73,805` | `28,391` | `3,021` | `247,215` | `238,379` | **`8,836`** |
| Apr 2026 | `76,862` | `81,355` | `74,473` | `32,832` | `3,752` | `269,274` | `256,117` | **`13,157`** |
| May 2026 | `87,675` | `82,114` | `68,234` | `34,908` | `3,952` | `276,883` | `270,832` | **`6,051`** |
| Jun 2026 | `94,416` | `80,330` | `64,266` | `35,916` | `4,018` | `278,946` | `264,768` | **`14,178`** |
| Jul 2026 | `95,048` | `74,692` | `72,602` | `32,541` | `4,106` | `278,989` | `270,209` | **`8,780`** |
| Aug 2026 | `87,251` | `77,169` | `70,328` | `35,635` | `4,308` | `274,691` | `258,276` | **`16,415`** |

### 5.3 Karnataka Monthly Peak Series (Jan–Aug 2026)
| Month | Peak Demand (MW) | Peak Met (MW) | Deficit (MW) | Deficit (%) |
| :--- | ---: | ---: | ---: | ---: |
| Jan 2026 | `17,700` | `17,700` | `0` | `0.0%` |
| Feb 2026 | `18,206` | `18,206` | `0` | `0.0%` |
| **Mar 2026** | **`18,655`** | **`18,655`** | `0` | `0.0%` |
| Apr 2026 | `18,488` | `18,478` | `10` | `0.1%` |
| May 2026 | `17,695` | `17,682` | `13` | `0.1%` |
| Jun 2026 | `16,357` | `16,357` | `0` | `0.0%` |
| Jul 2026 | `18,514` | `18,478` | `36` | `0.2%` |
| Aug 2026 | `16,894` | `16,894` | `0` | `0.0%` |

### 5.4 Top 15 State-Level Shortage Events (Jan–Aug 2026)
| Rank | Month | State | Region | Peak Demand (MW) | Peak Met (MW) | Deficit (MW) | Deficit (%) |
| :--- | :--- | :--- | :--- | ---: | ---: | ---: | ---: |
| 1 | `2026-06` | Punjab | NR | `17,672` | `17,017` | `655` | `3.7%` |
| 2 | `2026-07` | Chhattisgarh | WR | `6,730` | `6,122` | `608` | `9.0%` |
| 3 | `2026-08` | Punjab | NR | `16,794` | `16,244` | `550` | `3.3%` |
| 4 | `2026-07` | Kerala | SR | `5,348` | `4,820` | `528` | `9.9%` |
| 5 | `2026-06` | Uttar Pradesh | NR | `33,197` | `32,673` | `524` | `1.6%` |
| 6 | `2026-04` | Uttar Pradesh | NR | `29,932` | `29,475` | `457` | `1.5%` |
| 7 | `2026-08` | Uttarakhand | NR | `2,879` | `2,499` | `380` | `13.2%` |
| 8 | `2026-04` | Kerala | SR | `6,488` | `6,178` | `310` | `4.8%` |
| 9 | `2026-01` | Uttar Pradesh | NR | `23,976` | `23,716` | `260` | `1.1%` |
| 10 | `2026-07` | Uttar Pradesh | NR | `32,732` | `32,510` | `222` | `0.7%` |
| 11 | `2026-08` | Uttar Pradesh | NR | `31,486` | `31,296` | `190` | `0.6%` |
| 12 | `2026-04` | Uttarakhand | NR | `2,691` | `2,536` | `155` | `5.8%` |
| 13 | `2026-07` | Uttarakhand | NR | `2,976` | `2,821` | `155` | `5.2%` |
| 14 | `2026-05` | Maharashtra | WR | `32,430` | `32,317` | `113` | `0.3%` |
| 15 | `2026-07` | Maharashtra | WR | `28,861` | `28,750` | `111` | `0.4%` |

**CEA Data Quality Notes:**
1. MW figures are net values rounded to the nearest integer MW from State Utilities / Electricity Departments.
2. Regional figures (`##`) include miscellaneous entities drawing power directly from ISTS.
3. Peak Met is clipped to Peak Demand whenever available supply exceeds Peak Demand.
4. Andaman & Nicobar Islands (`**`) carried forward prior month values in Mar-2026, Jul-2026, and Aug-2026 due to non-receipt.

---

## 6. Mathematical Formulations & Domain Logic

### 6.1 Cyclical Encodings & Thermal Indices
- `hour_sin = sin(2πh / 24)`, `hour_cos = cos(2πh / 24)`
- `dow_sin = sin(2πd / 7)`, `dow_cos = cos(2πd / 7)`
- `month_sin = sin(2π(m-1) / 12)`, `month_cos = cos(2π(m-1) / 12)`
- `CDH_24(t) = max(0, T(t) - 24.0)` (Cooling Degree Hours)
- `HDH_18(t) = max(0, 18.0 - T(t))` (Heating Degree Hours)
- `TempEvening(t) = CDH_24(t) × I(18 ≤ h(t) ≤ 22)`

### 6.2 XGBoost Model & State Scaling (`backend/forecaster.py`)
- Primary model: `XGBRegressor(n_estimators=220, max_depth=6, learning_rate=0.05, subsample=0.85, colsample_bytree=0.85, reg_alpha=0.1, reg_lambda=1.0, random_state=42)`.
- Baselines: `RandomForestRegressor(n_estimators=60, max_depth=10)`, `StandardScaler + Ridge(alpha=1.0)`, and `Naive24h` (`y_pred(t) = load_lag_24h(t)`).
- Strict chronological split (NO shuffling):
  - **Train:** `2026-01-08 00:00` → `2026-07-15 23:00` (`4,536` rows per region)
  - **Test (Holdout):** `2026-07-16 00:00` → `2026-08-31 23:00` (`1,128` rows per region)
- Prediction Interval: `[y_hat + q_0.10 * sqrt(1 + step/48), y_hat + q_0.90 * sqrt(1 + step/48)]`
- State Scaling: `ratio = state_latest_cea_peak / parent_region_latest_cea_peak`

### 6.3 Time-of-Day (ToD) Tariff Multipliers (Indian MoP Rules, `backend/config.py`)
- Default base industrial tariff: `₹7.50 / kWh`
- `critical_surge`: `1.30×` (when utilization `≥ 92%`) — overrides time window
- `evening_peak`: `1.20×` (`18:00–21:59`)
- `morning_ramp`: `1.10×` (`06:00–08:59`)
- `solar_rebate`: `0.85×` (`09:00–15:59`, `-15%` discount)
- `normal`: `1.00×` (all other hours)

### 6.4 Carbon Footprint & Abatement Constants (`backend/config.py` & `analytics.py`)
- **Backend hourly dynamic model:** `CEA_AVG_GRID_EF = 0.716 tCO₂/MWh`, `CARBON_SOLAR_FLOOR_EF = 0.54`, `CARBON_NORMAL_EF = 0.74`, `CARBON_EVENING_PEAKER_EF = 0.94`, `CARBON_CRITICAL_MARGINAL_EF = 1.04`, `COAL_TONNES_PER_MWH_MARGINAL = 0.55`, `TREE_ABSORPTION_TCO2_PER_YEAR = 0.022`.
- **Frontend scorecard attribution factors (CEA CO₂ Baseline Database v22.0, FY 2025–26):**
  - Operating Margin (Peak Shaving): `0.963 tCO₂/MWh`
  - Combined Margin (Renewable Substitution): `0.705 tCO₂/MWh`
  - Weighted Average (Efficiency Gain / Scope 2 Baseline): `0.675 tCO₂/MWh`
- **Backend Sustainability Grading:** `≥ 28%` → `A+`, `≥ 18%` → `A`, `≥ 10%` → `B`, `≥ 4%` → `C`, `< 4%` → `D`.
- **BESS simulation:** `90%` round-trip efficiency, charges `10:00–15:00`, discharges `18:00–22:00`, max C-rate `0.35 × capacity`.
- **Vehicles Removed (Daily):** `round(abated_tco2 / 0.0126)` (based on ~`4.6 tCO₂/year` per passenger car).

---

## 7. Complete Verified ML Benchmark Results (Live Test Run)

> Measured directly from `GET /api/v1/models/metrics?region=...` (`Train: 4,536 rows` | `Test: 1,128 rows`, chronological split).

| Region | Model | MAE (MW) | RMSE (MW) | MAPE (%) | R² | Daily Peak MAE (MW) | Daily Peak MAPE (%) | Timing ±1h (%) | Peak Alert F1 |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **All_India** | **XGBoost** | **2,299.61** | **2,948.88** | **1.114%** | **0.9910** | **1,763.45** | **0.706%** | **95.7%** | **0.9052** |
| All_India | RandomForest | 2,859.19 | 3,702.08 | 1.377% | 0.9858 | 2,367.19 | 0.948% | 97.9% | 0.8682 |
| All_India | Ridge | 3,240.12 | 4,196.16 | 1.599% | 0.9818 | 2,641.51 | 1.060% | 97.9% | 0.8916 |
| All_India | Naive24h | 6,512.70 | 8,277.40 | 3.178% | 0.9290 | 6,617.43 | 2.668% | 97.9% | 0.7449 |
| **NR** | **XGBoost** | **1,405.92** | **1,810.76** | **2.245%** | **0.9721** | 1,388.27 | 1.705% | 95.7% | **0.8850** |
| NR | RandomForest | 1,576.04 | 2,084.36 | 2.511% | 0.9631 | 1,167.42 | 1.426% | 97.9% | 0.8777 |
| NR | Ridge | 1,721.74 | 2,302.08 | 2.721% | 0.9549 | 1,762.72 | 2.137% | 95.7% | 0.8435 |
| NR | Naive24h | 3,488.44 | 4,371.50 | 5.506% | 0.8375 | 4,226.05 | 5.210% | 89.4% | 0.7059 |
| **WR** | **XGBoost** | **1,135.08** | **1,483.55** | **1.874%** | **0.9732** | 867.76 | 1.217% | **93.6%** | 0.8454 |
| WR | RandomForest | 1,206.59 | 1,619.87 | 2.006% | 0.9680 | 778.13 | 1.101% | 87.2% | 0.8514 |
| WR | Ridge | 1,287.64 | 1,632.35 | 2.148% | 0.9675 | 987.03 | 1.365% | 85.1% | 0.8167 |
| WR | Naive24h | 2,568.46 | 3,268.57 | 4.222% | 0.8698 | 2,876.66 | 4.075% | 76.6% | 0.6172 |
| **SR** | **XGBoost** | **876.71** | **1,209.41** | **1.623%** | **0.9772** | 774.37 | 1.210% | 76.6% | **0.8253** |
| SR | RandomForest | 1,028.21 | 1,510.82 | 1.902% | 0.9644 | 719.45 | 1.132% | 80.9% | 0.7545 |
| SR | Ridge | 1,180.98 | 1,593.70 | 2.276% | 0.9604 | 907.43 | 1.449% | 76.6% | 0.8085 |
| SR | Naive24h | 2,093.04 | 2,783.64 | 3.933% | 0.8792 | 2,313.24 | 3.645% | 68.1% | 0.5988 |
| **ER** | **XGBoost** | **495.88** | **640.76** | **1.898%** | **0.9794** | 448.89 | 1.380% | **97.9%** | **0.8607** |
| ER | RandomForest | 578.85 | 762.82 | 2.228% | 0.9708 | 427.21 | 1.310% | 95.7% | 0.8225 |
| ER | Ridge | 744.22 | 967.55 | 2.869% | 0.9530 | 532.17 | 1.655% | 93.6% | 0.8105 |
| ER | Naive24h | 1,268.84 | 1,604.61 | 4.922% | 0.8707 | 1,236.24 | 3.897% | 85.1% | 0.6845 |
| **NER** | **XGBoost** | **52.68** | **68.81** | **1.827%** | **0.9838** | **63.33** | **1.624%** | **100.0%** | **0.9124** |
| NER | RandomForest | 66.92 | 89.74 | 2.337% | 0.9725 | 69.98 | 1.794% | 100.0% | 0.8640 |
| NER | Ridge | 69.81 | 91.09 | 2.404% | 0.9717 | 72.69 | 1.885% | 100.0% | 0.8815 |
| NER | Naive24h | 148.34 | 186.94 | 5.043% | 0.8807 | 198.22 | 5.194% | 95.7% | 0.7536 |

### Key Takeaway
- **XGBoost outperforms every baseline on MAE, RMSE, MAPE, and R² across all 6 macro entities.**
- On `All_India`, XGBoost cuts MAE by **64.7%** vs. `Naive24h` (`6,512.70` → `2,299.61 MW`), by **29.0%** vs. `Ridge`, and by **19.6%** vs. `RandomForest`.

### Top 10 Feature Importances (`All_India` XGBoost Gain)
1. `load_lag_168h`: `59.16%`
2. `load_lag_24h`: `26.65%`
3. `load_lag_1h`: `6.63%`
4. `load_lag_48h`: `1.94%`
5. `dow_cos`: `0.76%`
6. `hour_sin`: `0.70%`
7. `is_evening_peak`: `0.69%`
8. `hour_cos`: `0.52%`
9. `load_lag_3h`: `0.46%`
10. `dow_sin`: `0.41%`
*(Weather features like `temp_x_evening`, `apparent_temperature`, `cdh_24`, `shortwave_radiation`, and `precipitation` rank prominently in regional models — e.g., `temp_x_evening` is `12.28%` in `NER` and `1.83%` in `NR`.)*

---

## 8. REST API Endpoints & Verified Sample Outputs

Base URL (local): `http://localhost:8000` (Swagger UI at `/docs`).

| Endpoint | Method | Purpose |
| :--- | :--- | :--- |
| `/api/v1/health` (and `/`) | `GET` | Service status, loaded CEA months, state count (`36`), total rows (`34,992`). |
| `/api/v1/regions` | `GET` | Metadata for 6 macro entities + 36 States/UTs. |
| `/api/v1/cea/summary?entity=...` | `GET` | Official 8-month CEA series, regional diversity, top 15 shortage events, CEA notes. |
| `/api/v1/dataset/audit?region=...` | `GET` | EDA audit, missing/duplicate checks, load stats, weather correlations, calibration error. |
| `/api/v1/models/metrics?region=...` | `GET` | 4-model benchmark table, top 12 feature importances, 168h holdout sample. |
| `/api/v1/forecast` | `GET` / `POST` | Recursive multi-step forecast (`entity`, `horizon_hours`, `temp_delta_c`, `humidity_delta_pct`, `is_weekend`, `use_live_weather`). Returns `weather_source`, `weather_location`, `weather_api_url`, `is_weekend_mode`, peak/min/avg, and hourly points. |
| `/api/v1/analytics/peak-charging` | `POST` | Hourly ToD tariff plan, baseline vs. optimized cost (INR), savings %, and load-shift pairs. |
| `/api/v1/analytics/carbon-scorecard` | `POST` | Hourly emission factors, solar + BESS + efficiency dispatch trace, abated tCO₂, INR savings, coal avoided, trees equivalent, and grade (`A+`–`D`). |

### Live Verified Sample Outputs (Dec 27, 2026 Run)
- **Forecast (`All_India`, 24h, Live Open-Meteo):**
  - Weekday: `weather_source: open_meteo_live`, Peak `228,281.59 MW` at `20:00`, Min `157,028.11 MW`, Avg `199,630.43 MW`.
  - Weekend (`is_weekend=true`): Peak `230,583.98 MW` at `20:00`, Min `144,121.50 MW`, Avg `194,113.34 MW`.
- **Peak Charging (`All_India`, 48h, `₹7.50/kWh`, `10 MW` shiftable):**
  - Baseline Cost: `₹36,72,017.86` | Optimized Cost: `₹34,28,267.86` | Savings: **`₹2,43,750.00` (`6.64%`)** across `14` solar rebate hours (`₹6.375/kWh` vs `₹9.00/kWh` evening peak).
- **Carbon Scorecard (`All_India`, 48h, `10 MW` facility, `25%` shiftable, `2 MW` solar, `4 MWh` BESS, `10%` efficiency):**
  - Baseline: `346.70 tCO₂` | Optimized: `290.71 tCO₂` | Abated: **`55.99 tCO₂` (`16.15%`, Grade `B`)**
  - Annualized Abated: `10,217.58 tCO₂/yr` | Cost Savings: `₹5,27,885.12` (`₹9.63 Cr/yr`)
  - Coal Avoided: `43.01 t` | Trees Planted Equivalent: `4,64,435 trees/yr`

---

## 9. Frontend Dashboard — 5 Pages Summary

1. **Forecast & Weather Simulator (`ForecastView.tsx`):** 4 KPIs (Predicted Peak Load, Peak Window, Optimal 5h Charging Window, Peak Alert), Demand Trajectory chart (locked Y-axis, confidence band, shaded windows, threshold line, tooltip with Temp/Humidity/Precip), What-If Console (Region/State selector, Horizon `6–168h`, Temp `-5` to `+8°C`, Humidity `-20` to `+20%`, Weekend Mode, Live Weather toggle with readout card below toggle), bottom summary strip.
2. **Peak-Load & Charging (`PeakChargingView.tsx`):** Base Tariff / Shiftable Load / Baseline Cost / Savings KPIs, debounced What-If console (regions + 15 states), Tariff Schedule bar chart, Grid Load bar chart, Average Load Factor ring, Cost Comparison bar, Tariff Zone Mix, and daily Load-Shift Recommendations.
3. **CEA 2026 State Explorer (`CEAStateExplorerView.tsx`):** All-India May 2026 Peak KPIs, Jan–Aug 2026 Demand vs. Met line/area chart, dynamic State/Karnataka Focus concentric arc gauge, region-filtered Deficit Leaderboard (`India / North / West / South / East / NE`), searchable/sortable 36-state detail table, and Regional Non-Coincident Diversity chart.
4. **Industrial Carbon Abatement Scorecard (`CarbonScorecardView.tsx`):** Baseline/Optimized/Abated CO₂ KPIs, Sustainability Grade `ScallopBadge` (`A+`–`D`), Abatement Levers (Facility Load, Base Tariff, Peak Shaving, Renewable Substitution, Efficiency Gain), reconciled Stacked Abatement Breakdown chart, Circular Tick Ring, and real-world impact cards (Trees/yr, Vehicles removed/day, Coal avoided).
5. **Model Telemetry & Explainability (`ModelTelemetryView.tsx`):** Active Model / R² / Peak MAE / Peak Timing KPIs, 6-region Benchmark Matrix comparing all 4 models, Top 12 feature importance bars, 48h Actual vs. Predicted holdout overlay chart, Peak Timing `±1h` ring, and Benchmark Delta MAE bar chart.

**UI/UX System:** Material 3 Expressive aesthetic with spring physics (`motion/react`), dark/light mode, selectable color palettes, `JetBrains Mono` `tabular-nums` numerals, compact 100%-zoom responsive layout, `ErrorBoundary` recovery, and dynamic left-rail status pill (`Live API` / `Live Weather` / `Offline Sim`).

---

## 10. Key Engineering & Quality Fixes Completed

1. **Eliminated 16-Hour Diurnal Phase Shift (`backend/forecaster.py`):** History tail originally ended at `23:00` while live forecasts started at current IST hour (e.g., `16:00`). Aligning the 168h seed slice to `(first_forecast_hour - 1) % 24` (and Sunday `dow == 6` for Weekend Mode) restored accurate `20:00` evening peaks and `04:00` night troughs.
2. **State-Specific Live Weather (`backend/config.py`, `weather_client.py`):** Added `(lat, lon)` for all 36 States/UTs so state forecasts pull weather for the selected state rather than its parent region.
3. **Parallel Weather & Model Caching:** Replaced sequential 5-region Open-Meteo fetches with `ThreadPoolExecutor(max_workers=5)` and persisted trained models to `trained_models_v2.joblib`, cutting backend startup from ~45s to ~4s.
4. **Production Hardening:** Added `threading.Lock` on `_FORECAST_CACHE`, deterministic `zlib.crc32` fallback seeding, global FastAPI exception handler, per-request `AbortController` in `apiClient.ts`, `ErrorBoundary.tsx`, and browser-side Open-Meteo live fallback on Vercel.
5. **UI/Data Accuracy Fixes:** Locked Forecast Y-axis domain/ticks (`yAxisConfig`), wired `efficiency_gain_pct` end-to-end in Carbon Scorecard, fixed `Vehicles Removed (Daily)` formula, reconciled stacked abatement breakdown with `summary.abated_tco2`, fixed dark-on-dark contrast on the Sustainability Grade obsidian card, added region/state filtering to the CEA Deficit Leaderboard, and synced the left-rail status pill (`Live API` / `Live Weather` / `Offline Sim`).
6. **Codebase Cleanup:** Removed dead unused components (`Card.tsx`, `GridPulseMark.tsx`), wired `config.ts` and `cea2026Data.json` into `apiClient.ts`.

---

## 11. Running & Deployment Commands

```bash
# Backend (FastAPI on :8000)
pip install -r backend/requirements.txt
python -m uvicorn backend.main:app --host 0.0.0.0 --port 8000 --reload

# Frontend (Vite on :5173)
cd frontend
npm install
npm run dev

# Production Build
cd frontend && npm run build
```

- **Vercel Deployment:** Import `frontend` as Root Directory (framework: `Vite`). Optional env vars: `VITE_API_BASE_URL` (pointing to a Render/Railway backend) and `VITE_USE_MOCK_DATA`.

---

## 12. Recommended Project Report Structure

1. **Abstract** — 150 words summarizing GridPulse, XGBoost (`R² = 0.991`, `MAPE = 1.114%`), CEA 2026 benchmarking, ToD optimization, and carbon abatement.
2. **Introduction & Problem Statement** — India's rising peak demand (`270,832 MW` in May 2026), weather-driven volatility, peak pricing, and Scope 2 decarbonization.
3. **Literature Review / Existing Systems** — Naive persistence, linear regression/Ridge, tree ensembles, why XGBoost outperforms for tabular time-series with SHAP interpretability.
4. **System Architecture & Methodology** — Use the Mermaid diagram, repository layout, 30 leak-free features, chronological split, ToD rules, and carbon equations (Sections 2, 4, 6).
5. **Implementation** — Backend FastAPI pipeline, live Open-Meteo integration, CEA PDF extraction, React/TS frontend, and Vercel deployment (Sections 2, 3, 8, 9).
6. **Results & Evaluation** — Embed the full 6-region benchmark table, top feature importances, All-India/Karnataka CEA 2026 tables, top 15 shortage events, and sample forecast/charging/carbon outputs (Sections 5, 7, 8).
7. **Testing, Bug Fixes & Production Hardening** — Highlight the 16-hour phase-shift fix, calibration error `0.0 MW`, thread-safe caching, ErrorBoundary, and Vercel standalone live weather (Section 10).
8. **Conclusion & Future Scope** — Real-time SLDC/POSOCO telemetry feed, probabilistic quantile XGBoost, Optuna hyperparameter tuning, and automated PDF/CSV scorecard export.
