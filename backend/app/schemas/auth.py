
from pydantic import BaseModel, Field, field_validator


class RegisterRequest(BaseModel):
    full_name: str = Field(min_length=2, max_length=100)
    preferred_language: str = Field(min_length=2, max_length=10)
    artisan_id: str = Field(min_length=3, max_length=50)
    password: str = Field(min_length=8, max_length=128)

    @field_validator("full_name")
    @classmethod
    def clean_full_name(cls, value: str):
        return value.strip()

    @field_validator("preferred_language")
    @classmethod
    def clean_language(cls, value: str):
        return value.strip().lower()

    @field_validator("artisan_id")
    @classmethod
    def normalize_artisan_id(cls, value: str):
        return value.strip().upper()


class RegisterResponse(BaseModel):
    message: str
    artisan_id: str
    full_name: str
    preferred_language: str


class LoginRequest(BaseModel):
    artisan_id: str = Field(min_length=3, max_length=50)
    password: str = Field(min_length=1, max_length=128)

    @field_validator("artisan_id")
    @classmethod
    def normalize_artisan_id(cls, value: str):
        return value.strip().upper()


class LoginResponse(BaseModel):
    message: str
    access_token: str
    token_type: str = "bearer"
    artisan_id: str
