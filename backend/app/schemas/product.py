
from uuid import UUID
from datetime import datetime

from pydantic import BaseModel, Field, field_validator, ConfigDict


class ProductCreate(BaseModel):
    product_name: str = Field(min_length=2, max_length=150)
    category: str | None = Field(default=None, max_length=100)
    quantity: int = Field(default=0, ge=0)

    @field_validator("product_name")
    @classmethod
    def clean_product_name(cls, value: str):
        value = value.strip()

        if not value:
            raise ValueError("Product name cannot be empty")

        return value

    @field_validator("category")
    @classmethod
    def clean_category(cls, value: str | None):
        if value is None:
            return None

        value = value.strip()
        return value or None


class ProductUpdate(BaseModel):
    product_name: str | None = Field(default=None, min_length=2, max_length=150)
    category: str | None = Field(default=None, max_length=100)
    quantity: int | None = Field(default=None, ge=0)

    @field_validator("product_name")
    @classmethod
    def clean_product_name(cls, value: str | None):
        if value is None:
            return None

        value = value.strip()

        if not value:
            raise ValueError("Product name cannot be empty")

        return value

    @field_validator("category")
    @classmethod
    def clean_category(cls, value: str | None):
        if value is None:
            return None

        value = value.strip()
        return value or None


class ProductResponse(BaseModel):
    id: UUID
    product_name: str
    category: str | None
    quantity: int
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

