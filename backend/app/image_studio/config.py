
from pathlib import Path


IMAGE_STUDIO_DIR = Path(__file__).resolve().parent

BACKGROUND_DIR = (
    IMAGE_STUDIO_DIR / "assets" / "backgrounds"
)

BACKGROUND_CATALOG_PATH = (
    BACKGROUND_DIR / "backgrounds.json"
)

BACKGROUND_WIDTH = 1600
BACKGROUND_HEIGHT = 1600

SUPPORTED_BACKGROUND_FORMATS = {
    ".png"
}
