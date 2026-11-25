import uuid
from datetime import datetime, timedelta, timezone
from typing import Optional, Tuple
from fastapi import HTTPException, status
from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.security import (
    create_access_token,
    generate_raw_refresh_token,
    get_password_hash,
    hash_token,
    verify_password,
)
from app.models.refresh_token import RefreshToken
from app.models.user import User
from app.schemas.auth import LoginRequest, SignupRequest, TokenResponse, UserResponse


class AuthService:
    """Encapsulates all authentication, password verification, and token rotation business logic."""

    async def signup(
        self, db: AsyncSession, signup_data: SignupRequest
    ) -> Tuple[User, TokenResponse]:
        """Register a new user and create an initial authenticated session."""
        normalized_email = signup_data.email.strip().lower()

        # Check existing user
        stmt = select(User).where(User.email == normalized_email)
        res = await db.execute(stmt)
        if res.scalar_one_or_none() is not None:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="A user with this email address already exists.",
            )

        hashed_pw = get_password_hash(signup_data.password)
        new_user = User(
            email=normalized_email,
            hashed_password=hashed_pw,
            full_name=signup_data.full_name,
            is_active=True,
        )
        db.add(new_user)
        await db.flush()  # Populates new_user.id

        tokens = await self._issue_token_pair(db, new_user.id)
        await db.commit()
        await db.refresh(new_user)
        return new_user, tokens

    async def authenticate(
        self, db: AsyncSession, login_data: LoginRequest
    ) -> Tuple[User, TokenResponse]:
        """Authenticate user by email and password, returning tokens."""
        normalized_email = login_data.email.strip().lower()
        stmt = select(User).where(User.email == normalized_email)
        res = await db.execute(stmt)
        user = res.scalar_one_or_none()

        if not user or not verify_password(login_data.password, user.hashed_password):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password.",
            )

        if not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="User account is deactivated.",
            )

        tokens = await self._issue_token_pair(db, user.id)
        await db.commit()
        return user, tokens

    async def refresh_tokens(
        self, db: AsyncSession, raw_refresh_token: str
    ) -> TokenResponse:
        """Rotate a refresh token: revoke current token and issue a fresh pair."""
        hashed = hash_token(raw_refresh_token)
        stmt = select(RefreshToken).where(RefreshToken.token_hash == hashed)
        res = await db.execute(stmt)
        token_record = res.scalar_one_or_none()

        now = datetime.now(timezone.utc)
        expires_at = (
            token_record.expires_at.replace(tzinfo=timezone.utc)
            if token_record and token_record.expires_at.tzinfo is None
            else (token_record.expires_at if token_record else None)
        )
        if not token_record or token_record.revoked_at is not None or (expires_at and expires_at <= now):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid, expired, or revoked refresh token.",
            )

        # Revoke old token (one-time use rotation)
        token_record.revoked_at = now
        db.add(token_record)

        # Issue new pair
        tokens = await self._issue_token_pair(db, token_record.user_id)
        await db.commit()
        return tokens

    async def revoke_refresh_token(self, db: AsyncSession, raw_refresh_token: str) -> None:
        """Revoke a refresh token on logout."""
        hashed = hash_token(raw_refresh_token)
        stmt = select(RefreshToken).where(RefreshToken.token_hash == hashed)
        res = await db.execute(stmt)
        token_record = res.scalar_one_or_none()
        if token_record and token_record.revoked_at is None:
            token_record.revoked_at = datetime.now(timezone.utc)
            db.add(token_record)
            await db.commit()

    async def get_user_by_id(self, db: AsyncSession, user_id: uuid.UUID) -> Optional[User]:
        """Fetch a user by primary key."""
        stmt = select(User).where(User.id == user_id)
        res = await db.execute(stmt)
        return res.scalar_one_or_none()

    async def _issue_token_pair(
        self, db: AsyncSession, user_id: uuid.UUID
    ) -> TokenResponse:
        """Generate access token and persist a new hashed refresh token."""
        access_token = create_access_token(subject=str(user_id))
        raw_refresh = generate_raw_refresh_token()
        refresh_hash = hash_token(raw_refresh)

        expires_at = datetime.now(timezone.utc) + timedelta(
            days=settings.REFRESH_TOKEN_EXPIRE_DAYS
        )
        refresh_record = RefreshToken(
            user_id=user_id,
            token_hash=refresh_hash,
            expires_at=expires_at,
        )
        db.add(refresh_record)

        return TokenResponse(
            access_token=access_token,
            refresh_token=raw_refresh,
            token_type="bearer",
            expires_in=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        )


auth_service = AuthService()
