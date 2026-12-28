from rest_framework import serializers
from .models import Transaction, Investment


class TransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Transaction
        fields = ('id', 'title', 'amount', 'transaction_type', 'category', 'date', 'notes', 'created_at')
        read_only_fields = ('id', 'created_at')


class InvestmentSerializer(serializers.ModelSerializer):
    returns = serializers.SerializerMethodField()
    return_pct = serializers.SerializerMethodField()

    class Meta:
        model = Investment
        fields = ('id', 'name', 'asset_type', 'invested_amount', 'current_value', 'returns', 'return_pct', 'created_at')
        read_only_fields = ('id', 'created_at')

    def get_returns(self, obj):
        return float(obj.current_value - obj.invested_amount)

    def get_return_pct(self, obj):
        if obj.invested_amount == 0:
            return 0.0
        return round(float((obj.current_value - obj.invested_amount) / obj.invested_amount * 100), 2)