
from django.urls import path

from .views import (
    ProductListAPIView,
    AIProductSearchAPIView,
)

urlpatterns = [
    path('', ProductListAPIView.as_view(), name='product-list'),

    path(
        'ai-search/',
        AIProductSearchAPIView.as_view(),
        name='ai-product-search',
    ),
]
