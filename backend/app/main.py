"""
BarberPOS: Smart POS & Daily Revenue Prediction System
FastAPI Backend Application Entrypoint
"""

import os
from pathlib import Path
from contextlib import asynccontextmanager
from typing import List, Optional

from fastapi import FastAPI, HTTPException, status, Query, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse, PlainTextResponse, FileResponse
from fastapi.staticfiles import StaticFiles

from .database import init_db
from .models import (
    TransactionCreate,
    TransactionUpdate,
    TransactionResponse,
    PredictionRequest,
    PredictionResponse,
    KPISummary,
    AIAnalystResponse,
)
from .crud import (
    get_all_transactions,
    get_transaction_by_id,
    create_transaction,
    update_transaction,
    delete_transaction,
    get_kpis,
    get_trend_chart_data,
    get_scatter_chart_data,
    get_ai_analyst,
    reset_to_seed,
    export_csv,
)
from .ml_engine import (
    predict_revenue,
    get_capster_recommendation,
    INTERCEPT,
    SLOPE,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Ensure SQLite tables exist and calibrated seed data is populated
    init_db()
    yield
    # Teardown logic if any


app = FastAPI(
    title="BarberPOS: Smart POS & Revenue Prediction API",
    description=(
        "Production-ready backend API for barbershop POS transaction management "
        "and daily revenue forecasting based on Linear Regression: Y = -21857 + (45276 * X)."
    ),
    version="1.0.0",
    lifespan=lifespan,
)

# Enable CORS for frontend clients (Vite dev server, localhost, and custom deployments)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Determine static frontend asset path
STATIC_DIR = Path(__file__).resolve().parent.parent.parent / "static"
FRONTEND_DIST = Path(__file__).resolve().parent.parent.parent / "frontend" / "dist"


# -------------------------------------------------------------
# System & Health Endpoints
# -------------------------------------------------------------
@app.get("/api/health", tags=["System"])
def health_check():
    return {
        "status": "online",
        "app_name": "BarberPOS",
        "version": "1.0.0",
        "ml_model": {
            "formula": "Y = -21857 + (45276 * X)",
            "intercept": INTERCEPT,
            "slope": SLOPE,
            "target_accuracy": "98.2%",
        },
    }


# -------------------------------------------------------------
# Transaction CRUD Endpoints
# -------------------------------------------------------------
@app.get("/api/transactions", response_model=List[TransactionResponse], tags=["Transactions"])
def list_transactions(order_by: str = Query("date DESC", description="Sort order: date DESC, date ASC")):
    try:
        return get_all_transactions(order_by)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/transactions/{tx_id}", response_model=TransactionResponse, tags=["Transactions"])
def get_transaction(tx_id: int):
    tx = get_transaction_by_id(tx_id)
    if not tx:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Transaksi dengan ID #{tx_id} tidak ditemukan.",
        )
    return tx


@app.post(
    "/api/transactions",
    response_model=TransactionResponse,
    status_code=status.HTTP_201_CREATED,
    tags=["Transactions"],
)
def add_transaction(payload: TransactionCreate):
    try:
        new_tx = create_transaction(payload.model_dump())
        return new_tx
    except ValueError as ve:
        # Handles duplicate dates or validation constraints cleanly
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


@app.put("/api/transactions/{tx_id}", response_model=TransactionResponse, tags=["Transactions"])
def edit_transaction(tx_id: int, payload: TransactionUpdate):
    try:
        updated = update_transaction(tx_id, payload.model_dump(exclude_unset=True))
        return updated
    except KeyError as ke:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(ke))
    except ValueError as ve:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


@app.delete("/api/transactions/{tx_id}", tags=["Transactions"])
def remove_transaction(tx_id: int):
    try:
        delete_transaction(tx_id)
        return {"success": True, "message": f"Transaksi ID #{tx_id} berhasil dihapus."}
    except KeyError as ke:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(ke))
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


# -------------------------------------------------------------
# Analytics & Prediction Endpoints
# -------------------------------------------------------------
@app.get("/api/analytics/kpis", response_model=KPISummary, tags=["Analytics"])
def get_kpi_summary():
    return get_kpis()


@app.get("/api/analytics/trend", tags=["Analytics"])
def get_trend_chart():
    return get_trend_chart_data()


@app.get("/api/analytics/scatter", tags=["Analytics"])
def get_scatter_chart():
    return get_scatter_chart_data()


@app.post("/api/predict", response_model=PredictionResponse, tags=["Prediction"])
def predict_revenue_endpoint(payload: PredictionRequest):
    """
    Real-time revenue prediction & smart capster staffing recommendation.
    Formula: Y = -21857 + (45276 * X)
    """
    rec = get_capster_recommendation(payload.customers)
    return rec


@app.get("/api/analytics/ai-analyst", response_model=AIAnalystResponse, tags=["Analytics"])
def get_ai_analyst_insights():
    return get_ai_analyst()


# -------------------------------------------------------------
# Data Export & Reset Endpoints
# -------------------------------------------------------------
@app.get("/api/export/csv", tags=["Export"])
def download_csv_export():
    csv_content = export_csv()
    return Response(
        content=csv_content,
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=barberpos_transactions.csv"},
    )


@app.post("/api/reset-seed", tags=["System"])
def reset_seed_data():
    reset_to_seed()
    return {"success": True, "message": "Database berhasil di-reset dengan 25 data historis terkalibrasi."}


# -------------------------------------------------------------
# Static Frontend Serving (Instant Browser Preview)
# -------------------------------------------------------------
if STATIC_DIR.exists():
    app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")

    @app.get("/", response_class=HTMLResponse, include_in_schema=False)
    def serve_index():
        index_file = STATIC_DIR / "index.html"
        if index_file.exists():
            return FileResponse(str(index_file))
        return HTMLResponse("<h1>BarberPOS API is running</h1><p>Visit <a href='/docs'>/docs</a></p>")
