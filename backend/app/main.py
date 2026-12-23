
from fastapi import FastAPI

from app.core.config import settings
from app.routers.auth import router as auth_router
from app.routers.products import router as products_router
from app.image_studio.router import router as image_studio_router


app = FastAPI(
    title=settings.APP_NAME,
    description="Backend API for ArtisianAI",
    version="0.1.0"
)


app.include_router(auth_router)
app.include_router(products_router)
app.include_router(image_studio_router)


@app.get("/")
def home():
    return {
        "message": "ArtisianAI backend is running!"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy"
    }
