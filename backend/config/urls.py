from django.contrib import admin
from django.http import JsonResponse
from django.urls import path, include

def api_home(request):
    return JsonResponse({"status": "FinSight Django API is running", "frontend": "http://localhost:5173/"})

urlpatterns = [
    path('', api_home),
    path('admin/', admin.site.urls),
    path('api/auth/', include('accounts.urls')),
    path('api/transactions/', include('transactions.urls')),
]