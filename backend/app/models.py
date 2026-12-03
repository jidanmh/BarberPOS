"""
Pydantic Models and Schemas for BarberPOS
Provides robust request validation and response serialization.
"""

from pydantic import BaseModel, Field, field_validator
from typing import Optional, List, Dict, Any
from datetime import date
import re


class TransactionBase(BaseModel):
    date: str = Field(..., description="Transaction date in YYYY-MM-DD format", example="2026-10-15")
    customers: int = Field(..., ge=0, description="Total daily customers (X)", example=18)
    actual_revenue: float = Field(..., ge=0, description="Total actual revenue in IDR (Y)", example=795000.0)
    notes: Optional[str] = Field(default="", description="Optional daily operational notes")

    @field_validator("date")
    @classmethod
    def validate_date_format(cls, v: str) -> str:
        if not re.match(r"^\d{4}-\d{2}-\d{2}$", v.strip()):
            raise ValueError("Date format must be strictly YYYY-MM-DD")
        return v.strip()


class TransactionCreate(TransactionBase):
    pass


class TransactionUpdate(BaseModel):
    date: Optional[str] = Field(None, description="Transaction date YYYY-MM-DD")
    customers: Optional[int] = Field(None, ge=0)
    actual_revenue: Optional[float] = Field(None, ge=0)
    notes: Optional[str] = None

    @field_validator("date")
    @classmethod
    def validate_date_format(cls, v: Optional[str]) -> Optional[str]:
        if v is not None:
            if not re.match(r"^\d{4}-\d{2}-\d{2}$", v.strip()):
                raise ValueError("Date format must be strictly YYYY-MM-DD")
            return v.strip()
        return v


class TransactionResponse(BaseModel):
    id: int
    date: str
    customers: int
    actual_revenue: float
    predicted_revenue: float
    error_variance: float
    error_percentage: float
    notes: Optional[str] = ""
    actual_revenue_formatted: str
    predicted_revenue_formatted: str
    variance_formatted: str


class PredictionRequest(BaseModel):
    customers: int = Field(..., ge=1, le=100, description="Projected customer count (X)", example=20)


class PredictionResponse(BaseModel):
    customers: int
    predicted_revenue: float
    predicted_revenue_formatted: str
    capster_recommendation: str
    tier: str
    badge: str
    color: str
    message: str
    description: str
    estimated_service_minutes: int
    avg_revenue_per_capster: float
    avg_revenue_per_capster_formatted: str
    formula: str


class KPISummary(BaseModel):
    total_actual_revenue: float
    total_actual_revenue_formatted: str
    total_predicted_revenue: float
    total_predicted_revenue_formatted: str
    avg_daily_customers: float
    total_transaction_days: int
    model_accuracy_percentage: float
    model_accuracy_display: str
    mae: float
    mape: float
    rmse: float


class TrendItem(BaseModel):
    date: str
    customers: int
    actual_revenue: float
    predicted_revenue: float
    variance: float


class ScatterItem(BaseModel):
    date: str
    customers: int
    actual_revenue: float
    predicted_trend: float


class AIInsightItem(BaseModel):
    category: str
    title: str
    value: str
    description: str
    action: str
    severity: str  # info, success, warning


class AIAnalystResponse(BaseModel):
    status: str
    overall_health: str
    key_metrics: Dict[str, Any]
    insights: List[AIInsightItem]
    capster_scheduling_guide: List[Dict[str, Any]]
