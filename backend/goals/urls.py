from django.urls import path
from .views import GoalListCreateView, GoalDetailView, GoalSaveView

urlpatterns = [
    path('', GoalListCreateView.as_view(), name='goal-list-create'),
    path('<int:pk>/', GoalDetailView.as_view(), name='goal-detail'),
    path('<int:pk>/save/', GoalSaveView.as_view(), name='goal-save'),
]
