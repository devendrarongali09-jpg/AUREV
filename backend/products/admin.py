
from django.contrib import admin
from .models import Product


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = (
        'id',
        'name',
        'category',
        'color',
        'price',
        'status',
        'created_at',
    )

    list_filter = ('category', 'color', 'status')
    search_fields = ('name', 'category', 'color')
    ordering = ('-created_at',)
