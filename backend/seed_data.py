import os
import django
from datetime import date

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from django.contrib.auth.models import User
from transactions.models import Transaction

user = User.objects.get(username='demo_user')

sample_data = [
    # Monthly Income (Jul - Dec 2026)
    ("Monthly Salary", 45000, "INCOME", "Salary", date(2026, 7, 1)),
    ("Monthly Salary", 45000, "INCOME", "Salary", date(2026, 8, 1)),
    ("Monthly Salary", 45000, "INCOME", "Salary", date(2026, 9, 1)),
    ("Monthly Salary", 48000, "INCOME", "Salary", date(2026, 10, 1)),
    ("Monthly Salary", 48000, "INCOME", "Salary", date(2026, 11, 1)),
    ("Monthly Salary", 48000, "INCOME", "Salary", date(2026, 12, 1)),

    # Normal Monthly Expenses
    ("Groceries & Food", 4800, "EXPENSE", "Food", date(2026, 7, 10)),
    ("Metro & Fuel", 1800, "EXPENSE", "Transportation", date(2026, 7, 15)),
    ("Electricity & WiFi", 2200, "EXPENSE", "Bills", date(2026, 7, 20)),

    ("Groceries & Food", 5100, "EXPENSE", "Food", date(2026, 8, 11)),
    ("Metro & Fuel", 2000, "EXPENSE", "Transportation", date(2026, 8, 16)),
    ("Clothing", 3200, "EXPENSE", "Shopping", date(2026, 8, 22)),

    ("Groceries & Food", 5300, "EXPENSE", "Food", date(2026, 9, 9)),
    ("Online Course", 2900, "EXPENSE", "Education", date(2026, 9, 14)),
    ("Electricity & WiFi", 2300, "EXPENSE", "Bills", date(2026, 9, 21)),

    ("Groceries & Food", 5000, "EXPENSE", "Food", date(2026, 10, 10)),
    ("Movies & Dining", 1900, "EXPENSE", "Entertainment", date(2026, 10, 18)),
    ("Metro & Fuel", 2100, "EXPENSE", "Transportation", date(2026, 10, 25)),

    ("Groceries & Food", 5400, "EXPENSE", "Food", date(2026, 11, 8)),
    ("Electricity & WiFi", 2400, "EXPENSE", "Bills", date(2026, 11, 19)),
    ("Unusual Gadget Splurge", 18500, "EXPENSE", "Shopping", date(2026, 11, 24)),  # Anomaly!

    ("Groceries & Food", 5200, "EXPENSE", "Food", date(2026, 12, 7)),
    ("Metro & Fuel", 2200, "EXPENSE", "Transportation", date(2026, 12, 14)),
    ("Emergency Laptop Repair", 22000, "EXPENSE", "Other", date(2026, 12, 20)),   # Anomaly!
]

for title, amount, t_type, category, dt in sample_data:
    Transaction.objects.get_or_create(
        user=user,
        title=title,
        amount=amount,
        transaction_type=t_type,
        category=category,
        date=dt,
    )

print(f"Seeded {len(sample_data)} transactions for {user.username}!")