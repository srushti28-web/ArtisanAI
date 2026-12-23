
from io import BytesIO

from PIL import Image

from app.image_studio.services.preprocessing import (
    process_image,
    validate_image,
    MAX_FILE_SIZE
)


def create_test_image(
    image_format="PNG",
    size=(500, 300),
    mode="RGB"
):
    image = Image.new(mode, size, "red")

    buffer = BytesIO()

    image.save(buffer, format=image_format)

    return buffer.getvalue()


# TEST 1: Valid PNG
png_data = create_test_image()

result = process_image(png_data)

processed = Image.open(BytesIO(result))

assert processed.format == "PNG"

print("Test 1 passed: PNG processing")


# TEST 2: JPEG input
jpeg_data = create_test_image("JPEG")

result = process_image(jpeg_data)

processed = Image.open(BytesIO(result))

assert processed.format == "PNG"

print("Test 2 passed: JPEG converted to PNG")


# TEST 3: Oversized dimensions
large_data = create_test_image(
    size=(3000, 1500)
)

result = process_image(large_data)

processed = Image.open(BytesIO(result))

assert processed.width <= 2000
assert processed.height <= 2000

print("Test 3 passed: Image resizing")


# TEST 4: Transparency preservation
transparent_data = create_test_image(
    size=(300, 300),
    mode="RGBA"
)

result = process_image(transparent_data)

processed = Image.open(BytesIO(result))

assert processed.mode == "RGBA"

print("Test 4 passed: Transparency preservation")


# TEST 5: Empty image
try:
    process_image(b"")
    raise AssertionError("Empty image was accepted")

except ValueError:
    print("Test 5 passed: Empty image rejected")


# TEST 6: Unsupported format
gif_data = create_test_image("GIF")

try:
    process_image(gif_data)
    raise AssertionError("GIF was accepted")

except ValueError:
    print("Test 6 passed: Unsupported format rejected")


# TEST 7: Corrupted image
try:
    process_image(b"this is not an image")
    raise AssertionError("Corrupted image was accepted")

except ValueError:
    print("Test 7 passed: Corrupted image rejected")


# TEST 8: File size restriction
try:
    validate_image(b"x" * (MAX_FILE_SIZE + 1))
    raise AssertionError("Oversized file was accepted")

except ValueError:
    print("Test 8 passed: File size restriction")


print("\nAll preprocessing tests passed!")
