from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user, get_db
from app.models.user import User
from app.schemas.auth import (
    AuthSessionResponse,
    LoginRequest,
    RefreshTokenRequest,
    SignupRequest,
    TokenResponse,
    UserResponse,
)
from app.schemas.common import APIResponse
from app.services.auth_service import auth_service

router = APIRouter()


@router.post(
    "/signup",
    response_model=APIResponse[AuthSessionResponse],
    status_code=status.HTTP_201_CREATED,
    summary="Register a new user",
)
async def signup(
    signup_data: SignupRequest,
    db: AsyncSession = Depends(get_db),
) -> APIResponse[AuthSessionResponse]:
    """Register a new student account and issue initial access and refresh tokens."""
    user, tokens = await auth_service.signup(db, signup_data)
    return APIResponse(
        success=True,
        data=AuthSessionResponse(
            user=UserResponse.model_validate(user),
            tokens=tokens,
        ),
    )


@router.post(
    "/login",
    response_model=APIResponse[AuthSessionResponse],
    status_code=status.HTTP_200_OK,
    summary="Authenticate user",
)
async def login(
    login_data: LoginRequest,
    db: AsyncSession = Depends(get_db),
) -> APIResponse[AuthSessionResponse]:
    """Authenticate user with email and password."""
    user, tokens = await auth_service.authenticate(db, login_data)
    return APIResponse(
        success=True,
        data=AuthSessionResponse(
            user=UserResponse.model_validate(user),
            tokens=tokens,
        ),
    )


@router.post(
    "/refresh",
    response_model=APIResponse[TokenResponse],
    status_code=status.HTTP_200_OK,
    summary="Rotate refresh token",
)
async def refresh_tokens(
    refresh_data: RefreshTokenRequest,
    db: AsyncSession = Depends(get_db),
) -> APIResponse[TokenResponse]:
    """Rotate a refresh token: revoke current token and return new access/refresh pair."""
    new_tokens = await auth_service.refresh_tokens(db, refresh_data.refresh_token)
    return APIResponse(success=True, data=new_tokens)


@router.post(
    "/logout",
    response_model=APIResponse[dict],
    status_code=status.HTTP_200_OK,
    summary="Revoke refresh token",
)
async def logout(
    refresh_data: RefreshTokenRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> APIResponse[dict]:
    """Revoke the refresh token on client logout."""
    await auth_service.revoke_refresh_token(db, refresh_data.refresh_token)
    return APIResponse(success=True, data={"logged_out": True})


@router.get(
    "/me",
    response_model=APIResponse[UserResponse],
    status_code=status.HTTP_200_OK,
    summary="Get current user profile",
)
async def get_current_user_profile(
    current_user: User = Depends(get_current_user),
) -> APIResponse[UserResponse]:
    """Return the currently authenticated user's account details."""
    return APIResponse(
        success=True,
        data=UserResponse.model_validate(current_user),
    )
