from rest_framework import serializers
from .models import SMSLog


class SMSLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = SMSLog
        fields = [
            'id', 'raw_content', 'amount', 'category',
            'merchant_name', 'auto_saved_amount', 'goal',
            'received_at', 'created_at',
        ]
        read_only_fields = ['auto_saved_amount', 'created_at']


class SMSTrackSerializer(serializers.Serializer):
    """Payload sent from mobile after parsing an SMS."""
    raw_content = serializers.CharField()
    amount = serializers.DecimalField(max_digits=10, decimal_places=2, allow_null=True, required=False)
    category = serializers.ChoiceField(choices=['credit', 'debit', 'unknown'], default='unknown')
    merchant_name = serializers.CharField(max_length=200, allow_blank=True, default='')
    received_at = serializers.DateTimeField()
    goal_id = serializers.IntegerField(allow_null=True, required=False)
