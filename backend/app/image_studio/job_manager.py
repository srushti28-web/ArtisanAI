
from uuid import uuid4, UUID
from threading import Lock
from datetime import datetime, timezone
import logging

from app.database.connection import SessionLocal
from app.image_studio.services.image_asset_service import create_image_asset


logger = logging.getLogger(__name__)

_jobs = {}
_jobs_lock = Lock()


def create_job(
    artisan_id: str,
    artisan_uuid: str,
    settings: dict,
):
    job_id = str(uuid4())

    job = {
        "job_id": job_id,
        "artisan_id": artisan_id,
        "artisan_uuid": artisan_uuid,
        "status": "queued",
        "created_at": datetime.now(timezone.utc).isoformat(),
        "error": None,
        "image_asset_id": None,
        "settings": settings,
    }

    with _jobs_lock:
        _jobs[job_id] = job

    return job_id


def process_job(job_id: str, image_bytes: bytes):
    with _jobs_lock:
        job = _jobs.get(job_id)

        if job is None:
            return

        job["status"] = "processing"

        artisan_uuid = job["artisan_uuid"]
        settings = job["settings"].copy()

    db = SessionLocal()

    try:
        asset = create_image_asset(
            db=db,
            artisan_uuid=UUID(artisan_uuid),
            image_bytes=image_bytes,
            settings=settings,
        )

        with _jobs_lock:
            job = _jobs.get(job_id)

            if job is not None:
                job["image_asset_id"] = str(asset.id)
                job["status"] = "completed"

    except Exception:
        logger.exception("Image processing job failed: %s", job_id)

        with _jobs_lock:
            job = _jobs.get(job_id)

            if job is not None:
                job["status"] = "failed"
                job["error"] = "Image processing or storage failed."

    finally:
        db.close()


def get_job(job_id: str):
    with _jobs_lock:
        job = _jobs.get(job_id)

        if job is None:
            return None

        return job.copy()
