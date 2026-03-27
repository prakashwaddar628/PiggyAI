from rest_framework import serializers
from .models import Reward, UserReward, Challenge


class RewardSerializer(serializers.ModelSerializer):
    class Meta:
        model = Reward
        fields = ['id', 'title', 'description', 'category', 'coins_amount', 'badge_emoji']


class UserRewardSerializer(serializers.ModelSerializer):
    reward = RewardSerializer(read_only=True)

    class Meta:
        model = UserReward
        fields = ['id', 'reward', 'coins_earned', 'earned_at']


class ChallengeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Challenge
        fields = ['id', 'title', 'description', 'target_coins', 'duration_days', 'emoji']
