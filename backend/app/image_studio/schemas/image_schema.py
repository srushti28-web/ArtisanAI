from pydantic import BaseModel


class ImageProcessingResponse(BaseModel):
    message: str
    status: str