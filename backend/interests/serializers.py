
from rest_framework import serializers
from .models import Interest


class InterestSerializer(serializers.ModelSerializer):

    class Meta:
        model = Interest
        fields = [
            'id',
            'product',
            'shopper_id',
            'created_at',
        ]
        read_only_fields = ['id', 'created_at']
