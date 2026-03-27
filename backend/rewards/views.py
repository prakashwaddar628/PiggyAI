from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .models import Reward, UserReward, Challenge
from .serializers import RewardSerializer, UserRewardSerializer, ChallengeSerializer


class RewardListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        rewards = Reward.objects.filter(is_active=True)
        return Response(RewardSerializer(rewards, many=True).data)


class UserRewardListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user_rewards = UserReward.objects.filter(user=request.user).select_related('reward')
        return Response(UserRewardSerializer(user_rewards, many=True).data)


class ChallengeListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        challenges = Challenge.objects.filter(is_active=True)
        return Response(ChallengeSerializer(challenges, many=True).data)


class CoinSummaryView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        profile = request.user.profile
        return Response({
            'coins': profile.coins,
            'streak': profile.streak_count,
            'last_active': profile.last_active,
        })
