from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import status
from decimal import Decimal
from .models import SMSLog
from .serializers import SMSLogSerializer, SMSTrackSerializer
from goals.models import Goal


COINS_PER_SAVE = 5  # Coins awarded per auto-save transaction


class SMSTrackView(APIView):
    """
    Mobile app posts parsed SMS data here.
    Auto-save logic runs and coins are awarded.
    """
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = SMSTrackSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        data = serializer.validated_data
        goal = None
        auto_saved = Decimal('0')

        if data['category'] == 'debit' and data.get('amount'):
            # Fetch the active goal assigned (or the first active goal)
            goal_id = data.get('goal_id')
            if goal_id:
                goal = Goal.objects.filter(pk=goal_id, user=request.user, status='active').first()
            if not goal:
                goal = Goal.objects.filter(user=request.user, status='active').first()

            if goal:
                if goal.saving_mode == 'roundoff':
                    # Round up to nearest 10 and save the difference
                    amount = Decimal(str(data['amount']))
                    rounded = (amount // 10 + 1) * 10
                    auto_saved = rounded - amount
                elif goal.saving_mode == 'percentage':
                    auto_saved = Decimal(str(data['amount'])) * goal.saving_value / 100
                elif goal.saving_mode == 'fixed':
                    auto_saved = goal.saving_value

                auto_saved = auto_saved.quantize(Decimal('0.01'))
                goal.saved_amount += auto_saved
                if goal.saved_amount >= goal.target_amount:
                    goal.status = 'completed'
                goal.save()

                # Award coins
                profile = request.user.profile
                profile.coins += COINS_PER_SAVE
                profile.save()

        log = SMSLog.objects.create(
            user=request.user,
            raw_content=data['raw_content'],
            amount=data.get('amount'),
            category=data['category'],
            merchant_name=data['merchant_name'],
            auto_saved_amount=auto_saved,
            goal=goal,
            received_at=data['received_at'],
        )

        return Response({
            'log': SMSLogSerializer(log).data,
            'auto_saved': str(auto_saved),
            'coins_earned': COINS_PER_SAVE if auto_saved > 0 else 0,
        }, status=status.HTTP_201_CREATED)


class SMSLogListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        logs = SMSLog.objects.filter(user=request.user)[:50]
        return Response(SMSLogSerializer(logs, many=True).data)
