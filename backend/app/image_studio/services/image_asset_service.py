
import logging
from pathlib import Path
from uuid import UUID

from io import BytesIO
from PIL import Image

from sqlalchemy.orm import Session

from app.models.image_asset import ImageAsset
from app.integrations.supabase_storage import (
    generate_image_paths,
    upload_image,
    delete_image,
)
from app.image_studio.pipeline import process_catalogue_image
from app.image_studio.services.preprocessing import validate_image


logger = logging.getLogger(__name__)

FORMAT_DETAILS = {
    "JPEG": (".jpg", "image/jpeg"),
    "PNG": (".png", "image/png"),
    "WEBP": (".webp", "image/webp"),
}


def create_image_asset(
    db: Session,
    artisan_uuid: UUID,
    image_bytes: bytes,
    settings: dict,
) -> ImageAsset:

    if not image_bytes:
        raise ValueError("Image data is empty.")

    # Determine the real image format instead of trusting the filename.
    validate_image(image_bytes)

    with Image.open(BytesIO(image_bytes)) as source:
        image_format = source.format

    if image_format not in FORMAT_DETAILS:
        raise ValueError("Unsupported image format.")

    extension, content_type = FORMAT_DETAILS[image_format]

    original_path, processed_path = generate_image_paths(
        str(artisan_uuid),
        extension,
    )

    uploaded_paths = []

    try:
        # 1. Preserve the original upload.
        upload_image(
            original_path,
            image_bytes,
            content_type=content_type,
        )
        uploaded_paths.append(original_path)

        # 2. Run the complete image pipeline.
        processed_bytes = process_catalogue_image(
            image_bytes=image_bytes,
            **settings,
        )

        if not processed_bytes:
            raise RuntimeError("Image processing returned empty output.")

        # 3. Upload the final processed PNG.
        upload_image(
            processed_path,
            processed_bytes,
            content_type="image/png",
        )
        uploaded_paths.append(processed_path)

        # 4. Save image metadata in PostgreSQL.
        asset = ImageAsset(
            artisan_id=artisan_uuid,
            original_path=original_path,
            processed_path=processed_path,
        )

        db.add(asset)
        db.commit()
        db.refresh(asset)

        return asset

    except Exception:
        db.rollback()

        # Best-effort cleanup if any step failed.
        for path in uploaded_paths:
            try:
                delete_image(path)
            except Exception:
                logger.exception(
                    "Could not clean up uploaded image: %s",
                    path,
                )

        raise
