
from io import BytesIO
from PIL import Image, UnidentifiedImageError
from uuid import UUID

from app.database.connection import SessionLocal
from app.models.image_asset import ImageAsset
from app.integrations.supabase_storage import download_image

from fastapi import APIRouter, UploadFile, File, HTTPException,Form,BackgroundTasks,Depends,status
from fastapi.responses import StreamingResponse
from app.image_studio.services.background_removal import (remove_background)
from app.image_studio.services.enhancement import (enhance_image,create_comparison_image)

from app.image_studio.services.preprocessing import (process_image,MAX_FILE_SIZE)
from fastapi.responses import FileResponse

from app.image_studio.services.background_library import (get_backgrounds,get_background)
from app.image_studio.pipeline import process_catalogue_image
from app.image_studio.services.composition import compose_product
from starlette.concurrency import run_in_threadpool
from app.core.dependencies import get_current_artisan


from app.image_studio.job_manager import (
    create_job,
    process_job,
    get_job,
)
from app.image_studio.services.preprocessing import validate_image



router = APIRouter(
    prefix="/image-studio",
    tags=["Image Studio"]
)


@router.post("/preprocess")
async def process_uploaded_image(
    file: UploadFile = File(...)
):
    """
    Receive an image and return its preprocessed version.
    """

    try:
        image_bytes = await file.read(MAX_FILE_SIZE + 1)

        if len(image_bytes) > MAX_FILE_SIZE:
            raise HTTPException(
                status_code=413,
                detail="Image size exceeds the 10 MB limit."
            )

        processed_image = process_image(image_bytes)

        return StreamingResponse(
            BytesIO(processed_image),
            media_type="image/png",
            headers={
                "Content-Disposition": (
                    'attachment; filename="processed_image.png"'
                )
            }
        )

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    finally:
        await file.close()


@router.post("/remove-background")
async def remove_image_background(
    file: UploadFile = File(...)
):
    """
    Preprocess an uploaded image and remove its background.
    """

    try:
        image_bytes = await file.read(MAX_FILE_SIZE + 1)

        if len(image_bytes) > MAX_FILE_SIZE:
            raise HTTPException(
                status_code=413,
                detail="Image size exceeds the 10 MB limit."
            )

        # Stage 1: Preprocessing
        preprocessed_image = process_image(image_bytes)

        # Stage 2: AI background removal
        transparent_image = remove_background(
            preprocessed_image
        )

        return StreamingResponse(
            BytesIO(transparent_image),
            media_type="image/png",
            headers={
                "Content-Disposition": (
                    'attachment; filename="background_removed.png"'
                )
            }
        )

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except RuntimeError as error:
        raise HTTPException(
            status_code=503,
            detail=str(error)
        )

    finally:
        await file.close()



@router.post("/enhance")
async def enhance_uploaded_image(
    file: UploadFile = File(...)
):
    """
    Enhance an uploaded product photograph.
    """

    try:
        image_bytes = await file.read(MAX_FILE_SIZE + 1)

        if len(image_bytes) > MAX_FILE_SIZE:
            raise HTTPException(
                status_code=413,
                detail="Image size exceeds the 10 MB limit."
            )

        # Standardise uploaded image
        preprocessed = process_image(image_bytes)

        image = Image.open(BytesIO(preprocessed))

        # Enhance product photograph
        enhanced = enhance_image(image)

        output = BytesIO()

        enhanced.save(
            output,
            format="PNG",
            optimize=True
        )

        output.seek(0)

        return StreamingResponse(
            output,
            media_type="image/png",
            headers={
                "Content-Disposition":
                'attachment; filename="enhanced_product.png"'
            }
        )

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    finally:
        await file.close()


@router.post("/enhance/compare")
async def compare_enhanced_image(
    file: UploadFile = File(...)
):
    """
    Return a side-by-side original and enhanced preview.
    """

    try:
        image_bytes = await file.read(MAX_FILE_SIZE + 1)

        if len(image_bytes) > MAX_FILE_SIZE:
            raise HTTPException(
                status_code=413,
                detail="Image size exceeds the 10 MB limit."
            )

        preprocessed = process_image(image_bytes)

        original = Image.open(
            BytesIO(preprocessed)
        ).convert("RGBA")

        enhanced = enhance_image(original)

        comparison = create_comparison_image(
            original,
            enhanced
        )

        output = BytesIO()

        comparison.save(
            output,
            format="PNG"
        )

        output.seek(0)

        return StreamingResponse(
            output,
            media_type="image/png",
            headers={
                "Content-Disposition":
                'attachment; filename="image_comparison.png"'
            }
        )

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    finally:
        await file.close()


@router.get("/backgrounds")
async def list_backgrounds():

    return get_backgrounds()


@router.get("/backgrounds/{background_id}")
async def retrieve_background(background_id: str):

    try:
        background = get_background(background_id)

        return FileResponse(
            path=background["path"],
            media_type="image/png",
            filename=f"{background_id}.png"
        )

    except ValueError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error)
        )

    except FileNotFoundError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error)
        )


