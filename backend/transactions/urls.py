from django.urls import path
from .views import (
    TransactionListCreateView,
    TransactionDetailView,
    FinancialSummaryView,
    MLInsightsView,
    InvestmentListCreateView,
    BudgetRecommendationsView,
)

urlpatterns = [
    path('', TransactionListCreateView.as_view(), name='transaction_list_create'),
    path('<int:pk>/', TransactionDetailView.as_view(), name='transaction_detail'),
    path('summary/', FinancialSummaryView.as_view(), name='financial_summary'),
    path('insights/', MLInsightsView.as_view(), name='ml_insights'),
    path('investments/', InvestmentListCreateView.as_view(), name='investment_list_create'),
    path('recommendations/', BudgetRecommendationsView.as_view(), name='budget_recommendations'),
]