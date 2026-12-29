# FinSight — AI-Powered Personal Finance & ML Analytics Platform

**FinSight** is a AI personal finance and wealth analytics platform built with **React**, **Django**, and **FastAPI**. It combines clean transaction and investment tracking with machine learning models for expense forecasting, anomaly detection, and 50/30/20 budget recommendations.

---

## Key Features

- **Interactive Financial Dashboard:** Real-time overview of Net Balance, Total Income, Total Expense, Savings Rate, and category breakdowns powered by Chart.js.
- **ML Expense Forecasting:** Uses Linear Regression (via a dedicated FastAPI microservice) to analyze 6-month spending history and predict next month's expenses.
- **Anomaly Detection:** Flags unusual or outlier transactions automatically using an **Isolation Forest** model.
- **Investment Portfolio Tracker:** Track stocks, mutual funds, ETFs, fixed deposits, and crypto with live return calculations.
- **Smart 50/30/20 Budget Engine:** Generates personalized monthly allocation targets (Needs, Wants, Savings) based on your income.
- **One-Click PDF Reports:** Export a formatted financial intelligence report including KPIs, flagged anomalies, and recent transactions using `jsPDF`.
- **JWT Authentication:** Secure Sign Up and Sign In flow with per-user isolated financial data.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React (Vite), Chart.js, Lucide Icons, Axios, jsPDF |
| **Backend API** | Django, Django REST Framework, SimpleJWT, SQLite |
| **ML Microservice** | FastAPI, scikit-learn (Linear Regression & Isolation Forest), Pandas |

---

## Screenshots

### Overview Dashboard
![Overview](assets/overview.png)

### Transactions
![Transactions](assets/transactions.png)

### Investments
![Investments](assets/investments.png)

### AI & Budgets
![AI & Budgets](assets/ai.png)

### Exported PDF Financial Report
![FinSight Report](assets/FinSight_Report.png)

---

## Running Locally

### 1. Clone the Repository
```bash
git clone [https://github.com/Maashu30/FinSight.git](https://github.com/Maashu30/FinSight.git)
cd FinSight

## Live Demo

- **Web App:** [https://fin-sight-navy-omega.vercel.app/](https://fin-sight-navy-omega.vercel.app/)
- **Backend API:** `https://finsight-backend-63zt.onrender.com`
- **ML Microservice:** `https://finsight-ml-5bqu.onrender.com`

> **Demo Credentials:** Username: `demo` | Password: `Demo@1234`  
> *(Note: Hosted on Render's free tier — the first request may take ~30–50 seconds while the backend wakes up.)*