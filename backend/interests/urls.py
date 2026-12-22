
from django.urls import path
from .views import NotifyMeAPIView, InterestAnalyticsAPIView


urlpatterns = [
    path('notify/', NotifyMeAPIView.as_view(), name='notify-me'),
    path(
    'analytics/',
    InterestAnalyticsAPIView.as_view(),
    name='interest-analytics'
),
]

