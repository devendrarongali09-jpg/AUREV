
from django.db import IntegrityError, transaction
from django.db.models import Count
from django.db.models.functions import TruncMonth, TruncYear
from django.utils.dateparse import parse_date

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status

from .models import Interest


class NotifyMeAPIView(APIView):

    def post(self, request):

        product_id = request.data.get('product_id')
        shopper_id = request.data.get('shopper_id')

        if not product_id or not shopper_id:
            return Response(
                {'error': 'Product ID and shopper ID are required.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        shopper_id = str(shopper_id).strip()

        if not shopper_id or len(shopper_id) > 100:
            return Response(
                {'error': 'Invalid shopper ID.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            with transaction.atomic():
                interest, created = Interest.objects.get_or_create(
                    product_id=product_id,
                    shopper_id=shopper_id
                )

            return Response(
                {
                    'message': (
                        'Interest registered successfully!'
                        if created
                        else 'You have already registered interest in this product.'
                    ),
                    'created': created,
                    'interest_id': interest.id,
                    'product_id': interest.product_id,
                },
                status=(
                    status.HTTP_201_CREATED
                    if created
                    else status.HTTP_200_OK
                )
            )

        except IntegrityError:
            return Response(
                {
                    'message': 'Interest already registered.',
                    'created': False,
                },
                status=status.HTTP_200_OK
            )

        except (ValueError, TypeError):
            return Response(
                {'error': 'Invalid product ID.'},
                status=status.HTTP_400_BAD_REQUEST
            )


class InterestAnalyticsAPIView(APIView):

    def get(self, request):

        # 1. Get trend period
        period = request.query_params.get('period', 'monthly')

        if period not in ['monthly', 'yearly']:
            return Response(
                {'error': 'Invalid period. Use monthly or yearly.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # 2. Get date filters
        start_date_str = request.query_params.get('start_date')
        end_date_str = request.query_params.get('end_date')

        start_date = None
        end_date = None

        if start_date_str:
            start_date = parse_date(start_date_str)

            if start_date is None:
                return Response(
                    {'error': 'Invalid start_date. Use YYYY-MM-DD.'},
                    status=status.HTTP_400_BAD_REQUEST
                )

        if end_date_str:
            end_date = parse_date(end_date_str)

            if end_date is None:
                return Response(
                    {'error': 'Invalid end_date. Use YYYY-MM-DD.'},
                    status=status.HTTP_400_BAD_REQUEST
                )

        if start_date and end_date and start_date > end_date:
            return Response(
                {'error': 'start_date cannot be after end_date.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # 3. Base queryset
        queryset = Interest.objects.all()

        # Apply start date
        if start_date:
            queryset = queryset.filter(
                created_at__date__gte=start_date
            )

        # Apply end date (inclusive)
        if end_date:
            queryset = queryset.filter(
                created_at__date__lte=end_date
            )

        # 4. Total interests
        total_interests = queryset.count()

        # 5. Unique shoppers
        unique_shoppers = (
            queryset.values('shopper_id')
            .distinct()
            .count()
        )

        # 6. Product-wise analytics
        product_interest = (
            queryset
            .values(
                'product_id',
                'product__name',
                'product__category'
            )
            .annotate(
                interest_count=Count('id'),
                shopper_count=Count(
                    'shopper_id',
                    distinct=True
                )
            )
            .order_by('-interest_count')
        )

        # 7. Category-wise analytics
        category_interest = (
            queryset
            .values('product__category')
            .annotate(
                interest_count=Count('id'),
                shopper_count=Count(
                    'shopper_id',
                    distinct=True
                )
            )
            .order_by('-interest_count')
        )

        # 8. Monthly/yearly trend analytics
        if period == 'yearly':
            trend_function = TruncYear('created_at')
        else:
            trend_function = TruncMonth('created_at')

        trend_interest = (
            queryset
            .annotate(period=trend_function)
            .values('period')
            .annotate(
                interest_count=Count('id'),
                shopper_count=Count(
                    'shopper_id',
                    distinct=True
                )
            )
            .order_by('period')
        )

        # 9. Return filtered analytics
        return Response({
            'total_interests': total_interests,
            'unique_shoppers': unique_shoppers,
            'product_interest': list(product_interest),
            'category_interest': list(category_interest),
            'trend_interest': list(trend_interest),
            'selected_period': period,
            'applied_filters': {
                'start_date': (
                    start_date.isoformat() if start_date else None
                ),
                'end_date': (
                    end_date.isoformat() if end_date else None
                ),
            }
        })
