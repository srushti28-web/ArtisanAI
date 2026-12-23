
from io import BytesIO
from functools import lru_cache

from PIL import Image
from rembg import remove, new_session


# Model configuration
MODEL_NAME = "u2net"


@lru_cache(maxsize=1)
def get_model_session():
    """
    Load the AI model once and reuse it.

    Avoids loading the model for every image.
    """

    return new_session(MODEL_NAME)


def remove_background(image_bytes: bytes) -> bytes:
    """
    Remove the background from a preprocessed image.

    Input:
        Standardized PNG image bytes.

    Output:
        Transparent PNG image bytes.
    """

    if not image_bytes:
        raise ValueError("Image data is empty.")

    try:
        session = get_model_session()

        output_bytes = remove(
            image_bytes,
            session=session,
            alpha_matting=False,
            post_process_mask=True
        )

        # Verify the model output
        output_image = Image.open(
            BytesIO(output_bytes)
        )

        output_image.load()

        # Ensure transparency is preserved
        output_image = output_image.convert("RGBA")

        output = BytesIO()

        output_image.save(
            output,
            format="PNG",
            optimize=True
        )

        return output.getvalue()

    except Exception as error:
        raise RuntimeError(
            "Background removal failed."
        ) from error
