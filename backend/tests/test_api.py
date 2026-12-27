"""Fast offline integration & logical correctness tests for the GridPulse API."""

from fastapi.testclient import TestClient

from backend.main import app


def test_health_and_metadata():
    with TestClient(app) as client:
        r = client.get("/api/v1/health")
        assert r.status_code == 200
        body = r.json()
        assert body["status"] == "ok"
        assert body["models_ready"] is True
        assert body["dataset_rows"] == 34992
        assert body["total_states_tracked"] == 36
        assert len(body["cea_months_loaded"]) == 8

        r_reg = client.get("/api/v1/regions")
        assert r_reg.status_code == 200
        reg = r_reg.json()
        assert len(reg["macro_entities"]) == 6
        assert len(reg["states"]) == 36


def test_cea_summary_and_dataset_audit():
    with TestClient(app) as client:
        r = client.get("/api/v1/cea/summary?entity=Karnataka")
        assert r.status_code == 200
        data = r.json()
        assert data["level"] == "state"
        assert len(data["monthly_series"]) == 8
        assert len(data["top_shortage_events"]) == 15

        r_audit = client.get("/api/v1/dataset/audit?region=All_India")
        assert r_audit.status_code == 200
        audit = r_audit.json()
        assert audit["duplicate_timestamps"] == 0
        assert sum(audit["missing_values"].values()) == 0


def test_model_metrics_and_forecast_invariants():
    with TestClient(app) as client:
        r_m = client.get("/api/v1/models/metrics?region=All_India")
        assert r_m.status_code == 200
        metrics = r_m.json()
        assert len(metrics["models"]) == 4
        xgb = next(m for m in metrics["models"] if m["model_name"] == "XGBoost")
        assert xgb["r2_score"] > 0.98

        # Forecast bounds invariant & weekend mode propagation
        r_wd = client.post(
            "/api/v1/forecast",
            json={"entity": "All_India", "horizon_hours": 24, "is_weekend": False, "use_live_weather": False},
        )
        r_we = client.post(
            "/api/v1/forecast",
            json={"entity": "All_India", "horizon_hours": 24, "is_weekend": True, "use_live_weather": False},
        )
        assert r_wd.status_code == 200 and r_we.status_code == 200
        wd, we = r_wd.json(), r_we.json()
        assert wd["is_weekend_mode"] is False
        assert we["is_weekend_mode"] is True
        assert len(wd["points"]) == 24
        for pt in wd["points"]:
            assert pt["lower_bound_mw"] <= pt["predicted_mw"] <= pt["upper_bound_mw"]


def test_peak_charging_and_carbon_logic():
    with TestClient(app) as client:
        r_pc = client.post(
            "/api/v1/analytics/peak-charging",
            json={
                "entity": "All_India",
                "horizon_hours": 48,
                "is_weekend": True,
                "use_live_weather": False,
                "base_tariff_inr": 7.5,
                "shiftable_mw": 10.0,
            },
        )
        assert r_pc.status_code == 200
        pc = r_pc.json()
        assert pc["total_baseline_cost_inr"] >= pc["total_optimized_cost_inr"]
        assert pc["total_savings_inr"] == round(pc["total_baseline_cost_inr"] - pc["total_optimized_cost_inr"], 2)

        # Zero levers -> zero abatement & zero cost savings
        r_zero = client.post(
            "/api/v1/analytics/carbon-scorecard",
            json={
                "entity": "All_India",
                "horizon_hours": 24,
                "use_live_weather": False,
                "facility_mw": 10.0,
                "shiftable_pct": 0.0,
                "solar_capacity_mw": 0.0,
                "battery_capacity_mwh": 0.0,
                "efficiency_gain_pct": 0.0,
            },
        )
        assert r_zero.status_code == 200
        zs = r_zero.json()["summary"]
        assert zs["abated_tco2"] == 0.0
        assert zs["cost_savings_inr"] == 0.0
        assert zs["sustainability_grade"] == "D"

        # Active levers -> positive abatement
        r_act = client.post(
            "/api/v1/analytics/carbon-scorecard",
            json={
                "entity": "All_India",
                "horizon_hours": 48,
                "is_weekend": False,
                "use_live_weather": False,
                "facility_mw": 10.0,
                "shiftable_pct": 25.0,
                "solar_capacity_mw": 2.0,
                "battery_capacity_mwh": 4.0,
                "efficiency_gain_pct": 10.0,
            },
        )
        assert r_act.status_code == 200
        acs = r_act.json()["summary"]
        assert acs["abated_tco2"] > 0
        assert acs["optimized_emissions_tco2"] < acs["baseline_emissions_tco2"]


def test_invalid_entity_returns_400():
    with TestClient(app) as client:
        assert client.get("/api/v1/forecast?entity=Atlantis").status_code == 400
        assert client.get("/api/v1/models/metrics?region=Karnataka").status_code == 400
