
from django.db import models


class Product(models.Model):

    CATEGORY_CHOICES = [
        ('Shirts', 'Shirts'),
        ('Hoodies', 'Hoodies'),
        ('Jackets', 'Jackets'),
        ('T-Shirts', 'T-Shirts'),
        ('Gym Wear', 'Gym Wear'),
    ]

    name = models.CharField(max_length=150)

    category = models.CharField(
        max_length=30,
        choices=CATEGORY_CHOICES
    )

    color = models.CharField(max_length=50)

    price = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    image_url = models.URLField(blank=True)

    status = models.CharField(
        max_length=30,
        default='Coming Soon'
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name

    class Meta:
        ordering = ['id']
