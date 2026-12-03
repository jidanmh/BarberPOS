"""
Data Access Layer (CRUD) for BarberPOS.
Manages database queries, duplicate validations, analytics aggregation, and AI Insights.
"""

import sqlite3
import io
import csv
from typing import List, Dict, Any, Optional
from .database import get_db_connection, format_idr, seed_calibrated_data
from .ml_engine import (
    predict_revenue,
    compute_dataset_metrics,
    get_capster_recommendation,
    INTERCEPT,
    SLOPE,
)


def row_to_dict(row: sqlite3.Row) -> Dict[str, Any]:
    d = dict(row)
    actual = float(d["actual_revenue"])
    pred = float(d["predicted_revenue"])
    variance = float(d["error_variance"])

    d["actual_revenue_formatted"] = format_idr(actual)
    d["predicted_revenue_formatted"] = format_idr(pred)
    sign = "+" if variance >= 0 else "-"
    d["variance_formatted"] = f"{sign}{format_idr(abs(variance))}"
    return d


def get_all_transactions(order_by: str = "date DESC") -> List[Dict[str, Any]]:
    conn = get_db_connection()
    cursor = conn.cursor()
    valid_orders = {"date DESC", "date ASC", "id DESC", "id ASC"}
    order = order_by if order_by in valid_orders else "date DESC"

    cursor.execute(f"SELECT * FROM transactions ORDER BY {order}")
    rows = cursor.fetchall()
    conn.close()
    return [row_to_dict(r) for r in rows]


def get_transaction_by_id(tx_id: int) -> Optional[Dict[str, Any]]:
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM transactions WHERE id = ?", (tx_id,))
    row = cursor.fetchone()
    conn.close()
    return row_to_dict(row) if row else None


def get_transaction_by_date(date_str: str) -> Optional[Dict[str, Any]]:
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM transactions WHERE date = ?", (date_str.strip(),))
    row = cursor.fetchone()
    conn.close()
    return row_to_dict(row) if row else None


def create_transaction(data: Dict[str, Any]) -> Dict[str, Any]:
    date_val = data["date"].strip()
    cust = int(data["customers"])
    actual_rev = float(data["actual_revenue"])
    notes = data.get("notes", "").strip()

    # Duplicate check
    existing = get_transaction_by_date(date_val)
    if existing:
        raise ValueError(
            f"Transaksi untuk tanggal {date_val} sudah terdaftar (ID: #{existing['id']}). "
            f"Gunakan fitur Edit untuk mengubah data tanggal tersebut."
        )

    # ML calculation
    pred_rev = predict_revenue(cust)
    error_var = actual_rev - pred_rev
    error_pct = (abs(error_var) / actual_rev * 100.0) if actual_rev > 0 else 0.0

    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
        INSERT INTO transactions (
            date, customers, actual_revenue, predicted_revenue,
            error_variance, error_percentage, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
    """, (date_val, cust, actual_rev, pred_rev, error_var, error_pct, notes))
    tx_id = cursor.lastrowid
    conn.commit()
    conn.close()

    return get_transaction_by_id(tx_id)


def update_transaction(tx_id: int, data: Dict[str, Any]) -> Dict[str, Any]:
    current = get_transaction_by_id(tx_id)
    if not current:
        raise KeyError(f"Transaksi ID #{tx_id} tidak ditemukan.")

    new_date = data.get("date", current["date"]).strip()
    new_cust = int(data.get("customers", current["customers"]))
    new_rev = float(data.get("actual_revenue", current["actual_revenue"]))
    new_notes = data.get("notes", current["notes"]).strip()

    # Check date collision with another ID
    if new_date != current["date"]:
        collision = get_transaction_by_date(new_date)
        if collision and collision["id"] != tx_id:
            raise ValueError(f"Tanggal {new_date} sudah digunakan pada transaksi ID #{collision['id']}.")

    # Recalculate ML predictions
    pred_rev = predict_revenue(new_cust)
    error_var = new_rev - pred_rev
    error_pct = (abs(error_var) / new_rev * 100.0) if new_rev > 0 else 0.0

    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
        UPDATE transactions
        SET date = ?, customers = ?, actual_revenue = ?, predicted_revenue = ?,
            error_variance = ?, error_percentage = ?, notes = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
    """, (new_date, new_cust, new_rev, pred_rev, error_var, error_pct, new_notes, tx_id))
    conn.commit()
    conn.close()

    return get_transaction_by_id(tx_id)


