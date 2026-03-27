from django.urls import path
from .views import SMSTrackView, SMSLogListView

urlpatterns = [
    path('track/', SMSTrackView.as_view(), name='sms-track'),
    path('logs/', SMSLogListView.as_view(), name='sms-logs'),
]
