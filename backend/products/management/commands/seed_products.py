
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
        "image_url": "https://alenmeza.com/cdn/shop/files/siyahoxfordgomlek.png?v=1756824866",
    },
    {
        "name": "Classic Black Hoodie",
        "category": "Hoodies",
        "color": "Black",
        "price": "1499",
        "image_url": "	https://fearofgod.com/cdn/shop/files/0027_9CS26_KL12_B_1196.jpg?v=1772218526&width=3840",
    },
    {
        "name": "Urban Grey Hoodie",
        "category": "Hoodies",
        "color": "Grey",
        "price": "1699",
        "image_url": "https://ladywhiteco.com/cdn/shop/files/DSC0526-Edit_cb974c86-9e74-4cc2-bedc-117c21003467.jpg?v=1744909416&width=1920",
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
        "image_url": "https://eu.sandro-paris.com/dw/image/v2/BCMW_PRD/on/demandware.static/-/Sites-master-catalog/default/dw3390568e/images/hi-res/Sandro_SHPBL01124-20_H_1.jpg",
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
