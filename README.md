# FinSight — AI-Powered Personal Finance Platform

FinSight is a full-stack personal finance and analytics platform built with a microservices architecture. It combines a Django REST API, a FastAPI Machine Learning microservice, and an obsidian-dark React dashboard to track cash flow, manage investments, forecast expenses, and flag spending anomalies.

## Architecture

```text
React + Vite (Port 5173)  ──►  Django REST + JWT (Port 8000)  ──►  FastAPI ML Service (Port 8001)
   Chart.js / jsPDF                 SQLite Database                Scikit-learn (LR & Isolation Forest)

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

## Roadmap & Planned Enhancements

- [ ] **Bank Statement Importer (CSV / PDF):** Automated parsing of monthly bank and UPI statements using `pandas` / `pdfplumber` with auto-categorization to populate transactions, net balance, and ML forecasts in one click.
- [ ] **Setu Account Aggregator (AA) Integration:** Simulated real-world Indian bank-linking flow using the RBI-compliant Account Aggregator framework (OTP consent flow → automated balance & transaction fetch via Setu Sandbox).
- [ ] **Gmail Transaction Alert Sync:** Optional OAuth integration with the Gmail API to parse automated bank/UPI debit and credit alert emails into FinSight in real time.
- [ ] **Cloud Deployment:** Production hosting on Vercel (React) and Render (Django + FastAPI + PostgreSQL).