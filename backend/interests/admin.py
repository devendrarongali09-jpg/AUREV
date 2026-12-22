
from django.contrib import admin
from .models import Interest


@admin.register(Interest)
class InterestAdmin(admin.ModelAdmin):
    list_display = (
        'id',
        'product',
        'shopper_id',
        'created_at',
    )

    list_filter = ('created_at',)
    search_fields = (
        'shopper_id',
        'product__name',
    )

    ordering = ('-created_at',)
    readonly_fields = ('created_at',)
