
import json

from pathlib import Path

from app.image_studio.config import (
    BACKGROUND_DIR,
    BACKGROUND_CATALOG_PATH,
    BACKGROUND_WIDTH,
    BACKGROUND_HEIGHT,
    SUPPORTED_BACKGROUND_FORMATS
)


def load_background_catalog():
    """
    Load background metadata from JSON.
    """

    if not BACKGROUND_CATALOG_PATH.exists():
        raise FileNotFoundError(
            "Background catalogue not found."
        )

    with open(
        BACKGROUND_CATALOG_PATH,
        "r",
        encoding="utf-8"
    ) as file:

        return json.load(file)


def get_backgrounds(category=None):
    """
    Return all backgrounds or backgrounds
    belonging to a specific category.
    """

    catalog = load_background_catalog()

    if category is not None:

        if category not in catalog:
            raise ValueError(
                "Invalid background category."
            )

        return catalog[category]

    return catalog


def get_background(background_id):
    """
    Find a background using its unique ID.
    """

    catalog = load_background_catalog()

    for category, backgrounds in catalog.items():

        for background in backgrounds:

            if background["id"] == background_id:

                relative_path = Path(
                    background["file"]
                )

                if relative_path.is_absolute() or ".." in relative_path.parts:
                    raise ValueError("Invalid background path.")

                file_path = (
                    BACKGROUND_DIR / relative_path
                ).resolve()

                if not file_path.is_relative_to(BACKGROUND_DIR.resolve()):
                    raise ValueError("Invalid background path.")

                if file_path.suffix.lower() not in SUPPORTED_BACKGROUND_FORMATS:
                    raise ValueError("Unsupported background format.")

                if not file_path.is_file():
                    raise FileNotFoundError(
                        f"Background asset missing: {background_id}"
                    )

                return {
                    "metadata": background,
                    "category": category,
                    "path": file_path
                }

    raise ValueError(
        f"Background not found: {background_id}"
    )


def validate_background_dimensions(image):
    """
    Check if a background matches the standard dimensions.
    """

    return (
        image.size == (
            BACKGROUND_WIDTH,
            BACKGROUND_HEIGHT
        )
    )
