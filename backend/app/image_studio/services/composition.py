
from PIL import Image, ImageFilter

from app.image_studio.services.background_library import get_background


def compose_product(
    product: Image.Image,
    background_id: str,
    product_scale: float = 0.72,
) -> Image.Image:
    """
    Place a transparent product image onto a selected catalogue background.

    product_scale controls the maximum product size relative to the
    background canvas.
    """

    if not 0.3 <= product_scale <= 0.9:
        raise ValueError("Product scale must be between 0.3 and 0.9.")

    if product.mode != "RGBA":
        product = product.convert("RGBA")

    # Remove unnecessary transparent margins around the product.
    alpha = product.getchannel("A")
    bounding_box = alpha.getbbox()

    if bounding_box is None:
        raise ValueError("Product image contains no visible content.")

    product = product.crop(bounding_box)

    # Load selected background.
    background_data = get_background(background_id)

    with Image.open(background_data["path"]) as background_file:
        background = background_file.convert("RGB")

    canvas_width, canvas_height = background.size

    # Resize product while preserving its aspect ratio.
    max_width = int(canvas_width * product_scale)
    max_height = int(canvas_height * product_scale)

    product.thumbnail(
        (max_width, max_height),
        Image.Resampling.LANCZOS
    )

    # Centre product horizontally and position it near the bottom.
    x = (canvas_width - product.width) // 2
    y = int(canvas_height * 0.86) - product.height

    # Create a soft shadow using the product's alpha mask.
    shadow_mask = product.getchannel("A")
    shadow_mask = shadow_mask.filter(
        ImageFilter.GaussianBlur(radius=22)
    )

    shadow = Image.new(
        "RGBA",
        product.size,
        (0, 0, 0, 0)
    )

    shadow.putalpha(shadow_mask.point(lambda value: int(value * 0.30)))

    # Slightly offset shadow below the product.
    shadow_layer = Image.new(
        "RGBA",
        background.size,
        (0, 0, 0, 0)
    )

    shadow_layer.alpha_composite(
        shadow,
        (x, min(y + 18, canvas_height - product.height))
    )

    # Composite background, shadow, and product.
    result = background.convert("RGBA")
    result = Image.alpha_composite(result, shadow_layer)
    result.alpha_composite(product, (x, y))

    return result.convert("RGB")
