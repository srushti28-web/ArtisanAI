from functools import lru_cache
from uuid import uuid4

from supabase import create_client, Client

from app.core.config import settings


@lru_cache(maxsize=1)
def get_supabase_client() -> Client:
    return create_client(
        settings.SUPABASE_URL,
        settings.SUPABASE_SERVICE_ROLE_KEY
    )


def get_storage_bucket():
    client = get_supabase_client()
    return client.storage.from_(settings.SUPABASE_STORAGE_BUCKET)


def generate_image_paths(
    artisan_uuid: str,
    original_extension: str
):
    original_extension = original_extension.lower()

    if original_extension not in {
        ".jpg", ".jpeg", ".png", ".webp"
    }:
        raise ValueError("Unsupported image extension.")

    image_id = str(uuid4())

    original_path = (
        f"{artisan_uuid}/originals/"
        f"{image_id}{original_extension}"
    )

    processed_path = (
        f"{artisan_uuid}/processed/"
        f"{image_id}.png"
    )

    return original_path, processed_path


def upload_image(
    file_path: str,
    image_bytes: bytes,
    content_type: str = "image/png"
):
    if not image_bytes:
        raise ValueError("Image data is empty.")

    return get_storage_bucket().upload(
        path=file_path,
        file=image_bytes,
        file_options={
            "content-type": content_type,
            "upsert": "false"
        }
    )


def download_image(file_path: str) -> bytes:
    return get_storage_bucket().download(file_path)


def delete_image(file_path: str):
    return get_storage_bucket().remove([file_path])