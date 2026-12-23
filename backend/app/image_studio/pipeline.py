
from io import BytesIO

from PIL import Image

from app.image_studio.services.preprocessing import process_image
from app.image_studio.services.background_removal import remove_background
from app.image_studio.services.enhancement import enhance_image
from app.image_studio.services.composition import compose_product


def process_catalogue_image(
    image_bytes: bytes,
    background_id: str,
    product_scale: float = 0.72,
    brightness: float = 1.08,
    contrast: float = 1.08,
    sharpness: float = 1.15,
    color: float = 1.02,
) -> bytes:
    """
    Run the complete artisan catalogue image pipeline.

    Input:
        Original uploaded image bytes.
        Selected background ID.
        Optional enhancement and composition settings.

    Output:
        Final catalogue-ready PNG bytes.
    """

    # Step 1: Validate, orient, resize and standardize the input.
    preprocessed_bytes = process_image(image_bytes)

    # Step 2: Remove the original background.
    transparent_bytes = remove_background(preprocessed_bytes)

    # Step 3: Convert transparent PNG bytes into a Pillow image.
    try:
        with Image.open(BytesIO(transparent_bytes)) as image:
            image.load()
            product = image.convert("RGBA")
    except Exception as error:
        raise RuntimeError(
            "Could not read background removal output."
        ) from error

    # Step 4: Enhance the product.
    enhanced_product = enhance_image(
        product,
        brightness=brightness,
        contrast=contrast,
        sharpness=sharpness,
        color=color,
    )

    # Step 5: Compose product onto the selected background.
    final_image = compose_product(
        product=enhanced_product,
        background_id=background_id,
        product_scale=product_scale,
    )

    # Step 6: Encode final image as PNG bytes.
    output = BytesIO()
    final_image.save(output, format="PNG", optimize=True)

    return output.getvalue()
