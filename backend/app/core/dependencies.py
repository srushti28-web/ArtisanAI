
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
import jwt

from jwt.exceptions import InvalidTokenError

from app.core.config import settings
from app.database.connection import get_db
from app.models.artisan import Artisan


bearer_scheme = HTTPBearer()


def get_current_artisan(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    db: Session = Depends(get_db)
):
    token = credentials.credentials

    try:
        payload = jwt.decode(
            token,
            settings.JWT_SECRET_KEY,
            algorithms=[settings.JWT_ALGORITHM]
        )

        artisan_id = payload.get("sub")

        if artisan_id is None:
            raise InvalidTokenError("Missing subject")

    except InvalidTokenError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"}
        )

    artisan = db.query(Artisan).filter(
        Artisan.artisan_id == artisan_id
    ).first()

    if artisan is None or not artisan.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Artisan account not found or inactive"
        )

    return artisan
