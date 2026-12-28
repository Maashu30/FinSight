import os
import requests
from django.db.models import Sum
from rest_framework import generics, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import Transaction, Investment
from .serializers import TransactionSerializer, InvestmentSerializer


class TransactionListCreateView(generics.ListCreateAPIView):
    serializer_class = TransactionSerializer
    permission_classes = (permissions.IsAuthenticated,)

    def get_queryset(self):
        return Transaction.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class TransactionDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = TransactionSerializer
    permission_classes = (permissions.IsAuthenticated,)

    def get_queryset(self):
        return Transaction.objects.filter(user=self.request.user)


class FinancialSummaryView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        user_txns = Transaction.objects.filter(user=request.user)

        total_income = user_txns.filter(transaction_type='INCOME').aggregate(
            total=Sum('amount')
        )['total'] or 0

        total_expense = user_txns.filter(transaction_type='EXPENSE').aggregate(
            total=Sum('amount')
        )['total'] or 0

        category_breakdown = (
            user_txns.filter(transaction_type='EXPENSE')
            .values('category')
            .annotate(total=Sum('amount'))
            .order_by('-total')
        )

        return Response({
            'total_income': float(total_income),
            'total_expense': float(total_expense),
            'net_savings': float(total_income - total_expense),
            'category_breakdown': list(category_breakdown),
        })


class MLInsightsView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        expenses = Transaction.objects.filter(
            user=request.user,
            transaction_type='EXPENSE'
        )

        payload = {
            "transactions": [
                {
                    "id": t.id,
                    "title": t.title,
                    "amount": float(t.amount),
                    "category": t.category,
                    "date": t.date.strftime("%Y-%m-%d"),
                }
                for t in expenses
            ]
        }

        ml_url = os.getenv('ML_SERVICE_URL', 'http://127.0.0.1:8001')

        try:
            pred_res = requests.post(f"{ml_url}/predict-expense", json=payload, timeout=5)
            anom_res = requests.post(f"{ml_url}/detect-anomalies", json=payload, timeout=5)
            return Response({
                "prediction": pred_res.json(),
                "anomalies": anom_res.json(),
            })
        except requests.RequestException as e:
            return Response(
                {"error": "Could not reach ML service", "details": str(e)},
                status=503
            )


class InvestmentListCreateView(generics.ListCreateAPIView):
    serializer_class = InvestmentSerializer
    permission_classes = (permissions.IsAuthenticated,)

    def get_queryset(self):
        return Investment.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class BudgetRecommendationsView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        user_txns = Transaction.objects.filter(user=request.user)
        total_income = float(
            user_txns.filter(transaction_type='INCOME').aggregate(total=Sum('amount'))['total'] or 0
        )
        total_expense = float(
            user_txns.filter(transaction_type='EXPENSE').aggregate(total=Sum('amount'))['total'] or 0
        )

        # 50/30/20 Rule Benchmarks
        savings_rate = round(((total_income - total_expense) / total_income * 100), 1) if total_income > 0 else 0
        recommendations = []

        if savings_rate < 20:
            recommendations.append({
                "title": "Boost Savings Rate",
                "detail": f"Your savings rate is {savings_rate}%. Aim for at least 20% by trimming non-essential spending.",
                "status": "warning",
            })
        else:
            recommendations.append({
                "title": "Healthy Savings Rate",
                "detail": f"You are saving {savings_rate}% of your income—above the 20% benchmark. Consider investing surplus cash.",
                "status": "good",
            })

        top_cat = (
            user_txns.filter(transaction_type='EXPENSE')
            .values('category')
            .annotate(total=Sum('amount'))
            .order_by('-total')
            .first()
        )
        if top_cat and total_expense > 0:
            share = round(float(top_cat['total']) / total_expense * 100, 1)
            recommendations.append({
                "title": f"Top Spend: {top_cat['category']}",
                "detail": f"{top_cat['category']} accounts for {share}% (₹{float(top_cat['total']):,.0f}) of total expenses.",
                "status": "info",
            })

        return Response({
            "savings_rate": savings_rate,
            "recommended_needs_budget": round(total_income * 0.50, 2),
            "recommended_wants_budget": round(total_income * 0.30, 2),
            "recommended_savings_goal": round(total_income * 0.20, 2),
            "recommendations": recommendations,
        })