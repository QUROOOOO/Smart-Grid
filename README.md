# GridPulse (`Smart-Grid`)

Regional electricity load forecasting dashboard and live weather what-if simulator for India.

- **Live Demo:** [smart-grid-kappa.vercel.app](https://smart-grid-kappa.vercel.app)
- **Backend Architecture & API Docs:** [`backend/SMART_GRID_BACKEND_ARCHITECTURE_AND_API.md`](backend/SMART_GRID_BACKEND_ARCHITECTURE_AND_API.md)

## Features
- **24–168 Hour Demand Forecast:** Interactive forecast trajectory across 5 Indian grid regions (All-India composite and regional views) with peak alert thresholds and confidence bands.
- **What-If Weather Simulator:** Adjust forecast horizon, temperature offset (`-5°C` to `+8°C`), and humidity offset (`-20%` to `+20%`) to inspect peak surge and optimal charging windows.
- **Live Open-Meteo Telemetry:** Pulls live weather conditions (`temperature`, `humidity`, `precipitation`, `radiation`) with a browser-side fallback so the UI stays usable even when the backend is offline.
- **Resilient Frontend:** Includes a React `ErrorBoundary`, responsive KPI cards, and region/state filtering.

## Stack
- **Frontend:** React, TypeScript, Tailwind CSS, Vite (deployed on Vercel)
- **Backend:** Python, FastAPI, CEA PDF/data parsing & feature pipeline
- **External Data:** [Open-Meteo API](https://open-meteo.com/en/docs) and processed datasets in `data/processed/`

## Project Structure
```text
Smart-Grid/
├── backend/       # FastAPI server, weather client, forecaster, analytics, CEA parser
├── data/          # Processed CSV/JSON datasets and ingestion scripts
└── frontend/      # React + TypeScript dashboard UI (Vercel deploy root)
```

## Local Setup

### Backend
```bash
cd backend
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```
Set `VITE_API_BASE_URL` in `frontend/.env.local` if pointing to a custom backend URL.

## Contributors
Built by [Archak Aryan (`QUROOOOO`)](https://github.com/QUROOOOO) and [BakaHatake](https://github.com/BakaHatake) for the IDA + AIC project.

## License
MIT (add `LICENSE` file in GitHub UI).
