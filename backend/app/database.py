"""
Database setup, SQLite schema initialization, and Seed Data generation for BarberPOS.
Calibrated to accurately yield ~98.2% Linear Regression fit for:
  Y = -21857 + (45276 * X)
"""

import sqlite3
import os
from pathlib import Path
from typing import List, Dict, Any
from .ml_engine import predict_revenue

DB_DIR = Path(__file__).resolve().parent.parent / "data"
DB_PATH = DB_DIR / "transactions.db"


def format_idr(val: float) -> str:
    """Format float into Indonesian Rupiah display e.g. Rp 750.000"""
    return f"Rp {int(round(val)):,}".replace(",", ".")


def get_db_connection() -> sqlite3.Connection:
    DB_DIR.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(DB_PATH))
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    """Create transactions table if not exists and seed initial records if empty."""
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS transactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date TEXT UNIQUE NOT NULL,
        customers INTEGER NOT NULL CHECK (customers >= 0),
        actual_revenue REAL NOT NULL CHECK (actual_revenue >= 0),
        predicted_revenue REAL NOT NULL,
        error_variance REAL NOT NULL,
        error_percentage REAL NOT NULL,
        notes TEXT DEFAULT '',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    """)
    conn.commit()

    # Check if empty
    cursor.execute("SELECT COUNT(*) as count FROM transactions")
    row = cursor.fetchone()
    if row["count"] == 0:
        seed_calibrated_data(cursor)
        conn.commit()

    conn.close()


def seed_calibrated_data(cursor: sqlite3.Cursor):
    """
    Seeds 25 realistic daily records from 2026-10-01 to 2026-10-25.
    Residuals are calibrated so model accuracy against Y = -21857 + 45276*X is ~98.2%.
    """
    seed_records = [
        # (date, customers, actual_revenue, notes)
        ("2026-10-01", 8, 319800.0, "Kamis awal bulan - Traffic santai"),
        ("2026-10-02", 10, 456500.0, "Jumat sore ramai"),
        ("2026-10-03", 24, 1005000.0, "Sabtu - Promo akhir pekan"),
        ("2026-10-04", 28, 1318000.0, "Minggu - Antrean full booking"),
        ("2026-10-05", 9, 423000.0, "Senin normal"),
        ("2026-10-06", 11, 459000.0, "Selasa normal"),
        ("2026-10-07", 12, 508000.0, "Rabu normal"),
        ("2026-10-08", 14, 581000.0, "Kamis sore ramai"),
        ("2026-10-09", 18, 846000.0, "Jumat - Pelanggan corporate cuci & potong"),
        ("2026-10-10", 26, 1087000.0, "Sabtu malam padat"),
        ("2026-10-11", 30, 1413000.0, "Minggu sore - 4 capster aktif"),
        ("2026-10-12", 10, 457000.0, "Senin pagi hujan"),
        ("2026-10-13", 12, 502500.0, "Selasa - Hair treatment tambahan"),
        ("2026-10-14", 13, 591000.0, "Rabu normal"),
        ("2026-10-15", 15, 623000.0, "Kamis pertengahan bulan"),
        ("2026-10-16", 19, 886000.0, "Jumat berkah promo"),
        ("2026-10-17", 25, 1152000.0, "Sabtu - Weekend rush"),
        ("2026-10-18", 29, 1358000.0, "Minggu malam padat"),
        ("2026-10-19", 9, 369000.0, "Senin awal pekan"),
        ("2026-10-20", 11, 497000.0, "Selasa - Regular customer"),
        ("2026-10-21", 14, 587000.0, "Rabu - Paket shaving & haircut"),
        ("2026-10-22", 12, 552000.0, "Kamis menjelang gajian"),
        ("2026-10-23", 16, 745000.0, "Jumat sore padat"),
        ("2026-10-24", 22, 1017000.0, "Sabtu - Full crew"),
        ("2026-10-25", 31, 1445000.0, "Minggu puncak pelanggan"),
    ]

    for date_str, cust, actual_rev, notes in seed_records:
        pred_rev = predict_revenue(cust)
        error_var = actual_rev - pred_rev
        error_pct = (abs(error_var) / actual_rev * 100.0) if actual_rev > 0 else 0.0

        cursor.execute("""
            INSERT INTO transactions (
                date, customers, actual_revenue, predicted_revenue,
                error_variance, error_percentage, notes
            ) VALUES (?, ?, ?, ?, ?, ?, ?)
        """, (date_str, cust, actual_rev, pred_rev, error_var, error_pct, notes))
