
from rest_framework import generics
from .models import Product
from .serializers import ProductSerializer


class ProductListAPIView(generics.ListAPIView):
    serializer_class = ProductSerializer

    def get_queryset(self):
        queryset = Product.objects.all()

        category = self.request.query_params.get('category')
        color = self.request.query_params.get('color')
        max_price = self.request.query_params.get('max_price')

        if category:
            queryset = queryset.filter(
                category__iexact=category.strip()
            )

        if color:
            queryset = queryset.filter(
                color__iexact=color.strip()
            )

        if max_price:
            try:
                queryset = queryset.filter(price__lt=float(max_price))
            except (ValueError, TypeError):
                pass

        return queryset

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status

from .ai_search import parse_product_query


class AIProductSearchAPIView(APIView):

    def get(self, request):

        query = request.query_params.get("q", "").strip()

        if not query:
            return Response(
                {"error": "Please enter a product search query."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if len(query) > 200:
            return Response(
                {"error": "Search query is too long."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        filters = parse_product_query(query)

        queryset = Product.objects.all()

        if filters["category"]:
            queryset = queryset.filter(
                category=filters["category"]
            )

        if filters["color"]:
            queryset = queryset.filter(
                color__iexact=filters["color"]
            )

        if filters["max_price"] is not None:
            queryset = queryset.filter(
                price__lt=filters["max_price"]
            )

        serializer = ProductSerializer(queryset, many=True)

        return Response({
            "query": query,
            "filters": filters,
            "count": queryset.count(),
            "results": serializer.data,
        })
