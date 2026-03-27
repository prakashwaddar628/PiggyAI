from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from django.shortcuts import get_object_or_404
from decimal import Decimal
from .models import Goal
from .serializers import GoalSerializer, GoalSaveSerializer
from rewards.models import Reward, UserReward


class GoalListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        goals = Goal.objects.filter(user=request.user)
        serializer = GoalSerializer(goals, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = GoalSerializer(data=request.data)
        if serializer.is_valid():
            goal = serializer.save(user=request.user)

            # Compute daily_target if deadline is set
            if goal.deadline:
                from datetime import date
                days_left = (goal.deadline - date.today()).days
                if days_left > 0:
                    goal.daily_target = Decimal(str(goal.target_amount)) / days_left
                    goal.save()

            return Response(GoalSerializer(goal).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class GoalDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        goal = get_object_or_404(Goal, pk=pk, user=request.user)
        return Response(GoalSerializer(goal).data)

    def patch(self, request, pk):
        goal = get_object_or_404(Goal, pk=pk, user=request.user)
        serializer = GoalSerializer(goal, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request, pk):
        goal = get_object_or_404(Goal, pk=pk, user=request.user)
        goal.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class GoalSaveView(APIView):
    """Manually deposit money into a goal."""
    permission_classes = [IsAuthenticated]

    def post(self, request, pk):
        goal = get_object_or_404(Goal, pk=pk, user=request.user)
        serializer = GoalSaveSerializer(data=request.data)
        if serializer.is_valid():
            amount = Decimal(str(serializer.validated_data['amount']))
            goal.saved_amount += amount
            if goal.saved_amount >= goal.target_amount:
                goal.status = 'completed'
                # Award goal completion reward
                reward, _ = Reward.objects.get_or_create(
                    title='Goal Achieved! 🎉',
                    defaults={'description': 'Completed a saving goal.', 'coins_amount': 100, 'category': 'goal', 'badge_emoji': '🏆'}
                )
                UserReward.objects.create(user=request.user, reward=reward, coins_earned=reward.coins_amount)
                profile = request.user.profile
                profile.coins += reward.coins_amount
                profile.save()
            goal.save()
            return Response(GoalSerializer(goal).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
