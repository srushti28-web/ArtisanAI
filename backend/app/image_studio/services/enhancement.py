
from PIL import Image, ImageEnhance


def enhance_image(
    image: Image.Image,
    brightness: float = 1.08,
    contrast: float = 1.08,
    sharpness: float = 1.15,
    color: float = 1.02
) -> Image.Image:
    """
    Enhance product image while preserving transparency.

    Factors:
        1.0 = unchanged
        > 1.0 = increase
        < 1.0 = decrease
    """

    factors = {
        "brightness": brightness,
        "contrast": contrast,
        "sharpness": sharpness,
        "color": color
    }

    # Prevent extreme or invalid adjustments
    for name, factor in factors.items():
        if not 0.5 <= factor <= 2.0:
            raise ValueError(
                f"{name} factor must be between 0.5 and 2.0."
            )

    # Separate alpha so image adjustments do not
    # unintentionally change transparency.
    has_alpha = (
        image.mode in ("RGBA", "LA")
        or (
            image.mode == "P"
            and "transparency" in image.info
        )
    )

    rgba_image = image.convert("RGBA")

    if has_alpha:
        alpha = rgba_image.getchannel("A")
    else:
        alpha = None

    # Perform enhancement only on RGB channels.
    rgb_image = rgba_image.convert("RGB")

    rgb_image = ImageEnhance.Brightness(
        rgb_image
    ).enhance(brightness)

    rgb_image = ImageEnhance.Contrast(
        rgb_image
    ).enhance(contrast)

    rgb_image = ImageEnhance.Color(
        rgb_image
    ).enhance(color)

    rgb_image = ImageEnhance.Sharpness(
        rgb_image
    ).enhance(sharpness)

    # Restore the original alpha channel.
    if alpha is not None:
        rgb_image.putalpha(alpha)

    return rgb_image


def create_comparison_image(
    original: Image.Image,
    enhanced: Image.Image
) -> Image.Image:
    """
    Create a side-by-side original and enhanced preview.
    """

    original = original.convert("RGBA")
    enhanced = enhanced.convert("RGBA")

    if original.size != enhanced.size:
        enhanced = enhanced.resize(original.size)

    width, height = original.size

    gap = 20

    comparison = Image.new(
        "RGB",
        (width * 2 + gap, height),
        (235, 235, 235)
    )

    # Place both images on the same neutral background.
    left_background = Image.new(
        "RGBA",
        original.size,
        (245, 245, 245, 255)
    )

    right_background = Image.new(
        "RGBA",
        enhanced.size,
        (245, 245, 245, 255)
    )

    left_background.alpha_composite(original)
    right_background.alpha_composite(enhanced)

    comparison.paste(
        left_background.convert("RGB"),
        (0, 0)
    )

    comparison.paste(
        right_background.convert("RGB"),
        (width + gap, 0)
    )

    return comparison
