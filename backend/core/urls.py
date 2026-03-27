"""PiggyAI root URL configuration."""
from django.contrib import admin
from django.urls import path, include
from rest_framework_simplejwt.views import TokenRefreshView

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('users.urls')),
    path('api/auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('api/goals/', include('goals.urls')),
    path('api/rewards/', include('rewards.urls')),
    path('api/sms/', include('sms_tracker.urls')),
]