@router.post("/compose")
async def compose_product_image(
    image: UploadFile = File(...),
    background_id: str = Form(...),
    product_scale: float = Form(0.72),
):
    # Read uploaded image.
    image_bytes = await image.read()

    if not image_bytes:
        raise HTTPException(
            status_code=400,
            detail="Uploaded image is empty."
        )

    # Prevent excessively large uploads.
    if len(image_bytes) > 10 * 1024 * 1024:
        raise HTTPException(
            status_code=413,
            detail="Image exceeds the 10 MB upload limit."
        )

    # Validate and decode image.
    try:
        with Image.open(BytesIO(image_bytes)) as uploaded_image:
            if uploaded_image.format != "PNG":
                raise HTTPException(
                    status_code=400,
                    detail="Please upload a PNG image."
                )

            product = uploaded_image.convert("RGBA")

    except UnidentifiedImageError:
        raise HTTPException(
            status_code=400,
            detail="Invalid or corrupted image."
        )

    # Compose product with selected background.
    try:
        result = compose_product(
            product=product,
            background_id=background_id,
            product_scale=product_scale,
        )

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except FileNotFoundError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error)
        )

    # Convert result to PNG bytes.
    output = BytesIO()
    result.save(output, format="PNG")
    output.seek(0)

    return StreamingResponse(
        output,
        media_type="image/png",
        headers={
            "Content-Disposition": 'attachment; filename="catalogue_image.png"'
        }
    )


@router.post("/pipeline")
async def run_image_pipeline(
    image: UploadFile = File(...),
    background_id: str = Form(...),
    product_scale: float = Form(0.72),
    brightness: float = Form(1.08),
    contrast: float = Form(1.08),
    sharpness: float = Form(1.15),
    color: float = Form(1.02),
):
    image_bytes = await image.read()

    try:
        result = await run_in_threadpool(
            process_catalogue_image,
            image_bytes,
            background_id,
            product_scale,
            brightness,
            contrast,
            sharpness,
            color,
        )

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except FileNotFoundError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error)
        )

    except RuntimeError as error:
        raise HTTPException(
            status_code=503,
            detail=str(error)
        )

    output = BytesIO(result)

    return StreamingResponse(
        output,
        media_type="image/png",
        headers={
            "Content-Disposition":
                'attachment; filename="catalogue_image.png"'
        }
    )


@router.post("/process", status_code=status.HTTP_202_ACCEPTED)
async def start_image_processing(
    background_tasks: BackgroundTasks,
    image: UploadFile = File(...),
    background_id: str = Form(...),
    product_scale: float = Form(0.72),
    brightness: float = Form(1.08),
    contrast: float = Form(1.08),
    sharpness: float = Form(1.15),
    color: float = Form(1.02),
    current_artisan=Depends(get_current_artisan),
):
    image_bytes = await image.read()

    if not image_bytes:
        raise HTTPException(
            status_code=400,
            detail="Uploaded image is empty."
        )

    if len(image_bytes) > 10 * 1024 * 1024:
        raise HTTPException(
            status_code=413,
            detail="Image exceeds the 10 MB limit."
        )

    settings = {
        "background_id": background_id,
        "product_scale": product_scale,
        "brightness": brightness,
        "contrast": contrast,
        "sharpness": sharpness,
        "color": color,
    }

    # Validate the requested background and parameter ranges
    # before creating a job.
    from app.image_studio.services.background_library import get_background
    from app.image_studio.services.enhancement import enhance_image
    from app.image_studio.services.composition import compose_product

    try:
        validate_image(image_bytes)
        get_background(background_id)

        if not 0.3 <= product_scale <= 0.9:
            raise ValueError("Invalid product scale.")

        for factor in (brightness, contrast, sharpness, color):
            if not 0.5 <= factor <= 2.0:
                raise ValueError("Enhancement factors must be between 0.5 and 2.0.")

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    job_id = create_job(
        artisan_id=current_artisan.artisan_id,
        artisan_uuid=str(current_artisan.id),
        settings=settings,
    )

    background_tasks.add_task(
        process_job,
        job_id,
        image_bytes,
    )

    return {
        "job_id": job_id,
        "status": "queued",
        "message": "Image processing job created."
    }


@router.get("/jobs/{job_id}")
async def image_job_status(
    job_id: str,
    current_artisan=Depends(get_current_artisan),
):
    job = get_job(job_id)

    if job is None:
        raise HTTPException(
            status_code=404,
            detail="Job not found."
        )

    # Ownership check.
    if job["artisan_id"] != current_artisan.artisan_id:
        raise HTTPException(
            status_code=404,
            detail="Job not found."
        )

    return {
        "job_id": job["job_id"],
        "status": job["status"],
        "created_at": job["created_at"],
        "error": job["error"],
    }



@router.get("/jobs/{job_id}/result")
async def download_image_result(
    job_id: str,
    current_artisan=Depends(get_current_artisan),
):
    job = get_job(job_id)

    if job is None:
        raise HTTPException(
            status_code=404,
            detail="Job not found."
        )

    if job["artisan_id"] != current_artisan.artisan_id:
        raise HTTPException(
            status_code=404,
            detail="Job not found."
        )

    if job["status"] != "completed":
        raise HTTPException(
            status_code=409,
            detail="Image processing is not complete."
        )

    asset_id = job.get("image_asset_id")

    if not asset_id:
        raise HTTPException(
            status_code=404,
            detail="Image asset not found."
        )

    db = SessionLocal()

    try:
        asset = db.query(ImageAsset).filter(
            ImageAsset.id == UUID(asset_id),
            ImageAsset.artisan_id == current_artisan.id,
        ).first()

        if asset is None or not asset.processed_path:
            raise HTTPException(
                status_code=404,
                detail="Processed image not found."
            )

        processed_path = asset.processed_path

    finally:
        db.close()

    try:
        result = await run_in_threadpool(
            download_image,
            processed_path,
        )
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail="Could not retrieve the processed image."
        ) from error

    return StreamingResponse(
        BytesIO(result),
        media_type="image/png",
        headers={
            "Content-Disposition":
                'attachment; filename="catalogue_image.png"'
        },
    )
