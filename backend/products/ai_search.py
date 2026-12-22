
import re


CATEGORY_MAP = {
    "shirts": "Shirts",
    "shirt": "Shirts",
    "hoodies": "Hoodies",
    "hoodie": "Hoodies",
    "jackets": "Jackets",
    "jacket": "Jackets",
    "t-shirts": "T-Shirts",
    "t-shirt": "T-Shirts",
    "tees": "T-Shirts",
    "tee": "T-Shirts",
    "gym wear": "Gym Wear",
    "joggers": "Gym Wear",
}

COLORS = [
    "white",
    "black",
    "grey",
    "gray",
    "blue",
    "red",
    "green",
    "yellow",
    "purple",
    "pink",
    "brown",
    "orange",
]


def parse_product_query(query):
    """
    Convert a natural-language request into product filters.
    """

    text = query.lower().strip()

    filters = {
        "category": None,
        "color": None,
        "max_price": None,
    }

    # Identify category
    for keyword, category in sorted(
        CATEGORY_MAP.items(),
        key=lambda item: len(item[0]),
        reverse=True,
    ):
        if re.search(r"\b" + re.escape(keyword) + r"\b", text):
            filters["category"] = category
            break

    # Identify color
    for color in COLORS:
        if re.search(r"\b" + re.escape(color) + r"\b", text):
            filters["color"] = "Grey" if color == "gray" else color.capitalize()
            break

    # Identify maximum price
    price_match = re.search(
        r"(?:under|below|less than|cheaper than|up to|upto)\s*₹?\s*([\d,]+)",
        text,
    )

    if price_match:
        filters["max_price"] = float(
            price_match.group(1).replace(",", "")
        )

    return filters
