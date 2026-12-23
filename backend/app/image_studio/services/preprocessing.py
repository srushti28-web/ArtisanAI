
from io import BytesIO
import warnings

from PIL import Image, ImageOps, UnidentifiedImageError


# Image processing configuration
ALLOWED_FORMATS = {"JPEG", "PNG", "WEBP"}

MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB

MAX_WIDTH = 2000
MAX_HEIGHT = 2000

MAX_INPUT_PIXELS = 40_000_000


def validate_image(image_bytes: bytes) -> Image.Image:
    """
    Validate uploaded image data and return a loaded image.
    """

    if not image_bytes:
        raise ValueError("Uploaded image is empty.")

    if len(image_bytes) > MAX_FILE_SIZE:
        raise ValueError("Image size exceeds the 10 MB limit.")

    try:
        with warnings.catch_warnings():
            warnings.simplefilter(
                "error",
                Image.DecompressionBombWarning
            )

            image = Image.open(BytesIO(image_bytes))

            if image.format not in ALLOWED_FORMATS:
                raise ValueError("Unsupported image format.")

            if getattr(image, "n_frames", 1) != 1:
                raise ValueError("Animated images are not supported.")

            width, height = image.size

            if width <= 0 or height <= 0:
                raise ValueError("Invalid image dimensions.")

            if width * height > MAX_INPUT_PIXELS:
                raise ValueError("Image resolution is too large.")

            image.load()

            return image.copy()

    except ValueError:
        raise

    except (
        UnidentifiedImageError,
        OSError,
        Image.DecompressionBombError,
        Image.DecompressionBombWarning
    ) as error:
        raise ValueError(
            "Invalid or corrupted image file."
        ) from error


def correct_orientation(image: Image.Image) -> Image.Image:
    """
    Correct image orientation using EXIF metadata.
    """

    return ImageOps.exif_transpose(image)


def resize_image(image: Image.Image) -> Image.Image:
    """
    Resize image while preserving aspect ratio.
    """

    image = image.copy()

    image.thumbnail(
        (MAX_WIDTH, MAX_HEIGHT),
        Image.Resampling.LANCZOS
    )

    return image


def standardize_image(image: Image.Image) -> Image.Image:
    """
    Convert image into RGB or RGBA mode.
    """

    if image.mode in ("RGBA", "LA"):
        return image.convert("RGBA")

    if image.mode == "P" and "transparency" in image.info:
        return image.convert("RGBA")

    return image.convert("RGB")


def process_image(image_bytes: bytes) -> bytes:
    """
    Complete image preprocessing pipeline.

    Input:
        Raw uploaded image bytes.

    Output:
        Standardized PNG image bytes.
    """

    image = validate_image(image_bytes)

    image = correct_orientation(image)

    image = resize_image(image)

    image = standardize_image(image)

    output = BytesIO()

    image.save(
        output,
        format="PNG",
        optimize=True
    )

    return output.getvalue()
