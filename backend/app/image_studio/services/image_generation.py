
from gradio_client import Client, handle_file
import os

SPACE_ID = "Qwen/Qwen-Image-Edit-2511"


def generate_product_image(image_path: str, prompt: str):

    client = Client(SPACE_ID)

    result = client.predict(
        images=[
            {
                "image": handle_file(image_path),
                "caption": None
            }
        ],
        prompt=prompt,
        seed=0,
        randomize_seed=True,
        true_guidance_scale=4.0,
        num_inference_steps=40,
        height=1024,
        width=1024,
        rewrite_prompt=True,
        api_name="/infer"
    )

    generated_images, used_seed = result

    return {
        "generated_images": generated_images,
        "seed": used_seed
    }
