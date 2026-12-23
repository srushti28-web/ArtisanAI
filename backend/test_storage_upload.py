from uuid import uuid4

from app.integrations.supabase_storage import (
    upload_image,
    download_image,
    delete_image
)

from app.core.config import settings


def test_real_storage_upload():
    test_path = f"test/{uuid4()}.txt"
    test_content = b"ArtisianAI Supabase storage test"

    try:
        upload_image(
            test_path,
            test_content,
            "text/plain"
        )

        downloaded = download_image(test_path)

        assert downloaded == test_content

    finally:
        delete_image(test_path)