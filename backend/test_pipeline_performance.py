
import time
import tracemalloc
from pathlib import Path

from PIL import Image
from app.image_studio.pipeline import process_catalogue_image


# Change these values before running.
IMAGE_PATH = "test_images/demo1.jpg"
BACKGROUND_ID = "clean_001"

image_bytes = Path(IMAGE_PATH).read_bytes()

print("Starting image processing...")

tracemalloc.start()
start_time = time.perf_counter()

try:
    result = process_catalogue_image(
        image_bytes=image_bytes,
        background_id=BACKGROUND_ID,
    )

    elapsed = time.perf_counter() - start_time

    current, peak = tracemalloc.get_traced_memory()
    tracemalloc.stop()

    output_path = "test_output.png"
    Path(output_path).write_bytes(result)

    with Image.open(output_path) as output:
        output.verify()

    print("\nProcessing successful!")
    print(f"Processing time: {elapsed:.2f} seconds")
    print(f"Python peak memory: {peak / 1024 / 1024:.2f} MB")
    print(f"Output size: {len(result) / 1024:.2f} KB")
    print(f"Saved to: {output_path}")

except Exception as error:
    tracemalloc.stop()
    print("Processing failed:", error)
