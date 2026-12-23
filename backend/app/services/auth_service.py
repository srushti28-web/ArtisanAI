
from sqlalchemy.orm import Session
from sqlalchemy import select

from pwdlib import PasswordHash

from app.models.artisan import Artisan


password_hash = PasswordHash.recommended()


def register_artisan(
    db: Session,
    full_name: str,
    preferred_language: str,
    artisan_id: str,
    password: str
):
    existing_artisan = db.scalar(
        select(Artisan).where(
            Artisan.artisan_id == artisan_id
        )
    )

    if existing_artisan:
        return None

    hashed_password = password_hash.hash(password)

    new_artisan = Artisan(
        full_name=full_name,
        preferred_language=preferred_language,
        artisan_id=artisan_id,
        password_hash=hashed_password
    )

    db.add(new_artisan)
    db.commit()
    db.refresh(new_artisan)

    return new_artisan


def authenticate_artisan(
    db: Session,
    artisan_id: str,
    password: str
):
    artisan = db.scalar(
        select(Artisan).where(
            Artisan.artisan_id == artisan_id
        )
    )

    if not artisan or not password_hash.verify(
        password,
        artisan.password_hash
    ):
        return None

    if not artisan.is_active:
        return None

    return artisan
