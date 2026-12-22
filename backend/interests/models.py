
from django.db import models
from products.models import Product


class Interest(models.Model):

    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name='interests'
    )

    shopper_id = models.CharField(max_length=100)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['product', 'shopper_id'],
                name='unique_shopper_product_interest'
            )
        ]

        ordering = ['-created_at']

    def __str__(self):
        return f"{self.shopper_id} - {self.product.name}"
