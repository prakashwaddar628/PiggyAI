from rest_framework import serializers
from .models import Goal


class GoalSerializer(serializers.ModelSerializer):
    progress_percentage = serializers.ReadOnlyField()
    remaining_amount = serializers.ReadOnlyField()

    class Meta:
        model = Goal
        fields = [
            'id', 'title', 'description', 'emoji',
            'target_amount', 'saved_amount', 'daily_target',
            'saving_mode', 'saving_value',
            'status', 'deadline',
            'progress_percentage', 'remaining_amount',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['saved_amount', 'created_at', 'updated_at']


class GoalSaveSerializer(serializers.Serializer):
    """Used when depositing money into a goal."""
    amount = serializers.DecimalField(max_digits=10, decimal_places=2, min_value=1)
