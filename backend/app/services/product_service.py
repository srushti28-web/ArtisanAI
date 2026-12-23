
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.product import Product
from app.schemas.product import ProductCreate, ProductUpdate


def create_product(
    db: Session,
    artisan_id: UUID,
    data: ProductCreate
):
    new_product = Product(
        artisan_id=artisan_id,
        product_name=data.product_name,
        category=data.category,
        quantity=data.quantity
    )

    db.add(new_product)
    db.commit()
    db.refresh(new_product)

    return new_product


def get_artisan_products(
    db: Session,
    artisan_id: UUID
):
    statement = (
        select(Product)
        .where(Product.artisan_id == artisan_id)
        .order_by(Product.created_at.desc())
    )

    return db.scalars(statement).all()


def get_product_by_id(
    db: Session,
    product_id: UUID,
    artisan_id: UUID
):
    statement = select(Product).where(
        Product.id == product_id,
        Product.artisan_id == artisan_id
    )

    return db.scalar(statement)


def update_product(
    db: Session,
    product: Product,
    data: ProductUpdate
):
    update_data = data.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(product, field, value)

    db.commit()
    db.refresh(product)

    return product


def delete_product(
    db: Session,
    product: Product
):
    db.delete(product)
    db.commit()