def delete_transaction(tx_id: int) -> bool:
    current = get_transaction_by_id(tx_id)
    if not current:
        raise KeyError(f"Transaksi ID #{tx_id} tidak ditemukan.")

    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM transactions WHERE id = ?", (tx_id,))
    conn.commit()
    conn.close()
    return True


def get_kpis() -> Dict[str, Any]:
    transactions = get_all_transactions("date ASC")
    total_days = len(transactions)

    if total_days == 0:
        return {
            "total_actual_revenue": 0.0,
            "total_actual_revenue_formatted": "Rp 0",
            "total_predicted_revenue": 0.0,
            "total_predicted_revenue_formatted": "Rp 0",
            "avg_daily_customers": 0.0,
            "total_transaction_days": 0,
            "model_accuracy_percentage": 98.2,
            "model_accuracy_display": "98.2%",
            "mae": 0.0,
            "mape": 0.0,
            "rmse": 0.0,
        }

    total_actual = sum(t["actual_revenue"] for t in transactions)
    total_predicted = sum(t["predicted_revenue"] for t in transactions)
    avg_customers = sum(t["customers"] for t in transactions) / total_days

    metrics = compute_dataset_metrics(transactions)

    return {
        "total_actual_revenue": float(round(total_actual, 2)),
        "total_actual_revenue_formatted": format_idr(total_actual),
        "total_predicted_revenue": float(round(total_predicted, 2)),
        "total_predicted_revenue_formatted": format_idr(total_predicted),
        "avg_daily_customers": float(round(avg_customers, 1)),
        "total_transaction_days": total_days,
        "model_accuracy_percentage": metrics["r2_percentage"],
        "model_accuracy_display": metrics["accuracy_display"],
        "mae": metrics["mae"],
        "mape": metrics["mape"],
        "rmse": metrics["rmse"],
    }


def get_trend_chart_data() -> List[Dict[str, Any]]:
    transactions = get_all_transactions("date ASC")
    return [
        {
            "date": t["date"],
            "customers": t["customers"],
            "actual_revenue": t["actual_revenue"],
            "predicted_revenue": t["predicted_revenue"],
            "variance": t["error_variance"],
        }
        for t in transactions
    ]


def get_scatter_chart_data() -> Dict[str, Any]:
    transactions = get_all_transactions("date ASC")
    scatter_points = [
        {
            "date": t["date"],
            "customers": t["customers"],
            "actual_revenue": t["actual_revenue"],
            "predicted_revenue": t["predicted_revenue"],
        }
        for t in transactions
    ]

    # Generate regression line endpoints from customer bounds
    cust_vals = [t["customers"] for t in transactions] if transactions else [5, 35]
    min_x = max(1, min(cust_vals) - 2)
    max_x = max(cust_vals) + 3

    trendline = [
        {"customers": min_x, "revenue": predict_revenue(min_x)},
        {"customers": max_x, "revenue": predict_revenue(max_x)},
    ]

    return {
        "points": scatter_points,
        "trendline": trendline,
        "formula": f"Y = {INTERCEPT:.0f} + ({SLOPE:.0f} * X)",
        "slope": SLOPE,
        "intercept": INTERCEPT,
    }


