from typing import List
from fastapi import FastAPI
from pydantic import BaseModel
import numpy as np
import pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.ensemble import IsolationForest

app = FastAPI(title="FinSight ML Microservice", version="1.0.0")


class TransactionItem(BaseModel):
    id: int
    title: str
    amount: float
    category: str
    date: str  # YYYY-MM-DD


class AnalysisRequest(BaseModel):
    transactions: List[TransactionItem]


@app.get("/")
def health_check():
    return {"status": "FinSight ML Service is running"}


@app.post("/predict-expense")
def predict_expense(data: AnalysisRequest):
    if len(data.transactions) < 2:
        return {
            "predicted_next_month_expense": 0.0,
            "message": "Need at least 2 transactions across different months to predict."
        }

    df = pd.DataFrame([t.model_dump() for t in data.transactions])
    df["date"] = pd.to_datetime(df["date"])
    df["year_month"] = df["date"].dt.to_period("M")

    monthly = df.groupby("year_month")["amount"].sum().reset_index()
    monthly = monthly.sort_values("year_month")

    if len(monthly) < 2:
        avg = float(monthly["amount"].iloc[0])
        return {
            "predicted_next_month_expense": round(avg, 2),
            "monthly_history": [
                {"month": str(row["year_month"]), "total": float(row["amount"])}
                for _, row in monthly.iterrows()
            ],
            "message": "Only 1 month of data available; returning current month total as estimate."
        }

    X = np.arange(len(monthly)).reshape(-1, 1)
    y = monthly["amount"].values

    model = LinearRegression()
    model.fit(X, y)

    next_month_index = np.array([[len(monthly)]])
    prediction = max(0.0, float(model.predict(next_month_index)[0]))

    return {
        "predicted_next_month_expense": round(prediction, 2),
        "monthly_history": [
            {"month": str(row["year_month"]), "total": float(row["amount"])}
            for _, row in monthly.iterrows()
        ],
        "message": "Prediction generated using Linear Regression."
    }


@app.post("/detect-anomalies")
def detect_anomalies(data: AnalysisRequest):
    if len(data.transactions) < 5:
        return {
            "anomalies": [],
            "message": "Need at least 5 transactions to run Isolation Forest anomaly detection."
        }

    df = pd.DataFrame([t.model_dump() for t in data.transactions])
    amounts = df[["amount"]].values

    model = IsolationForest(contamination=0.15, random_state=42)
    df["anomaly"] = model.fit_predict(amounts)

    # IsolationForest marks anomalies as -1
    flagged = df[df["anomaly"] == -1].drop(columns=["anomaly"]).to_dict(orient="records")

    return {
        "total_checked": len(df),
        "anomalies_found": len(flagged),
        "anomalies": flagged
    }