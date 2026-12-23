
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.database.connection import get_db
from app.models.artisan import Artisan
from app.schemas.auth import (
    RegisterRequest,
    RegisterResponse,
    LoginRequest,
    LoginResponse
)
from app.services.auth_service import (
    register_artisan,
    authenticate_artisan
)
from app.core.security import create_access_token
from app.core.dependencies import get_current_artisan


router = APIRouter(
    prefix="/api/v1/auth",
    tags=["Authentication"]
)


@router.post(
    "/register",
    response_model=RegisterResponse,
    status_code=status.HTTP_201_CREATED
)
def register(
    data: RegisterRequest,
    db: Session = Depends(get_db)
):
    try:
        artisan = register_artisan(
            db=db,
            full_name=data.full_name,
            preferred_language=data.preferred_language,
            artisan_id=data.artisan_id,
            password=data.password
        )

        if artisan is None:
            raise HTTPException(
                status_code=409,
                detail="Artisan ID already exists"
            )

        return RegisterResponse(
            message="Registration successful",
            artisan_id=artisan.artisan_id,
            full_name=artisan.full_name,
            preferred_language=artisan.preferred_language
        )

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Artisan ID already exists"
        )


@router.post(
    "/login",
    response_model=LoginResponse
)
def login(
    data: LoginRequest,
    db: Session = Depends(get_db)
):
    artisan = authenticate_artisan(
        db=db,
        artisan_id=data.artisan_id,
        password=data.password
    )

    if artisan is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid artisan ID or password"
        )

    access_token = create_access_token(
        artisan_id=artisan.artisan_id
    )

    return LoginResponse(
        message="Login successful",
        access_token=access_token,
        artisan_id=artisan.artisan_id
    )


@router.get("/me")
def get_my_profile(
    current_artisan: Artisan = Depends(get_current_artisan)
):
    return {
        "message": "Authenticated successfully",
        "artisan_id": current_artisan.artisan_id,
        "full_name": current_artisan.full_name,
        "preferred_language": current_artisan.preferred_language,
        "is_active": current_artisan.is_active,
        "created_at": current_artisan.created_at
    }