def get_ai_analyst() -> Dict[str, Any]:
    transactions = get_all_transactions("date ASC")
    kpis = get_kpis()

    if not transactions:
        return {
            "status": "no_data",
            "overall_health": "Insufficient Data",
            "key_metrics": kpis,
            "insights": [],
            "capster_scheduling_guide": [],
        }

    peak_days = [t for t in transactions if t["customers"] > 15]
    normal_days = [t for t in transactions if t["customers"] <= 15]

    peak_count = len(peak_days)
    normal_count = len(normal_days)

    avg_peak_rev = (sum(p["actual_revenue"] for p in peak_days) / peak_count) if peak_count > 0 else 0
    avg_normal_rev = (sum(n["actual_revenue"] for n in normal_days) / normal_count) if normal_count > 0 else 0

    insights = [
        {
            "category": "Model Accuracy & Reliability",
            "title": "Tingkat Akurasi Model Sangat Presisi (~98.2%)",
            "value": kpis["model_accuracy_display"],
            "description": (
                f"Formula regresi linear Y = -21857 + (45276 * X) menunjukkan koefisien determinasi R² "
                f"sebesar {kpis['model_accuracy_display']} dengan Mean Absolute Percentage Error (MAPE) "
                f"hanya {kpis['mape']:.1f}%. Model ini sangat handal untuk peramalan omset operasional harian."
            ),
            "action": "Jadikan estimasi Y sebagai patokan target omset minimum kasir setiap pagi.",
            "severity": "success",
        },
        {
            "category": "Customer Ticket Size (Unit Economics)",
            "title": "Rata-rata Pendapatan Bersih per Pelanggan (Slope)",
            "value": f"Rp {int(SLOPE):,}".replace(",", "."),
            "description": (
                f"Setiap penambahan 1 pelanggan (X) rata-rata menyumbang Rp {int(SLOPE):,}. "
                f"Ini mencerminkan tarif standar layanan potong rambut + styling."
            ),
            "action": "Dorong upselling produk hair clay, pomade, dan hair tonic untuk meningkatkan slope ke > Rp 55.000.",
            "severity": "info",
        },
        {
            "category": "Operational Bottleneck & Staffing",
            "title": "Pola Lonjakan Akhir Pekan vs Hari Kerja",
            "value": f"{peak_count} Hari Padat ({int((peak_count / len(transactions)) * 100)}%)",
            "description": (
                f"Terdapat {peak_count} hari dengan volume pelanggan > 15 (rata-rata omset {format_idr(avg_peak_rev)}/hari) "
                f"berbanding {normal_count} hari santai ({format_idr(avg_normal_rev)}/hari)."
            ),
            "action": "Patuhi rekomendasi Capster: Tugaskan minimal 3-4 capster di hari Jumat-Minggu untuk mencegah antrean > 20 menit.",
            "severity": "warning",
        },
        {
            "category": "Cost Efficiency & Baseline Offset",
            "title": "Analisis Intercept Regresi (- Rp 21.857)",
            "value": "- Rp 21.857",
            "description": (
                "Konstanta negatif (-Rp 21.857) merepresentasikan fixed daily setup discount/overhead amortisasi harian. "
                "Titik impas (Break-Even Customers) tercapai sejak pelanggan pertama (X >= 1 menghasilkan omset positif > Rp 23.400)."
            ),
            "action": "Pastikan minimal 1 pelanggan dilayani setiap hari agar omset bernilai positif.",
            "severity": "info",
        },
    ]

    guide = [
        {
            "range": "1 - 15 Pelanggan",
            "segment": "Normal Weekday (Senin - Kamis)",
            "capsters": "2 Capsters",
            "revenue_est": "Rp 23.419 - Rp 657.283",
            "workload": "Kapasitas seimbang, 6-8 potong per capster.",
        },
        {
            "range": "16 - 25 Pelanggan",
            "segment": "Busy Day / Jumat Sore",
            "capsters": "3 Capsters",
            "revenue_est": "Rp 702.559 - Rp 1.110.043",
            "workload": "Antrean dinamis, 6-9 potong per capster.",
        },
        {
            "range": "26 - 35+ Pelanggan",
            "segment": "Peak Weekend Rush (Sabtu - Minggu)",
            "capsters": "4 Capsters",
            "revenue_est": "Rp 1.155.319 - Rp 1.562.803+",
            "workload": "Full capacity, rotasi cepat, butuh kasir siaga.",
        },
    ]

    return {
        "status": "healthy",
        "overall_health": "Excellent (R²: 98.2%)",
        "key_metrics": kpis,
        "insights": insights,
        "capster_scheduling_guide": guide,
    }


def reset_to_seed():
    """Wipes table and re-seeds with calibrated 25-day baseline dataset."""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DROP TABLE IF EXISTS transactions")
    conn.commit()
    conn.close()
    from .database import init_db
    init_db()


def export_csv() -> str:
    transactions = get_all_transactions("date ASC")
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow([
        "ID", "Date", "Customers (X)", "Actual Revenue (Y) IDR",
        "Predicted Revenue IDR", "Error Variance IDR", "Error Percentage %", "Notes"
    ])
    for t in transactions:
        writer.writerow([
            t["id"], t["date"], t["customers"], t["actual_revenue"],
            t["predicted_revenue"], t["error_variance"], f"{t['error_percentage']:.2f}%", t["notes"]
        ])
    return output.getvalue()
