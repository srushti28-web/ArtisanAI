
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
import random


BASE_DIR = Path(
    "app/image_studio/assets/backgrounds"
)

SIZE = 1600


def gradient_background(top, bottom):
    image = Image.new("RGB", (SIZE, SIZE))
    pixels = image.load()

    for y in range(SIZE):
        ratio = y / SIZE

        color = tuple(
            int(top[i] * (1 - ratio) + bottom[i] * ratio)
            for i in range(3)
        )

        for x in range(SIZE):
            pixels[x, y] = color

    return image


def add_soft_shadow(image, position):
    shadow = Image.new("RGBA", image.size, (0, 0, 0, 0))

    draw = ImageDraw.Draw(shadow)

    draw.ellipse(
        position,
        fill=(40, 30, 20, 45)
    )

    shadow = shadow.filter(
        ImageFilter.GaussianBlur(35)
    )

    return Image.alpha_composite(
        image.convert("RGBA"),
        shadow
    )


def create_clean_001():
    image = gradient_background(
        (250, 247, 240),
        (222, 216, 203)
    ).convert("RGBA")

    draw = ImageDraw.Draw(image)

    draw.rectangle(
        (0, 1160, SIZE, SIZE),
        fill=(229, 223, 211, 255)
    )

    return add_soft_shadow(
        image,
        (350, 1250, 1250, 1450)
    )


def create_clean_002():
    image = gradient_background(
        (245, 246, 244),
        (211, 216, 213)
    ).convert("RGBA")

    draw = ImageDraw.Draw(image)

    draw.rectangle(
        (0, 1170, SIZE, SIZE),
        fill=(224, 227, 223, 255)
    )

    return add_soft_shadow(
        image,
        (350, 1260, 1250, 1450)
    )


def create_creative_001():
    image = gradient_background(
        (210, 154, 120),
        (151, 86, 62)
    ).convert("RGBA")

    draw = ImageDraw.Draw(image)

    # Decorative arch
    draw.ellipse(
        (350, 180, 1250, 1120),
        fill=(232, 187, 151, 255)
    )

    draw.rectangle(
        (350, 650, 1250, 1160),
        fill=(232, 187, 151, 255)
    )

    draw.rectangle(
        (0, 1160, SIZE, SIZE),
        fill=(176, 110, 78, 255)
    )

    return add_soft_shadow(
        image,
        (350, 1250, 1250, 1450)
    )


def create_creative_002():
    image = gradient_background(
        (183, 194, 170),
        (103, 125, 99)
    ).convert("RGBA")

    draw = ImageDraw.Draw(image)

    draw.ellipse(
        (350, 180, 1250, 1120),
        fill=(216, 218, 194, 255)
    )

    draw.rectangle(
        (350, 650, 1250, 1160),
        fill=(216, 218, 194, 255)
    )

    draw.rectangle(
        (0, 1160, SIZE, SIZE),
        fill=(151, 164, 130, 255)
    )

    return add_soft_shadow(
        image,
        (350, 1250, 1250, 1450)
    )


def create_lifestyle_001():
    image = gradient_background(
        (239, 224, 199),
        (193, 166, 132)
    ).convert("RGBA")

    draw = ImageDraw.Draw(image)

    # Interior wall
    draw.rectangle(
        (0, 1080, SIZE, SIZE),
        fill=(133, 91, 62, 255)
    )

    # Wooden tabletop lines
    for y in range(1120, SIZE, 70):
        draw.line(
            (0, y, SIZE, y),
            fill=(112, 73, 48, 255),
            width=4
        )

    # Window light
    draw.rectangle(
        (150, 150, 520, 700),
        fill=(255, 245, 218, 90)
    )

    return add_soft_shadow(
        image,
        (350, 1230, 1250, 1470)
    )


def create_lifestyle_002():
    image = gradient_background(
        (225, 216, 194),
        (176, 166, 142)
    ).convert("RGBA")

    draw = ImageDraw.Draw(image)

    # Natural wooden display surface
    draw.rectangle(
        (0, 1090, SIZE, SIZE),
        fill=(155, 113, 77, 255)
    )

    # Simple shelf detail
    draw.rectangle(
        (100, 850, 1500, 875),
        fill=(118, 82, 58, 255)
    )

    # Soft window illumination
    draw.polygon(
        [(250, 0), (950, 0), (1250, 1090), (650, 1090)],
        fill=(255, 248, 224, 45)
    )

    return add_soft_shadow(
        image,
        (350, 1220, 1250, 1460)
    )


backgrounds = {
    "clean": {
        "clean_001": create_clean_001(),
        "clean_002": create_clean_002()
    },
    "creative": {
        "creative_001": create_creative_001(),
        "creative_002": create_creative_002()
    },
    "lifestyle": {
        "lifestyle_001": create_lifestyle_001(),
        "lifestyle_002": create_lifestyle_002()
    }
}


for category, assets in backgrounds.items():

    category_dir = BASE_DIR / category

    category_dir.mkdir(
        parents=True,
        exist_ok=True
    )

    for background_id, image in assets.items():

        output_path = category_dir / f"{background_id}.png"

        image.convert("RGB").save(
            output_path,
            format="PNG",
            optimize=True
        )

        print(f"Created: {output_path}")


print("\nAll six backgrounds generated successfully!")
