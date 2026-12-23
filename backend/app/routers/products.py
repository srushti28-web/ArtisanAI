
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.models.artisan import Artisan
from app.schemas.product import (
    ProductCreate,
    ProductUpdate,
    ProductResponse
)
from app.services.product_service import (
    create_product,
    get_artisan_products,
    get_product_by_id,
    update_product,
    delete_product
)
from app.core.dependencies import get_current_artisan


router = APIRouter(
    prefix="/api/v1/products",
    tags=["Products"]
)


@router.post(
    "",
    response_model=ProductResponse,
    status_code=status.HTTP_201_CREATED
)
def add_product(
    data: ProductCreate,
    db: Session = Depends(get_db),
    current_artisan: Artisan = Depends(get_current_artisan)
):
    return create_product(
        db=db,
        artisan_id=current_artisan.id,
        data=data
    )


@router.get(
    "",
    response_model=list[ProductResponse]
)
def list_products(
    db: Session = Depends(get_db),
    current_artisan: Artisan = Depends(get_current_artisan)
):
    return get_artisan_products(
        db=db,
        artisan_id=current_artisan.id
    )


@router.get(
    "/{product_id}",
    response_model=ProductResponse
)
def retrieve_product(
    product_id: UUID,
    db: Session = Depends(get_db),
    current_artisan: Artisan = Depends(get_current_artisan)
):
    product = get_product_by_id(
        db=db,
        product_id=product_id,
        artisan_id=current_artisan.id
    )

    if product is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )

    return product


@router.patch(
    "/{product_id}",
    response_model=ProductResponse
)
def edit_product(
    product_id: UUID,
    data: ProductUpdate,
    db: Session = Depends(get_db),
    current_artisan: Artisan = Depends(get_current_artisan)
):
    product = get_product_by_id(
        db=db,
        product_id=product_id,
        artisan_id=current_artisan.id
    )

    if product is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )

    return update_product(
        db=db,
        product=product,
        data=data
    )


@router.delete(
    "/{product_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def remove_product(
    product_id: UUID,
    db: Session = Depends(get_db),
    current_artisan: Artisan = Depends(get_current_artisan)
):
    product = get_product_by_id(
        db=db,
        product_id=product_id,
        artisan_id=current_artisan.id
    )

    if product is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )

    delete_product(
        db=db,
        product=product
    )
