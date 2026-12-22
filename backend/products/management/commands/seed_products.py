
from django.core.management.base import BaseCommand
from products.models import Product


PRODUCTS = [
    {
        "name": "Oxford White Shirt",
        "category": "Shirts",
        "color": "White",
        "price": "899",
        "image_url": "https://images.unsplash.com/photo-1603252109303-2751441dd157",
    },
    {
        "name": "Premium Black Shirt",
        "category": "Shirts",
        "color": "Black",
        "price": "1299",
        "image_url": "https://images.unsplash.com/photo-1598033129183-c4f50c736f10",
    },
    {
        "name": "Classic Black Hoodie",
        "category": "Hoodies",
        "color": "Black",
        "price": "1499",
        "image_url": "https://images.unsplash.com/photo-1556821840-3a63f95609a7",
    },
    {
        "name": "Urban Grey Hoodie",
        "category": "Hoodies",
        "color": "Grey",
        "price": "1699",
        "image_url": "https://images.unsplash.com/photo-1578681994506-b8f463449011",
    },
    {
        "name": "Essential Denim Jacket",
        "category": "Jackets",
        "color": "Blue",
        "price": "2499",
        "image_url": "https://images.unsplash.com/photo-1543076447-215ad9ba6923",
    },
    {
        "name": "Midnight Bomber Jacket",
        "category": "Jackets",
        "color": "Black",
        "price": "2999",
        "image_url": "https://images.unsplash.com/photo-1591047139829-d91aecb6caea",
    },
    {
        "name": "Essential White Tee",
        "category": "T-Shirts",
        "color": "White",
        "price": "599",
        "image_url": "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab",
    },
    {
        "name": "Oversized Black Tee",
        "category": "T-Shirts",
        "color": "Black",
        "price": "799",
        "image_url": "https://images.unsplash.com/photo-1503341504253-dff4815485f1",
    },
    {
        "name": "Performance Joggers",
        "category": "Gym Wear",
        "color": "Black",
        "price": "999",
        "image_url": "https://images.unsplash.com/photo-1552902865-b72c031ac5ea",
    },
    {
        "name": "Active Training Tee",
        "category": "Gym Wear",
        "color": "Grey",
        "price": "699",
        "image_url": "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c",
    },
]


class Command(BaseCommand):
    help = "Load the AUREV sample product catalog"

    def handle(self, *args, **kwargs):
        for item in PRODUCTS:
            Product.objects.update_or_create(
                name=item["name"],
                defaults={
                    **item,
                    "status": "Coming Soon",
                },
            )

        self.stdout.write(
            self.style.SUCCESS(
                f"Successfully loaded {len(PRODUCTS)} AUREV products."
            )
        )
