from django.urls import path
from .views import RewardListView, UserRewardListView, ChallengeListView, CoinSummaryView

urlpatterns = [
    path('', RewardListView.as_view(), name='reward-list'),
    path('my/', UserRewardListView.as_view(), name='user-rewards'),
    path('challenges/', ChallengeListView.as_view(), name='challenges'),
    path('coins/', CoinSummaryView.as_view(), name='coin-summary'),
]
